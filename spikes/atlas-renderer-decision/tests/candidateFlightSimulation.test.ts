import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  CANDIDATE_FLIGHT_FIXED_STEP_SECONDS,
  CandidateFlightSimulation,
  type CandidateFlightSimulationOptions,
} from '../src/space/candidateFlightSimulation.ts'
import type { FlightInput } from '../../../src/lib/knowledge-space/inputMapping.ts'

const neutralInput = {
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
} satisfies FlightInput

const tuning = {
  mainThrust: 60,
  strafeThrust: 30,
  torque: 12,
  linearDamping: 0,
  angularDamping: 0,
  brakeForce: 6,
  mass: 1,
  angularInertia: 1,
  boostMultiplier: 2.5,
} satisfies CandidateFlightSimulationOptions['tuning']

function createSimulation(
  overrides: Partial<CandidateFlightSimulationOptions> = {},
): CandidateFlightSimulation {
  return new CandidateFlightSimulation({
    input: { read: () => neutralInput },
    tuning,
    ...overrides,
  })
}

test('uses one immutable 60 Hz state with an identity ship basis', () => {
  const simulation = createSimulation()
  const state = simulation.getState()

  assert.equal(CANDIDATE_FLIGHT_FIXED_STEP_SECONDS, 1 / 60)
  assert.deepEqual(state, {
    step: 0,
    position: { x: 0, y: 0, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    angularVelocity: { x: 0, y: 0, z: 0 },
    orientation: { x: 0, y: 0, z: 0, w: 1 },
    basis: {
      forward: { x: 0, y: 0, z: -1 },
      right: { x: 1, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
    },
    speed: 0,
  })
  assert.equal(Object.isFrozen(state), true)
  assert.equal(Object.isFrozen(state.position), true)
  assert.equal(Object.isFrozen(state.orientation), true)
  assert.equal(Object.isFrozen(state.basis), true)
  assert.equal(Object.isFrozen(state.basis.forward), true)
})

test('samples normalized W input once, replaces forces, and advances position', () => {
  let reads = 0
  const replacements: unknown[] = []
  const simulation = createSimulation({
    input: {
      read: () => {
        reads += 1
        return { ...neutralInput, thrust: 1 }
      },
    },
    onReplaceForces: (forces) => replacements.push(forces),
  })

  const first = simulation.stepFixed()
  const second = simulation.stepFixed()

  assert.equal(reads, 2)
  assert.equal(replacements.length, 2)
  assert.equal(replacements[0], simulation.getPreviousAppliedForces())
  assert.equal(replacements[1], simulation.getLastAppliedForces())
  assert.deepEqual(simulation.getLastAppliedInput(), {
    ...neutralInput,
    thrust: 1,
  })
  assert.equal(first.step, 1)
  assert.equal(second.step, 2)
  assert.ok(first.velocity.z < 0)
  assert.ok(first.position.z < 0)
  assert.ok(second.position.z < first.position.z)
  assert.deepEqual(simulation.getLastAppliedForces().force, { x: 0, y: 0, z: -60 })
  assert.equal(Object.isFrozen(simulation.getLastAppliedForces()), true)
})

test('Shift boost multiplies forward thrust without changing the steering axes', () => {
  const cruise = createSimulation({
    input: { read: () => ({ ...neutralInput, thrust: 1 }) },
  })
  const boosted = createSimulation({
    input: { read: () => ({ ...neutralInput, thrust: 1, boost: 1 }) },
  })

  const cruiseState = cruise.stepFixed()
  const boostedState = boosted.stepFixed()

  assert.equal(boostedState.speed, cruiseState.speed * tuning.boostMultiplier)
  assert.deepEqual(boostedState.basis, cruiseState.basis)
  assert.equal(boosted.getLastAppliedInput().boost, 1)
})

test('brake input decreases existing speed without reversing it', () => {
  const simulation = createSimulation({
    input: { read: () => ({ ...neutralInput, brake: 1 }) },
    initialState: {
      velocity: { x: 0, y: 0, z: -10 },
    },
  })

  const before = simulation.getState()
  const after = simulation.stepFixed()

  assert.ok(after.speed < before.speed)
  assert.ok(after.speed > 0)
  assert.ok(after.velocity.z < 0)
})

test('large finite brake tuning stops instead of stepping through zero into reverse', () => {
  const simulation = createSimulation({
    input: { read: () => ({ ...neutralInput, brake: 1 }) },
    tuning: { ...tuning, brakeForce: 600 },
    initialState: {
      velocity: { x: 0, y: 0, z: -10 },
    },
  })

  const after = simulation.stepFixed()

  assert.equal(after.speed, 0)
  assert.deepEqual(after.velocity, { x: 0, y: 0, z: 0 })
})

test('planet exclusion sphere prevents tunneling and removes inward velocity', () => {
  const simulation = createSimulation({
    initialState: {
      position: { x: 0, y: 0, z: -103 },
      velocity: { x: 0, y: 0, z: 20_000 },
    },
    exclusionSphere: {
      center: { x: 0, y: 0, z: 0 },
      radius: 100,
      clearance: 2,
    },
  })

  const after = simulation.stepFixed()
  assert.equal(Math.hypot(after.position.x, after.position.y, after.position.z), 102)
  assert.ok(after.velocity.z <= 0, 'inward velocity must be removed at the boundary')
})

test('integrates angular velocity into a normalized orientation and ship basis', () => {
  const simulation = createSimulation({
    input: { read: () => ({ ...neutralInput, yaw: 1 }) },
  })

  const state = simulation.stepFixed()
  const quaternionLength = Math.hypot(
    state.orientation.x,
    state.orientation.y,
    state.orientation.z,
    state.orientation.w,
  )

  assert.ok(state.angularVelocity.y > 0)
  assert.ok(state.basis.forward.x < 0)
  assert.ok(Math.abs(quaternionLength - 1) < 1e-12)
  assert.equal(
    Object.values(state).flatMap((value) =>
      typeof value === 'object' ? Object.values(value) : [value],
    ).every((value) => typeof value !== 'number' || Number.isFinite(value)),
    true,
  )
})

test('samples target distance, angular alignment error, and signed closing speed', () => {
  const simulation = createSimulation({
    initialState: {
      velocity: { x: 0, y: 0, z: -4 },
    },
  })

  assert.deepEqual(simulation.sampleTarget({ x: 0, y: 0, z: -10 }), {
    distanceToTarget: 10,
    alignmentError: 0,
    closingSpeed: 4,
    speed: 4,
  })
  const behind = simulation.sampleTarget({ x: 0, y: 0, z: 10 })
  assert.equal(behind.distanceToTarget, 10)
  assert.equal(behind.alignmentError, Math.PI)
  assert.equal(behind.closingSpeed, -4)
})

test('identical input sequences produce identical state and force histories', () => {
  const sequence: FlightInput[] = [
    { ...neutralInput, thrust: 1 },
    { ...neutralInput, thrust: 1, yaw: 0.5 },
    { ...neutralInput, strafeX: -0.5, pitch: 0.25 },
    { ...neutralInput, brake: 1 },
  ]

  const run = () => {
    let index = 0
    const forces: unknown[] = []
    const simulation = createSimulation({
      input: { read: () => sequence[index++]! },
      onReplaceForces: (replacement) => forces.push(replacement),
    })
    for (let step = 0; step < sequence.length; step += 1) {
      simulation.stepFixed()
    }
    return { state: simulation.getState(), forces }
  }

  assert.deepEqual(run(), run())
})

test('invalid tuning, initial state, input, and target fail closed', () => {
  let reads = 0
  const input = {
    read: () => {
      reads += 1
      return neutralInput
    },
  }
  const invalidTunings: Array<
    [keyof CandidateFlightSimulationOptions['tuning'], number]
  > = [
    ['mainThrust', Number.NaN],
    ['strafeThrust', Number.POSITIVE_INFINITY],
    ['torque', Number.NEGATIVE_INFINITY],
    ['linearDamping', -1],
    ['angularDamping', -1],
    ['brakeForce', -1],
    ['mass', 0],
    ['angularInertia', Number.NaN],
  ]
  for (const [field, value] of invalidTunings) {
    assert.throws(
      () => createSimulation({ input, tuning: { ...tuning, [field]: value } }),
      new RegExp(field, 'i'),
    )
  }
  assert.equal(reads, 0)

  assert.throws(
    () => createSimulation({ initialState: { position: { x: Number.NaN, y: 0, z: 0 } } }),
    /position\.x/i,
  )

  let invalid = false
  const simulation = createSimulation({
    input: {
      read: () => invalid
        ? { ...neutralInput, thrust: Number.NaN }
        : neutralInput,
    },
  })
  simulation.stepFixed()
  const beforeFailure = simulation.getState()
  const forcesBeforeFailure = simulation.getLastAppliedForces()
  invalid = true
  assert.throws(() => simulation.stepFixed(), /input\.thrust/i)
  assert.equal(simulation.getState(), beforeFailure)
  assert.equal(simulation.getLastAppliedForces(), forcesBeforeFailure)
  assert.throws(
    () => simulation.sampleTarget({ x: 0, y: Number.POSITIVE_INFINITY, z: 0 }),
    /target\.y/i,
  )
})

test('force replacement failure is transactional and disposal is idempotent and terminal', () => {
  let replaceShouldFail = false
  let disposalDuringStepError: unknown
  const simulation = createSimulation({
    input: { read: () => ({ ...neutralInput, thrust: 1 }) },
    onReplaceForces: () => {
      if (!replaceShouldFail) return
      try {
        simulation.dispose()
      } catch (error) {
        disposalDuringStepError = error
      }
      throw new Error('synthetic replacement failure')
    },
  })
  simulation.stepFixed()
  const committed = simulation.getState()
  replaceShouldFail = true

  assert.throws(() => simulation.stepFixed(), /replacement failure/i)
  assert.match(String(disposalDuringStepError), /step.*progress|reentran/i)
  assert.equal(simulation.getState(), committed)

  replaceShouldFail = false
  simulation.dispose()
  simulation.dispose()
  assert.throws(() => simulation.stepFixed(), /disposed/i)
  assert.throws(() => simulation.getState(), /disposed/i)
  assert.throws(() => simulation.sampleTarget({ x: 0, y: 0, z: -1 }), /disposed/i)
})

test('candidate simulation stays renderer, engine, and DOM neutral', async () => {
  const source = await readFile(
    new URL('../src/space/candidateFlightSimulation.ts', import.meta.url),
    'utf8',
  )

  assert.match(source, /computeFlightForces/)
  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i,
  )
  assert.doesNotMatch(
    source,
    /\b(?:window|document|navigator|HTMLElement|HTMLCanvasElement|requestAnimationFrame|renderer)\b/i,
  )
})

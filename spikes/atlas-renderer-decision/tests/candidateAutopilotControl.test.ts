import assert from 'node:assert/strict'
import test from 'node:test'

import type { AutopilotPhase } from '../../../src/lib/knowledge-space/autopilotState.ts'
import {
  computeCandidateAutopilotInput,
  type CandidateAutopilotControlTuning,
} from '../src/space/candidateAutopilotControl.ts'
import { CandidateFlightSimulation } from '../src/space/candidateFlightSimulation.ts'

const flightTuning = {
  mainThrust: 60,
  strafeThrust: 30,
  torque: 12,
  linearDamping: 0,
  angularDamping: 0,
  brakeForce: 6,
  mass: 1,
  angularInertia: 1,
  boostMultiplier: 2.5,
}

const tuning: CandidateAutopilotControlTuning = {
  steeringGain: 2,
  alignmentGateRadians: 0.2,
  cruiseThrust: 0.65,
  cruiseSpeed: 30,
  approachSpeedPerMeter: 0.1,
  nearOrbitDistance: 100,
  nearOrbitMaxSpeed: 2,
}

function state(overrides: ConstructorParameters<typeof CandidateFlightSimulation>[0]['initialState'] = {}) {
  return new CandidateFlightSimulation({
    input: {
      read: () => ({
        thrust: 0,
        strafeX: 0,
        strafeY: 0,
        pitch: 0,
        yaw: 0,
        roll: 0,
        brake: 0,
        boost: 0,
      }),
    },
    tuning: flightTuning,
    initialState: overrides,
  }).getState()
}

function control(
  targetPosition: { x: number; y: number; z: number },
  phase: AutopilotPhase,
  flightState = state(),
) {
  return computeCandidateAutopilotInput({
    state: flightState,
    targetPosition,
    phase,
    tuning,
  })
}

test('aligns with signed yaw and pitch without applying forward thrust', () => {
  const right = control({ x: 10, y: 0, z: -10 }, 'align')
  const above = control({ x: 0, y: 10, z: -10 }, 'align')

  assert.ok(right.yaw < 0)
  assert.equal(right.pitch, 0)
  assert.ok(above.pitch > 0)
  assert.equal(above.yaw, 0)
  assert.equal(right.thrust, 0)
  assert.equal(above.thrust, 0)
  assert.equal(right.roll, 0)
})

test('chooses a deterministic turn for a target directly behind', () => {
  const input = control({ x: 0, y: 0, z: 10 }, 'align')
  assert.equal(input.yaw, 1)
  assert.equal(input.pitch, 0)
})

test('accelerates only after alignment and cruises below the speed target', () => {
  assert.equal(control({ x: 0, y: 0, z: -1_000 }, 'accelerate').thrust, 1)
  assert.equal(control({ x: 1_000, y: 0, z: 0 }, 'accelerate').thrust, 0)
  assert.equal(control({ x: 0, y: 0, z: -1_000 }, 'cruise').thrust, 0.65)

  const overspeed = state({ velocity: { x: 0, y: 0, z: -60 } })
  const input = control({ x: 0, y: 0, z: -1_000 }, 'cruise', overspeed)
  assert.equal(input.thrust, 0)
  assert.ok(input.brake > 0)

  const lateralOverspeed = state({ velocity: { x: 60, y: 0, z: 0 } })
  const lateralCruise = control(
    { x: 0, y: 0, z: -1_000 },
    'cruise',
    lateralOverspeed,
  )
  assert.equal(lateralCruise.thrust, 0)
  assert.equal(lateralCruise.brake, 1)

  const behindWithWideGate = computeCandidateAutopilotInput({
    state: state(),
    targetPosition: { x: 0, y: 0, z: 1_000 },
    phase: 'accelerate',
    tuning: { ...tuning, alignmentGateRadians: Math.PI },
  })
  assert.equal(behindWithWideGate.thrust, 0)
  assert.notEqual(behindWithWideGate.yaw, 0)
})

test('approach braking derives a safe closing speed from remaining distance', () => {
  const fast = state({ velocity: { x: 0, y: 0, z: -25 } })
  const braking = control({ x: 0, y: 0, z: -150 }, 'approach-braking', fast)
  assert.equal(braking.thrust, 0)
  assert.equal(braking.brake, 1)

  const slow = state({ velocity: { x: 0, y: 0, z: -1 } })
  const correcting = control({ x: 0, y: 0, z: -150 }, 'approach-braking', slow)
  assert.ok(correcting.thrust > 0)
  assert.equal(correcting.brake, 0)
})

test('near-orbit hold never thrusts through the target and brakes residual speed', () => {
  const moving = state({ velocity: { x: 0, y: 0, z: -5 } })
  const atTarget = control({ x: 0, y: 0, z: 0 }, 'near-orbit-hold', moving)
  assert.equal(atTarget.thrust, 0)
  assert.equal(atTarget.yaw, 0)
  assert.equal(atTarget.pitch, 0)
  assert.equal(atTarget.brake, 1)

  const insideHold = control({ x: 0, y: 0, z: -50 }, 'near-orbit-hold')
  assert.equal(insideHold.thrust, 0)

  const lateralOverspeed = state({ velocity: { x: 5, y: 0, z: 0 } })
  const approachInsideHold = control(
    { x: 0, y: 0, z: -50 },
    'approach-braking',
    lateralOverspeed,
  )
  assert.equal(approachInsideHold.thrust, 0)
  assert.equal(approachInsideHold.brake, 1)
})

test('near-orbit hold turns the vehicle onto a stable orbital tangent', () => {
  const radial = control({ x: 0, y: 0, z: -50 }, 'near-orbit-hold')
  assert.equal(radial.thrust, 0)
  assert.equal(radial.yaw, 0)
  assert.ok(radial.pitch > 0)

  const tangentState = state({
    orientation: {
      x: Math.SQRT1_2,
      y: 0,
      z: 0,
      w: Math.SQRT1_2,
    },
  })
  const tangent = control(
    { x: 0, y: 0, z: -50 },
    'near-orbit-hold',
    tangentState,
  )
  assert.equal(tangent.thrust, 0)
  assert.equal(tangent.yaw, 0)
  assert.ok(Math.abs(tangent.pitch) < 1e-12)
})

test('returns a frozen normalized input and is deterministic', () => {
  const first = control({ x: 30, y: 20, z: -100 }, 'acquire-target')
  const second = control({ x: 30, y: 20, z: -100 }, 'acquire-target')
  assert.deepEqual(first, second)
  assert.equal(Object.isFrozen(first), true)
  for (const [field, value] of Object.entries(first)) {
    assert.equal(Number.isFinite(value), true, field)
    assert.ok(value >= (field === 'brake' ? 0 : -1), field)
    assert.ok(value <= 1, field)
  }
})

test('fails closed for invalid target, state, phase, and tuning', () => {
  assert.throws(
    () => control({ x: Number.NaN, y: 0, z: 0 }, 'align'),
    /targetPosition\.x/,
  )
  assert.throws(
    () => control({ x: 0, y: 0, z: -10 }, 'jump' as AutopilotPhase),
    /phase/,
  )
  assert.throws(
    () => computeCandidateAutopilotInput({
      state: state(),
      targetPosition: { x: 0, y: 0, z: -10 },
      phase: 'align',
      tuning: { ...tuning, steeringGain: Number.POSITIVE_INFINITY },
    }),
    /steeringGain/,
  )
  const malformed = { ...state(), speed: Number.NaN }
  assert.throws(
    () => computeCandidateAutopilotInput({
      state: malformed,
      targetPosition: { x: 0, y: 0, z: -10 },
      phase: 'align',
      tuning,
    }),
    /state\.speed/,
  )
  const mirrored = {
    ...state(),
    basis: {
      forward: { x: 0, y: 0, z: -1 },
      right: { x: 1, y: 0, z: 0 },
      up: { x: 0, y: -1, z: 0 },
    },
  }
  assert.throws(
    () => computeCandidateAutopilotInput({
      state: mirrored,
      targetPosition: { x: 0, y: 0, z: -10 },
      phase: 'align',
      tuning,
    }),
    /right handed/,
  )
})

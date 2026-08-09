import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { NAVIGATION_STATION_ID } from '../src/lib/knowledge-space/entityDefinitions.ts'
import type { LaunchIntent } from '../src/lib/knowledge-space/launchIntent.ts'
import {
  AUTOPILOT_STATE_VERSION,
  applyManualInput,
  clearTarget,
  closeStarMap,
  createAutopilotState,
  openStarMap,
  resolveAutopilotPhase,
  returnToNavigationStation,
  resumeAutopilot,
  selectTarget,
  updateAutopilotState,
  type AutopilotTargetSample,
  type AutopilotTuning,
} from '../src/lib/knowledge-space/autopilotState.ts'

const tuning = {
  alignmentErrorThreshold: 0.05,
  cruiseDistance: 2000,
  approachBrakingDistance: 500,
  nearOrbitDistance: 100,
  cruiseSpeed: 100,
  nearOrbitMaxSpeed: 5,
  manualTakeoverThreshold: 0.2,
} satisfies AutopilotTuning

function planetSample(
  overrides: Partial<AutopilotTargetSample> = {}
): AutopilotTargetSample {
  return {
    targetId: 'ai-research',
    targetResolved: true,
    distanceToTarget: 3000,
    alignmentError: 0,
    speed: 0,
    ...overrides,
  }
}

test('targeted launch selects its planet and starts target acquisition', () => {
  const intent: LaunchIntent = {
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  }

  assert.deepEqual(createAutopilotState(intent), {
    version: AUTOPILOT_STATE_VERSION,
    controlMode: 'autopilot',
    selectedTargetId: 'ai-research',
    autopilotPhase: 'acquire-target',
    routeRevision: 1,
    entryReady: false,
    courseHoldResumeMode: null,
  })
})

test('exploration launch starts manual flight without a target', () => {
  const intent: LaunchIntent = {
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  }

  assert.deepEqual(createAutopilotState(intent), {
    version: AUTOPILOT_STATE_VERSION,
    controlMode: 'manual',
    selectedTargetId: null,
    autopilotPhase: null,
    routeRevision: 0,
    entryReady: false,
    courseHoldResumeMode: null,
  })
})

test('current semantic sample deterministically resolves every autopilot phase', () => {
  const cases: Array<
    [Partial<AutopilotTargetSample>, ReturnType<typeof resolveAutopilotPhase>]
  > = [
    [{ targetResolved: false }, 'acquire-target'],
    [{ alignmentError: 0.2 }, 'align'],
    [{ distanceToTarget: 3000, speed: 20 }, 'accelerate'],
    [{ distanceToTarget: 1500, speed: 100 }, 'cruise'],
    [{ distanceToTarget: 400, speed: 40 }, 'approach-braking'],
    [{ distanceToTarget: 50, speed: 2 }, 'near-orbit-hold'],
  ]

  for (const [sample, expected] of cases) {
    assert.equal(resolveAutopilotPhase(planetSample(sample), tuning), expected)
  }
})

test('autopilot follows a safe continuous route and reacquires a lost target', () => {
  let state = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })

  const samples: Array<[Partial<AutopilotTargetSample>, string]> = [
    [{ targetResolved: false }, 'acquire-target'],
    [{ alignmentError: 0.2 }, 'align'],
    [{ distanceToTarget: 3000, speed: 20 }, 'accelerate'],
    [{ distanceToTarget: 1500, speed: 100 }, 'cruise'],
    [{ distanceToTarget: 400, speed: 40 }, 'approach-braking'],
    [{ distanceToTarget: 50, speed: 2 }, 'near-orbit-hold'],
    [{ targetResolved: false, distanceToTarget: 50, speed: 2 }, 'acquire-target'],
  ]

  for (const [sample, expectedPhase] of samples) {
    state = updateAutopilotState(state, planetSample(sample), tuning)
    assert.equal(state.autopilotPhase, expectedPhase)
  }
})

test('phase resolution prioritizes braking and locks exact safety boundaries', () => {
  assert.equal(
    resolveAutopilotPhase(
      planetSample({
        distanceToTarget: tuning.approachBrakingDistance,
        alignmentError: 1,
        speed: tuning.cruiseSpeed * 2,
      }),
      tuning
    ),
    'approach-braking'
  )
  assert.equal(
    resolveAutopilotPhase(
      planetSample({
        distanceToTarget: tuning.nearOrbitDistance,
        alignmentError: 1,
        speed: tuning.nearOrbitMaxSpeed,
      }),
      tuning
    ),
    'near-orbit-hold'
  )
  assert.equal(
    resolveAutopilotPhase(
      planetSample({
        distanceToTarget: tuning.nearOrbitDistance,
        speed: tuning.nearOrbitMaxSpeed + 0.01,
      }),
      tuning
    ),
    'approach-braking'
  )
  assert.equal(
    resolveAutopilotPhase(
      planetSample({
        distanceToTarget: tuning.cruiseDistance + 1,
        alignmentError: tuning.alignmentErrorThreshold,
        speed: tuning.cruiseSpeed - 1,
      }),
      tuning
    ),
    'accelerate'
  )
  assert.equal(
    resolveAutopilotPhase(
      planetSample({
        distanceToTarget: tuning.cruiseDistance,
        speed: tuning.cruiseSpeed - 1,
      }),
      tuning
    ),
    'cruise'
  )
})

test('meaningful manual input takes control without clearing the target', () => {
  const initial = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })

  const belowThreshold = applyManualInput(initial, 0.19, tuning)
  const takeover = applyManualInput(initial, 0.2, tuning)

  assert.equal(belowThreshold, initial)
  assert.deepEqual(takeover, {
    ...initial,
    controlMode: 'manual',
    autopilotPhase: null,
  })
  assert.equal(takeover.selectedTargetId, 'ai-research')
})

test('resuming autopilot recomputes from the current sample and revises the route', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const manual = applyManualInput(launched, 1, tuning)
  const resumed = resumeAutopilot(
    manual,
    planetSample({ distanceToTarget: 1500, speed: 100 }),
    tuning
  )

  assert.equal(resumed.controlMode, 'autopilot')
  assert.equal(resumed.autopilotPhase, 'cruise')
  assert.equal(resumed.selectedTargetId, 'ai-research')
  assert.equal(resumed.routeRevision, launched.routeRevision + 1)
})

test('route revision exhaustion fails closed without producing an unsafe integer', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const exhausted = {
    ...launched,
    routeRevision: Number.MAX_SAFE_INTEGER,
  }

  assert.throws(
    () => resumeAutopilot(exhausted, planetSample(), tuning),
    /route revision/i
  )
  assert.throws(
    () => returnToNavigationStation(exhausted),
    /route revision/i
  )
})

test('selecting and clearing a target remain explicit manual operations', () => {
  const exploring = createAutopilotState({
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  })
  const selected = selectTarget(exploring, 'ai-agents')
  const cleared = clearTarget(selected)

  assert.deepEqual(selected, {
    ...exploring,
    selectedTargetId: 'ai-agents',
  })
  assert.deepEqual(cleared, exploring)
})

test('return to station always starts a fresh recovery route', () => {
  const exploring = createAutopilotState({
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  })
  const recovery = returnToNavigationStation(exploring)

  assert.deepEqual(recovery, {
    ...exploring,
    controlMode: 'autopilot',
    selectedTargetId: NAVIGATION_STATION_ID,
    autopilotPhase: 'acquire-target',
    routeRevision: 1,
  })
  assert.equal(recovery.entryReady, false)
})

test('star map course hold restores manual mode without creating a route', () => {
  const exploring = createAutopilotState({
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  })
  const selected = selectTarget(exploring, 'ai-agents')
  const held = openStarMap(selected)
  const restored = closeStarMap(held, null, tuning)

  assert.deepEqual(held, {
    ...selected,
    controlMode: 'course-hold',
    courseHoldResumeMode: 'manual',
  })
  assert.deepEqual(restored, selected)
  assert.equal(restored.routeRevision, exploring.routeRevision)
})

test('star map course hold recomputes an active autopilot route on close', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const held = openStarMap(launched)
  const restored = closeStarMap(
    held,
    planetSample({ distanceToTarget: 1500, speed: 100 }),
    tuning
  )

  assert.equal(held.controlMode, 'course-hold')
  assert.equal(held.courseHoldResumeMode, 'autopilot')
  assert.equal(held.autopilotPhase, null)
  assert.equal(restored.controlMode, 'autopilot')
  assert.equal(restored.autopilotPhase, 'cruise')
  assert.equal(restored.routeRevision, launched.routeRevision + 1)
})

test('target changes inside the star map resume in manual mode', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const held = openStarMap(launched)
  const switched = selectTarget(held, 'ai-agents')
  const closedAfterSwitch = closeStarMap(switched, null, tuning)
  const cleared = clearTarget(openStarMap(launched))
  const closedAfterClear = closeStarMap(cleared, null, tuning)

  assert.equal(closedAfterSwitch.controlMode, 'manual')
  assert.equal(closedAfterSwitch.selectedTargetId, 'ai-agents')
  assert.equal(closedAfterSwitch.autopilotPhase, null)
  assert.equal(closedAfterClear.controlMode, 'manual')
  assert.equal(closedAfterClear.selectedTargetId, null)
})

test('return-to-station overrides course hold with a fresh recovery route', () => {
  const held = openStarMap(
    createAutopilotState({
      version: 1,
      mode: 'explore',
      autopilot: false,
      source: 'orbit-hub',
    })
  )
  const recovery = returnToNavigationStation(held)

  assert.equal(recovery.controlMode, 'autopilot')
  assert.equal(recovery.selectedTargetId, NAVIGATION_STATION_ID)
  assert.equal(recovery.autopilotPhase, 'acquire-target')
  assert.equal(recovery.courseHoldResumeMode, null)
  assert.equal(recovery.routeRevision, held.routeRevision + 1)
})

test('near-orbit planet state exposes entryReady without auto entry or route revision', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const arrived = updateAutopilotState(
    launched,
    planetSample({ distanceToTarget: 50, speed: 2 }),
    tuning
  )

  assert.equal(arrived.autopilotPhase, 'near-orbit-hold')
  assert.equal(arrived.entryReady, true)
  assert.equal(arrived.routeRevision, launched.routeRevision)
  assert.equal('route' in arrived, false)
  assert.equal('entryIntent' in arrived, false)
  assert.equal('autoEnter' in arrived, false)
})

test('navigation station can hold near orbit but never becomes entry-ready', () => {
  const recovery = returnToNavigationStation(
    createAutopilotState({
      version: 1,
      mode: 'explore',
      autopilot: false,
      source: 'orbit-hub',
    })
  )
  const held = updateAutopilotState(
    recovery,
    {
      ...planetSample({ distanceToTarget: 50, speed: 2 }),
      targetId: NAVIGATION_STATION_ID,
    },
    tuning
  )

  assert.equal(held.autopilotPhase, 'near-orbit-hold')
  assert.equal(held.entryReady, false)
})

test('manual and course-hold planet arrival preserve explicit entry readiness', () => {
  const exploring = createAutopilotState({
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  })
  const manual = selectTarget(exploring, 'ai-research')
  const arrived = updateAutopilotState(
    manual,
    planetSample({ distanceToTarget: 50, speed: 2 }),
    tuning
  )
  const held = openStarMap(arrived)

  assert.equal(arrived.controlMode, 'manual')
  assert.equal(arrived.autopilotPhase, null)
  assert.equal(arrived.entryReady, true)
  assert.equal(held.controlMode, 'course-hold')
  assert.equal(held.entryReady, true)
})

test('unknown targets and mismatched samples throw before changing state', () => {
  const exploring = createAutopilotState({
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  })
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })

  assert.throws(
    () => selectTarget(exploring, 'missing-entity' as never),
    /unknown.*target/i
  )
  assert.throws(
    () =>
      createAutopilotState({
        version: 1,
        mode: 'targeted',
        targetId: 'missing-planet',
        autopilot: true,
        source: 'orbit-hub',
      } as unknown as LaunchIntent),
    /unknown.*target/i
  )
  assert.throws(
    () =>
      resumeAutopilot(
        launched,
        planetSample({ targetId: 'ai-agents' }),
        tuning
      ),
    /does not match/i
  )
  assert.throws(
    () =>
      updateAutopilotState(
        launched,
        planetSample({ targetId: 'ai-agents' }),
        tuning
      ),
    /does not match/i
  )
  assert.throws(
    () =>
      closeStarMap(
        openStarMap(launched),
        planetSample({ targetId: 'ai-agents' }),
        tuning
      ),
    /does not match/i
  )
})

test('launch intent discriminants fail closed at the public boundary', () => {
  const invalidIntents = [
    {
      version: 1,
      mode: 'targeted',
      targetId: 'ai-research',
      autopilot: false,
      source: 'orbit-hub',
    },
    {
      version: 1,
      mode: 'explore',
      autopilot: true,
      source: 'orbit-hub',
    },
    {
      version: 1,
      mode: 'bogus',
      autopilot: false,
      source: 'orbit-hub',
    },
    {
      version: 1,
      mode: 'explore',
      targetId: 'ai-research',
      autopilot: false,
      source: 'orbit-hub',
    },
    {
      version: 1,
      mode: 'explore',
      autopilot: false,
      source: 'orbit-hub',
      runtime: { renderer: 'forbidden' },
    },
  ]

  for (const intent of invalidIntents) {
    assert.throws(
      () => createAutopilotState(intent as unknown as LaunchIntent),
      /launch intent/i
    )
  }
})

test('forged semantic states and extra runtime fields fail closed', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const invalidStates = [
    { ...launched, controlMode: 'bogus' },
    { ...launched, routeRevision: -1 },
    { ...launched, routeRevision: 1.5 },
    { ...launched, entryReady: 'yes' },
    { ...launched, autopilotPhase: null },
    { ...launched, courseHoldResumeMode: 'manual' },
    {
      ...launched,
      runtime: { renderer: 'forbidden' },
    },
  ]

  for (const state of invalidStates) {
    assert.throws(
      () => applyManualInput(state as never, 0, tuning),
      /autopilot state/i
    )
  }
})

test('tuning must be finite, non-negative, and safely ordered', () => {
  const invalidTuning: Array<[Partial<AutopilotTuning>, RegExp]> = [
    [{ cruiseDistance: Number.NaN }, /cruiseDistance/i],
    [{ alignmentErrorThreshold: -0.01 }, /alignmentErrorThreshold/i],
    [
      { nearOrbitDistance: tuning.approachBrakingDistance },
      /nearOrbitDistance.*approachBrakingDistance/i,
    ],
    [
      { approachBrakingDistance: tuning.cruiseDistance },
      /approachBrakingDistance.*cruiseDistance/i,
    ],
    [{ nearOrbitMaxSpeed: tuning.cruiseSpeed + 1 }, /nearOrbitMaxSpeed.*cruiseSpeed/i],
    [{ manualTakeoverThreshold: 1.01 }, /manualTakeoverThreshold/i],
  ]

  for (const [override, expected] of invalidTuning) {
    assert.throws(
      () => resolveAutopilotPhase(planetSample(), { ...tuning, ...override }),
      expected
    )
  }
})

test('target samples and manual input magnitude must be finite and physical', () => {
  const invalidSamples: Array<[Partial<AutopilotTargetSample>, RegExp]> = [
    [{ distanceToTarget: Number.POSITIVE_INFINITY }, /distanceToTarget/i],
    [{ distanceToTarget: -1 }, /distanceToTarget/i],
    [{ alignmentError: Number.NaN }, /alignmentError/i],
    [{ alignmentError: -0.01 }, /alignmentError/i],
    [{ speed: Number.NEGATIVE_INFINITY }, /speed/i],
    [{ speed: -0.01 }, /speed/i],
  ]

  for (const [override, expected] of invalidSamples) {
    assert.throws(
      () => resolveAutopilotPhase(planetSample(override), tuning),
      expected
    )
  }

  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  for (const magnitude of [Number.NaN, Number.POSITIVE_INFINITY, -0.01, 1.01]) {
    assert.throws(
      () => applyManualInput(launched, magnitude, tuning),
      /inputMagnitude/i
    )
  }
})

test('phase resolution is independent of rotated or shifted world coordinates', () => {
  const semanticSample = planetSample({ distanceToTarget: 1500, speed: 100 })
  const shiftedAndRotated = {
    ...semanticSample,
    worldPosition: { x: 9e12, y: -4e12, z: 7e12 },
    shipQuaternion: { x: 0.5, y: 0.5, z: 0.5, w: 0.5 },
  } as AutopilotTargetSample

  assert.equal(
    resolveAutopilotPhase(shiftedAndRotated, tuning),
    resolveAutopilotPhase(semanticSample, tuning)
  )
})

test('semantic state is immutable and retains no mutable sample or tuning objects', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const sample = { ...planetSample({ distanceToTarget: 1500, speed: 100 }) }
  const mutableTuning = { ...tuning }
  const resumed = resumeAutopilot(launched, sample, mutableTuning)
  const snapshot = structuredClone(resumed)

  sample.distanceToTarget = 1
  sample.speed = 999
  mutableTuning.cruiseDistance = 1

  assert.equal(Object.isFrozen(launched), true)
  assert.equal(Object.isFrozen(resumed), true)
  assert.deepEqual(resumed, snapshot)
})

test('no-op transitions canonicalize valid mutable state without losing stable identity', () => {
  const launched = createAutopilotState({
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  })
  const manual = applyManualInput(launched, 1, tuning)
  const mutableManual = { ...manual }
  const canonicalManual = applyManualInput(mutableManual, 0, tuning)

  assert.notEqual(canonicalManual, mutableManual)
  assert.equal(Object.isFrozen(canonicalManual), true)
  assert.equal(applyManualInput(canonicalManual, 0, tuning), canonicalManual)

  const held = openStarMap(launched)
  const mutableHeld = { ...held }
  const canonicalHeld = openStarMap(mutableHeld)
  assert.notEqual(canonicalHeld, mutableHeld)
  assert.equal(Object.isFrozen(canonicalHeld), true)
  assert.equal(openStarMap(canonicalHeld), canonicalHeld)

  const mutableNonHeld = { ...manual }
  const canonicalNonHeld = closeStarMap(mutableNonHeld, null, tuning)
  assert.notEqual(canonicalNonHeld, mutableNonHeld)
  assert.equal(Object.isFrozen(canonicalNonHeld), true)
  assert.equal(closeStarMap(canonicalNonHeld, null, tuning), canonicalNonHeld)

  mutableManual.routeRevision = 99
  mutableHeld.routeRevision = 99
  mutableNonHeld.routeRevision = 99
  assert.notEqual(canonicalManual.routeRevision, 99)
  assert.notEqual(canonicalHeld.routeRevision, 99)
  assert.notEqual(canonicalNonHeld.routeRevision, 99)
})

test('autopilot state has no DOM, renderer, UI, or physics-engine dependency', async () => {
  const source = await readFile(
    new URL('../src/lib/knowledge-space/autopilotState.ts', import.meta.url),
    'utf8'
  )

  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:window|document|navigator|HTMLElement|renderer|physics|rigidBody|position|rotation|quaternion)\b/i
  )
})

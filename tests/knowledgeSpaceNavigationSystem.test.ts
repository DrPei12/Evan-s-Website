import assert from 'node:assert/strict'
import test from 'node:test'

import * as runtimeCore from '../src/lib/knowledge-space/runtime/index.ts'
import type { AutopilotTuning } from '../src/lib/knowledge-space/autopilotState.ts'
import type { LaunchIntent } from '../src/lib/knowledge-space/launchIntent.ts'
import { NavigationSystem } from '../src/lib/knowledge-space/runtime/NavigationSystem.ts'

const neutralInput = {
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
} as const

const tuning = {
  alignmentErrorThreshold: 0.1,
  cruiseDistance: 1_000,
  approachBrakingDistance: 300,
  nearOrbitDistance: 100,
  cruiseSpeed: 80,
  nearOrbitMaxSpeed: 10,
  manualTakeoverThreshold: 0.25,
} satisfies AutopilotTuning

const targetedIntent = {
  version: 1,
  mode: 'targeted',
  targetId: 'ai-research',
  autopilot: true,
  source: 'orbit-hub',
} satisfies LaunchIntent

const exploreIntent = {
  version: 1,
  mode: 'explore',
  autopilot: false,
  source: 'orbit-hub',
} satisfies LaunchIntent

test('runtime exports the renderer-neutral NavigationSystem', () => {
  assert.equal(typeof runtimeCore.NavigationSystem, 'function')
})

test('targeted construction creates one exact frozen active snapshot without sampling ports', () => {
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('constructor must not sample a target')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('constructor must not sample flight input')
      },
    },
  })

  const snapshot = navigation.getSnapshot()

  assert.deepEqual(snapshot, {
    version: 1,
    lifecycle: 'active',
    state: {
      version: 1,
      controlMode: 'autopilot',
      selectedTargetId: 'ai-research',
      autopilotPhase: 'acquire-target',
      routeRevision: 1,
      entryReady: false,
      courseHoldResumeMode: null,
    },
    guidanceIntent: {
      version: 1,
      controlMode: 'autopilot',
      selectedTargetId: 'ai-research',
      autopilotPhase: 'acquire-target',
      routeRevision: 1,
      entryReady: false,
    },
  })
  assert.deepEqual(Object.keys(snapshot), [
    'version',
    'lifecycle',
    'state',
    'guidanceIntent',
  ])
  assert.equal(Object.isFrozen(snapshot), true)
  assert.equal(Object.isFrozen(snapshot.state), true)
  assert.equal(Object.isFrozen(snapshot.guidanceIntent), true)
  assert.equal(navigation.getGuidanceIntent(), snapshot.guidanceIntent)
})

test('exploration exposes only frozen session-safe navigation and no guidance', () => {
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected target sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected flight input sample')
      },
    },
  })

  const sessionNavigation = navigation.getSessionNavigation()

  assert.equal(navigation.getGuidanceIntent(), null)
  assert.deepEqual(sessionNavigation, {
    selectedTargetId: null,
    controlMode: 'manual',
    routeRevision: 0,
  })
  assert.deepEqual(Object.keys(sessionNavigation), [
    'selectedTargetId',
    'controlMode',
    'routeRevision',
  ])
  assert.equal(Object.isFrozen(sessionNavigation), true)
})

test('update gives manual takeover priority and skips target sampling', () => {
  let inputReads = 0
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: () => {
        targetSamples += 1
        throw new Error('manual takeover must skip target sampling')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        inputReads += 1
        return { ...neutralInput, roll: -0.3 }
      },
    },
  })

  const snapshot = navigation.update()

  assert.equal(inputReads, 1)
  assert.equal(targetSamples, 0)
  assert.equal(snapshot, navigation.getSnapshot())
  assert.equal(snapshot.state.controlMode, 'manual')
  assert.equal(snapshot.state.selectedTargetId, 'ai-research')
  assert.equal(snapshot.state.routeRevision, 1)
  assert.equal(snapshot.guidanceIntent, null)
})

test('update samples the selected target once and advances semantic guidance', () => {
  let inputReads = 0
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: (targetId) => {
        targetSamples += 1
        return {
          targetId,
          targetResolved: true,
          distanceToTarget: 2_000,
          alignmentError: 0.2,
          speed: 0,
        }
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        inputReads += 1
        return neutralInput
      },
    },
  })

  const snapshot = navigation.update()

  assert.equal(inputReads, 1)
  assert.equal(targetSamples, 1)
  assert.equal(snapshot.state.autopilotPhase, 'align')
  assert.equal(snapshot.guidanceIntent?.autopilotPhase, 'align')
})

test('selectTarget records a manual semantic target without sampling or guidance', () => {
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('selectTarget must not sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('selectTarget must not read input')
      },
    },
  })

  const snapshot = navigation.selectTarget('ai-agents')

  assert.equal(snapshot.state.controlMode, 'manual')
  assert.equal(snapshot.state.selectedTargetId, 'ai-agents')
  assert.equal(snapshot.state.routeRevision, 0)
  assert.equal(snapshot.guidanceIntent, null)
  assert.deepEqual(navigation.getSessionNavigation(), {
    selectedTargetId: 'ai-agents',
    controlMode: 'manual',
    routeRevision: 0,
  })
})

test('manual target updates entry readiness and preserves identity on semantic no-op', () => {
  let inputReads = 0
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: (targetId) => {
        targetSamples += 1
        return {
          targetId,
          targetResolved: true,
          distanceToTarget: 50,
          alignmentError: 0,
          speed: 5,
        }
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        inputReads += 1
        return neutralInput
      },
    },
  })
  navigation.selectTarget('ai-research')

  const arrived = navigation.update()
  const unchanged = navigation.update()

  assert.equal(inputReads, 2)
  assert.equal(targetSamples, 2)
  assert.equal(arrived.state.controlMode, 'manual')
  assert.equal(arrived.state.autopilotPhase, null)
  assert.equal(arrived.state.entryReady, true)
  assert.equal(arrived.guidanceIntent, null)
  assert.equal(unchanged, arrived)
})

test('clearTarget removes manual target state and repeats as an identity no-op', () => {
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('clearTarget must not sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('clearTarget must not read input')
      },
    },
  })
  navigation.selectTarget('ai-agents')

  const cleared = navigation.clearTarget()
  const unchanged = navigation.clearTarget()

  assert.equal(cleared.state.controlMode, 'manual')
  assert.equal(cleared.state.selectedTargetId, null)
  assert.equal(cleared.state.entryReady, false)
  assert.equal(cleared.guidanceIntent, null)
  assert.equal(unchanged, cleared)
})

test('resumeAutopilot samples the selected target once and publishes guidance', () => {
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: (targetId) => {
        targetSamples += 1
        return {
          targetId,
          targetResolved: true,
          distanceToTarget: 2_000,
          alignmentError: 0,
          speed: 0,
        }
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('resumeAutopilot must not read input')
      },
    },
  })
  navigation.selectTarget('ai-agents')

  const resumed = navigation.resumeAutopilot()

  assert.equal(targetSamples, 1)
  assert.equal(resumed.state.controlMode, 'autopilot')
  assert.equal(resumed.state.selectedTargetId, 'ai-agents')
  assert.equal(resumed.state.autopilotPhase, 'accelerate')
  assert.equal(resumed.state.routeRevision, 1)
  assert.equal(resumed.guidanceIntent?.selectedTargetId, 'ai-agents')
})

test('returnToNavigationStation reroutes semantically without sampling ports', () => {
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('return command must not sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('return command must not read input')
      },
    },
  })

  const returning = navigation.returnToNavigationStation()

  assert.equal(returning.state.controlMode, 'autopilot')
  assert.equal(
    returning.state.selectedTargetId,
    'atlas-navigation-station'
  )
  assert.equal(returning.state.autopilotPhase, 'acquire-target')
  assert.equal(returning.state.routeRevision, 2)
  assert.equal(
    returning.guidanceIntent?.selectedTargetId,
    'atlas-navigation-station'
  )
})

test('openStarMap holds course while session navigation keeps its resume mode', () => {
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('openStarMap must not sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('openStarMap must not read input')
      },
    },
  })

  const held = navigation.openStarMap()
  const unchanged = navigation.openStarMap()

  assert.equal(held.state.controlMode, 'course-hold')
  assert.equal(held.state.courseHoldResumeMode, 'autopilot')
  assert.equal(held.state.autopilotPhase, null)
  assert.equal(held.guidanceIntent, null)
  assert.deepEqual(navigation.getSessionNavigation(), {
    selectedTargetId: 'ai-research',
    controlMode: 'autopilot',
    routeRevision: 1,
  })
  assert.equal(unchanged, held)
})

test('closeStarMap samples once to resume held autopilot from current semantics', () => {
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: (targetId) => {
        targetSamples += 1
        return {
          targetId,
          targetResolved: true,
          distanceToTarget: 2_000,
          alignmentError: 0.2,
          speed: 0,
        }
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('closeStarMap must not read input')
      },
    },
  })
  navigation.openStarMap()

  const resumed = navigation.closeStarMap()

  assert.equal(targetSamples, 1)
  assert.equal(resumed.state.controlMode, 'autopilot')
  assert.equal(resumed.state.autopilotPhase, 'align')
  assert.equal(resumed.state.routeRevision, 2)
  assert.equal(resumed.state.courseHoldResumeMode, null)
  assert.equal(resumed.guidanceIntent?.autopilotPhase, 'align')
})

test('subscribe publishes only actual changes and supports idempotent unsubscribe', () => {
  let inputReads = 0
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        targetSamples += 1
        throw new Error('targetless update must not sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        inputReads += 1
        return neutralInput
      },
    },
  })
  const publications: unknown[] = []

  const unsubscribe = navigation.subscribe((snapshot) => {
    publications.push(snapshot)
  })
  const initial = navigation.getSnapshot()
  const unchangedUpdate = navigation.update()
  const selected = navigation.selectTarget('ai-agents')
  const unchangedSelection = navigation.selectTarget('ai-agents')
  unsubscribe()
  unsubscribe()
  navigation.clearTarget()

  assert.equal(inputReads, 1)
  assert.equal(targetSamples, 0)
  assert.equal(unchangedUpdate, initial)
  assert.equal(unchangedSelection, selected)
  assert.deepEqual(publications, [selected])
})

test('listener failures are isolated after commit and reported without blocking peers', () => {
  const listenerError = new Error('synthetic listener failure')
  const reported: unknown[] = []
  const received: unknown[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
    onPublicationError: (error) => {
      reported.push(error)
    },
  })
  navigation.subscribe(() => {
    throw listenerError
  })
  navigation.subscribe((snapshot) => {
    received.push(snapshot)
  })

  const selected = navigation.selectTarget('ai-agents')

  assert.equal(navigation.getSnapshot(), selected)
  assert.deepEqual(reported, [listenerError])
  assert.deepEqual(received, [selected])
})

test('listener failures reach every peer before the first error propagates without a handler', () => {
  const firstError = new Error('first synchronous listener failure')
  const secondError = new Error('second synchronous listener failure')
  const events: string[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
  })
  navigation.subscribe(() => {
    events.push('first')
    throw firstError
  })
  navigation.subscribe((snapshot) => {
    events.push(`peer:${snapshot.state.selectedTargetId}`)
  })
  navigation.subscribe(() => {
    events.push('second')
    throw secondError
  })

  let propagated: unknown
  try {
    navigation.selectTarget('ai-agents')
  } catch (error) {
    propagated = error
  }

  assert.equal(propagated, firstError)
  assert.deepEqual(events, ['first', 'peer:ai-agents', 'second'])
  assert.equal(navigation.getSnapshot().state.selectedTargetId, 'ai-agents')
})

test('async listeners report their contract violation and rejection without blocking peers', async () => {
  const rejection = new Error('synthetic async listener rejection')
  const reported: unknown[] = []
  const events: string[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
    onPublicationError: (error) => {
      reported.push(error)
    },
  })
  navigation.subscribe(async () => {
    events.push('async')
    await Promise.resolve()
    throw rejection
  })
  navigation.subscribe(() => {
    events.push('peer')
  })

  const selected = navigation.selectTarget('ai-agents')
  await new Promise<void>((resolve) => setImmediate(resolve))

  assert.equal(selected.state.selectedTargetId, 'ai-agents')
  assert.deepEqual(events, ['async', 'peer'])
  assert.equal(reported.length, 2)
  assert.match(String(reported[0]), /listener.*synchronous|return void/i)
  assert.equal(reported[1], rejection)
})

test('async listener without a handler throws a synchronous contract error after peers', async () => {
  const rejection = new Error('consumed async listener rejection')
  const events: string[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
  })
  navigation.subscribe(async () => {
    events.push('async')
    await Promise.resolve()
    throw rejection
  })
  navigation.subscribe(() => {
    events.push('peer')
  })

  let propagated: unknown
  try {
    navigation.selectTarget('ai-agents')
  } catch (error) {
    propagated = error
  }
  await new Promise<void>((resolve) => setImmediate(resolve))

  assert.match(String(propagated), /listener.*synchronous|return void/i)
  assert.deepEqual(events, ['async', 'peer'])
  assert.equal(navigation.getSnapshot().state.selectedTargetId, 'ai-agents')
})

test('listener reentrancy is rejected without replacing the outer committed state', () => {
  const reported: unknown[] = []
  const received: unknown[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
    onPublicationError: (error) => {
      reported.push(error)
    },
  })
  navigation.subscribe(() => {
    navigation.clearTarget()
  })
  navigation.subscribe((snapshot) => {
    received.push(snapshot)
  })

  const selected = navigation.selectTarget('ai-agents')

  assert.equal(selected.state.selectedTargetId, 'ai-agents')
  assert.equal(navigation.getSnapshot(), selected)
  assert.equal(reported.length, 1)
  assert.match(String(reported[0]), /mutation.*progress|reentran/i)
  assert.deepEqual(received, [selected])
})

test('dispose publishes one terminal snapshot and rejects later mutation or subscription', () => {
  let inputReads = 0
  let targetSamples = 0
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning,
    targetSamples: {
      sample: (targetId) => {
        targetSamples += 1
        return {
          targetId,
          targetResolved: false,
          distanceToTarget: 0,
          alignmentError: 0,
          speed: 0,
        }
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        inputReads += 1
        return neutralInput
      },
    },
  })
  const publications: unknown[] = []
  const unsubscribe = navigation.subscribe((snapshot) => {
    publications.push(snapshot)
  })
  const active = navigation.getSnapshot()

  navigation.dispose()
  const disposed = navigation.getSnapshot()
  navigation.dispose()
  unsubscribe()
  unsubscribe()

  assert.deepEqual(disposed, {
    version: 1,
    lifecycle: 'disposed',
    state: active.state,
    guidanceIntent: null,
  })
  assert.equal(Object.isFrozen(disposed), true)
  assert.equal(disposed.state, active.state)
  assert.equal(navigation.getGuidanceIntent(), null)
  assert.deepEqual(navigation.getSessionNavigation(), {
    selectedTargetId: 'ai-research',
    controlMode: 'autopilot',
    routeRevision: 1,
  })
  assert.deepEqual(publications, [disposed])

  const rejectedOperations = [
    () => navigation.update(),
    () => navigation.selectTarget('ai-agents'),
    () => navigation.clearTarget(),
    () => navigation.resumeAutopilot(),
    () => navigation.returnToNavigationStation(),
    () => navigation.openStarMap(),
    () => navigation.closeStarMap(),
    () => navigation.subscribe(() => undefined),
  ]
  for (const operation of rejectedOperations) {
    assert.throws(operation, /disposed/i)
  }
  assert.equal(inputReads, 0)
  assert.equal(targetSamples, 0)
})

test('dispose clears listeners and stays terminal when publication propagates an error', () => {
  const listenerError = new Error('terminal listener failure')
  const events: string[] = []
  const navigation = new NavigationSystem({
    initialIntent: exploreIntent,
    tuning,
    targetSamples: {
      sample: () => {
        throw new Error('unexpected sample')
      },
    },
    manualInput: {
      getLastAppliedInput: () => {
        throw new Error('unexpected input read')
      },
    },
  })
  navigation.subscribe(() => {
    events.push('failing')
    throw listenerError
  })
  navigation.subscribe(() => {
    events.push('peer')
  })

  let propagated: unknown
  try {
    navigation.dispose()
  } catch (error) {
    propagated = error
  }

  assert.equal(propagated, listenerError)
  assert.deepEqual(events, ['failing', 'peer'])
  assert.equal(navigation.getSnapshot().lifecycle, 'disposed')
  assert.equal(navigation.getGuidanceIntent(), null)
  assert.equal(
    (navigation as unknown as { listeners: Set<unknown> }).listeners.size,
    0
  )

  navigation.dispose()
  assert.deepEqual(events, ['failing', 'peer'])
})

test('construction snapshots caller-owned tuning before later updates', () => {
  const mutableTuning = { ...tuning }
  const navigation = new NavigationSystem({
    initialIntent: targetedIntent,
    tuning: mutableTuning,
    targetSamples: {
      sample: (targetId) => ({
        targetId,
        targetResolved: false,
        distanceToTarget: 0,
        alignmentError: 0,
        speed: 0,
      }),
    },
    manualInput: {
      getLastAppliedInput: () => ({ ...neutralInput, yaw: 0.3 }),
    },
  })
  mutableTuning.manualTakeoverThreshold = 1

  const snapshot = navigation.update()

  assert.equal(snapshot.state.controlMode, 'manual')
  assert.equal(snapshot.guidanceIntent, null)
})

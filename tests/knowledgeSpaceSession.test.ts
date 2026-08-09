import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import type { LaunchIntent } from '../src/lib/knowledge-space/launchIntent.ts'
import {
  SPACE_SESSION_STORAGE_KEY,
  buildSpaceRecovery,
  createSpaceSession,
  parseSpaceSession,
  recordSpaceNavigation,
  recordNearOrbitReturnAnchor,
  recordSafeAnchor,
  serializeSpaceSession,
  type SpaceSession,
} from '../src/lib/knowledge-space/spaceSession.ts'

const exploreIntent: LaunchIntent = {
  version: 1,
  mode: 'explore',
  autopilot: false,
  source: 'orbit-hub',
}

const targetedIntent: LaunchIntent = {
  version: 1,
  mode: 'targeted',
  targetId: 'ai-research',
  autopilot: true,
  source: 'orbit-hub',
}

test('session key and initial state are versioned semantic data', () => {
  assert.equal(SPACE_SESSION_STORAGE_KEY, 'atlas-space-session-v1')
  assert.deepEqual(createSpaceSession(exploreIntent), {
    version: 1,
    navigation: {
      selectedTargetId: null,
      controlMode: 'manual',
      routeRevision: 0,
    },
    latestSafeAnchor: {
      kind: 'entity',
      entityId: 'atlas-navigation-station',
    },
    latestReachedEntityId: 'atlas-navigation-station',
    discoveredEntityIds: ['atlas-navigation-station'],
    nearOrbitReturnAnchor: null,
  })

  const targeted = createSpaceSession(targetedIntent)
  assert.equal(targeted.navigation.selectedTargetId, 'ai-research')
  assert.equal(targeted.navigation.controlMode, 'autopilot')
  assert.equal(targeted.navigation.routeRevision, 1)
  assert.equal(Object.isFrozen(targeted), true)
  assert.equal(Object.isFrozen(targeted.navigation), true)
  assert.equal(Object.isFrozen(targeted.discoveredEntityIds), true)
})

test('session round-trip canonicalizes discovery IDs and remains deeply frozen', () => {
  const session = {
    ...createSpaceSession(targetedIntent),
    discoveredEntityIds: [
      'atlas-navigation-station',
      'ai-research',
      'ai-research',
    ],
  } as SpaceSession

  const encoded = serializeSpaceSession(session)
  const restored = parseSpaceSession(encoded)

  assert.ok(restored)
  assert.deepEqual(restored.discoveredEntityIds, [
    'atlas-navigation-station',
    'ai-research',
  ])
  assert.equal(Object.isFrozen(restored), true)
  assert.equal(Object.isFrozen(restored.navigation), true)
  assert.equal(Object.isFrozen(restored.latestSafeAnchor), true)
  assert.equal(Object.isFrozen(restored.discoveredEntityIds), true)
  assert.doesNotMatch(encoded, /velocity|impulse|timestamp|renderer|worker/i)
})

test('safe checkpoints use stable IDs and do not retain mutable anchor input', () => {
  const sourcePosition = { x: 12, y: 80, z: -795 }
  const checkpointed = recordSafeAnchor(
    createSpaceSession(targetedIntent),
    {
      kind: 'near-orbit',
      planetId: 'ai-research',
      positionMeters: sourcePosition,
    },
    'ai-research'
  )
  const snapshot = structuredClone(checkpointed)

  sourcePosition.x = 999
  assert.deepEqual(checkpointed, snapshot)
  assert.deepEqual(checkpointed.discoveredEntityIds, [
    'atlas-navigation-station',
    'ai-research',
  ])
  assert.equal(checkpointed.latestReachedEntityId, 'ai-research')
  assert.equal(Object.isFrozen(checkpointed.latestSafeAnchor), true)
  assert.equal(
    Object.isFrozen(
      checkpointed.latestSafeAnchor.kind === 'near-orbit'
        ? checkpointed.latestSafeAnchor.positionMeters
        : null
    ),
    true
  )
})

test('navigation updates persist only safe target, mode, and route revision', () => {
  const mutableNavigation = {
    selectedTargetId: 'ai-agents' as const,
    controlMode: 'autopilot' as const,
    routeRevision: 4,
  }
  const updated = recordSpaceNavigation(
    createSpaceSession(exploreIntent),
    mutableNavigation
  )
  const snapshot = structuredClone(updated)

  mutableNavigation.routeRevision = 7
  assert.deepEqual(updated, snapshot)
  assert.deepEqual(updated.navigation, {
    selectedTargetId: 'ai-agents',
    controlMode: 'autopilot',
    routeRevision: 4,
  })
  assert.equal(Object.isFrozen(updated.navigation), true)

  assert.throws(
    () =>
      recordSpaceNavigation(updated, {
        selectedTargetId: null,
        controlMode: 'autopilot',
        routeRevision: 5,
      }),
    /selected target/i
  )
  assert.throws(
    () =>
      recordSpaceNavigation(updated, {
        selectedTargetId: 'ai-agents',
        controlMode: 'manual',
        routeRevision: 3,
      }),
    /route revision/i
  )
})

test('changing target clears a stale Surface return anchor', () => {
  const surfaceSession = recordNearOrbitReturnAnchor(
    createSpaceSession(targetedIntent),
    'ai-research',
    { x: 0, y: 80, z: -795 }
  )
  const redirected = recordSpaceNavigation(surfaceSession, {
    selectedTargetId: 'ai-agents',
    controlMode: 'manual',
    routeRevision: 2,
  })

  assert.equal(redirected.nearOrbitReturnAnchor, null)
  assert.equal(redirected.navigation.selectedTargetId, 'ai-agents')
})

test('planet entry records a matching near-orbit anchor for Surface return', () => {
  const session = recordNearOrbitReturnAnchor(
    createSpaceSession(targetedIntent),
    'ai-research',
    { x: 0, y: 80, z: -795 }
  )

  assert.deepEqual(session.nearOrbitReturnAnchor, {
    kind: 'near-orbit',
    planetId: 'ai-research',
    positionMeters: { x: 0, y: 80, z: -795 },
  })
  assert.deepEqual(session.latestSafeAnchor, session.nearOrbitReturnAnchor)
  assert.equal(session.latestReachedEntityId, 'ai-research')

  assert.throws(
    () =>
      recordNearOrbitReturnAnchor(
        createSpaceSession(targetedIntent),
        'ai-agents',
        { x: 0, y: 0, z: 0 }
      ),
    /selected target/i
  )
})

test('recovery derives controlled zero velocity without persisting it', () => {
  const surfaceSession = recordNearOrbitReturnAnchor(
    createSpaceSession(targetedIntent),
    'ai-research',
    { x: 0, y: 80, z: -795 }
  )
  const fromSurface = buildSpaceRecovery(surfaceSession, 'surface-return')
  const fromRefresh = buildSpaceRecovery(
    recordSafeAnchor(createSpaceSession(exploreIntent), {
      kind: 'entity',
      entityId: 'atlas-navigation-station',
    }),
    'refresh'
  )

  assert.deepEqual(fromSurface.spawnAnchor, surfaceSession.nearOrbitReturnAnchor)
  assert.deepEqual(fromSurface.linearVelocityMetersPerSecond, { x: 0, y: 0, z: 0 })
  assert.deepEqual(fromSurface.angularVelocityRadiansPerSecond, {
    x: 0,
    y: 0,
    z: 0,
  })
  assert.equal(fromSurface.controlMode, 'autopilot')
  assert.equal(fromSurface.autopilotResumePhase, 'acquire-target')
  assert.deepEqual(fromRefresh.spawnAnchor, {
    kind: 'entity',
    entityId: 'atlas-navigation-station',
  })
  assert.equal(fromRefresh.autopilotResumePhase, null)
  assert.throws(
    () => buildSpaceRecovery(createSpaceSession(exploreIntent), 'surface-return'),
    /return anchor/i
  )

  const encoded = serializeSpaceSession(surfaceSession)
  assert.doesNotMatch(
    encoded,
    /velocity|impulse|timestamp|autopilotPhase|entryReady|courseHold/i
  )
})

test('invalid JSON, unsafe numbers, unknown IDs, and extra objects fail closed', () => {
  const valid = structuredClone(createSpaceSession(targetedIntent)) as Record<
    string,
    unknown
  >
  const invalidPayloads: unknown[] = [
    null,
    [],
    { ...valid, version: 2 },
    { ...valid, renderer: { kind: 'forbidden' } },
    { ...valid, velocity: { x: 1, y: 2, z: 3 } },
    {
      ...valid,
      navigation: {
        ...(valid.navigation as Record<string, unknown>),
        selectedTargetId: 'missing',
      },
    },
    {
      ...valid,
      navigation: {
        ...(valid.navigation as Record<string, unknown>),
        controlMode: 'autopilot',
        selectedTargetId: null,
      },
    },
    {
      ...valid,
      navigation: {
        ...(valid.navigation as Record<string, unknown>),
        routeRevision: Number.MAX_SAFE_INTEGER + 1,
      },
    },
    { ...valid, discoveredEntityIds: ['missing'] },
    {
      ...valid,
      latestSafeAnchor: {
        kind: 'near-orbit',
        planetId: 'ai-research',
        positionMeters: { x: Number.NaN, y: 0, z: 0 },
      },
    },
  ]

  assert.equal(parseSpaceSession('{'), undefined)
  for (const payload of invalidPayloads) {
    assert.equal(parseSpaceSession(JSON.stringify(payload)), undefined)
  }
})

test('serializer rejects mutable runtime baggage instead of silently dropping it', () => {
  const invalid = {
    ...createSpaceSession(targetedIntent),
    runtime: { canvas: {} },
  }

  assert.throws(
    () => serializeSpaceSession(invalid as unknown as SpaceSession),
    /space session/i
  )
})

test('exact-field validation rejects own __proto__ baggage at every object boundary', () => {
  const topLevel = structuredClone(createSpaceSession(targetedIntent)) as Record<
    string,
    unknown
  >
  Object.defineProperty(topLevel, '__proto__', {
    enumerable: true,
    value: { runtime: { canvas: 'must-not-cross-route' } },
  })
  assert.throws(
    () => serializeSpaceSession(topLevel as unknown as SpaceSession),
    /space session/i
  )
  assert.equal(parseSpaceSession(JSON.stringify(topLevel)), undefined)

  const nested = structuredClone(createSpaceSession(targetedIntent)) as Record<
    string,
    unknown
  >
  Object.defineProperty(nested.navigation as object, '__proto__', {
    enumerable: true,
    value: { renderer: 'must-not-cross-route' },
  })
  assert.throws(
    () => serializeSpaceSession(nested as unknown as SpaceSession),
    /navigation/i
  )
  assert.equal(parseSpaceSession(JSON.stringify(nested)), undefined)
})

test('serializer rejects accessors without invoking them', () => {
  const base = structuredClone(createSpaceSession(targetedIntent))
  let navigationReads = 0
  const navigation = {
    controlMode: 'autopilot',
    routeRevision: 1,
  } as Record<string, unknown>
  Object.defineProperty(navigation, 'selectedTargetId', {
    enumerable: true,
    get() {
      navigationReads += 1
      return navigationReads === 1 ? null : 'missing'
    },
  })

  assert.throws(
    () => serializeSpaceSession({ ...base, navigation } as never),
    /data propert/i
  )
  assert.equal(navigationReads, 0)

  let positionReads = 0
  const position = { y: 80, z: -795 } as Record<string, unknown>
  Object.defineProperty(position, 'x', {
    enumerable: true,
    get() {
      positionReads += 1
      return 0
    },
  })
  assert.throws(
    () =>
      recordSafeAnchor(base, {
        kind: 'near-orbit',
        planetId: 'ai-research',
        positionMeters: position as never,
      }),
    /data propert/i
  )
  assert.equal(positionReads, 0)

  let discoveryReads = 0
  const discovered = ['atlas-navigation-station']
  Object.defineProperty(discovered, '0', {
    enumerable: true,
    get() {
      discoveryReads += 1
      return 'atlas-navigation-station'
    },
  })
  assert.throws(
    () =>
      serializeSpaceSession({
        ...base,
        discoveredEntityIds: discovered,
      } as never),
    /data propert/i
  )
  assert.equal(discoveryReads, 0)
})

test('parse boundary rejects non-string input without coercion', () => {
  let coerced = 0
  const hostile = {
    toString() {
      coerced += 1
      return serializeSpaceSession(createSpaceSession(exploreIntent))
    },
  }

  assert.equal(parseSpaceSession(hostile as never), undefined)
  assert.equal(coerced, 0)
})

test('autopilot activation and retarget require a fresh route revision', () => {
  const targeted = createSpaceSession(targetedIntent)
  assert.throws(
    () =>
      recordSpaceNavigation(targeted, {
        selectedTargetId: 'ai-agents',
        controlMode: 'autopilot',
        routeRevision: targeted.navigation.routeRevision,
      }),
    /route revision/i
  )

  const exploring = createSpaceSession(exploreIntent)
  assert.throws(
    () =>
      recordSpaceNavigation(exploring, {
        selectedTargetId: 'ai-agents',
        controlMode: 'autopilot',
        routeRevision: exploring.navigation.routeRevision,
      }),
    /route revision/i
  )

  const resumed = recordSpaceNavigation(exploring, {
    selectedTargetId: 'ai-agents',
    controlMode: 'autopilot',
    routeRevision: exploring.navigation.routeRevision + 1,
  })
  assert.equal(resumed.navigation.routeRevision, 1)
})

test('explicit reached entity must match its safe checkpoint anchor', () => {
  assert.throws(
    () =>
      recordSafeAnchor(
        createSpaceSession(targetedIntent),
        {
          kind: 'near-orbit',
          planetId: 'ai-agents',
          positionMeters: { x: 0, y: 0, z: 0 },
        },
        'ai-research'
      ),
    /checkpoint anchor/i
  )
})

test('session source remains independent of DOM, storage, renderers, and physics', async () => {
  const source = await readFile(
    new URL('../src/lib/knowledge-space/spaceSession.ts', import.meta.url),
    'utf8'
  )

  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:window|document|sessionStorage|localStorage|HTMLElement|canvas|renderer|worker|rigidBody)\b/i
  )
})

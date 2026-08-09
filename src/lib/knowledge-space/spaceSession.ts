import {
  NAVIGATION_STATION_ID,
  SPACE_ENTITY_IDS,
  isSpacePlanetId,
  type SpaceEntityId,
  type SpacePlanetId,
} from './entityDefinitions.ts'
import { createAutopilotState } from './autopilotState.ts'
import type { LaunchIntent } from './launchIntent.ts'

export const SPACE_SESSION_VERSION = 1 as const
export const SPACE_SESSION_STORAGE_KEY = 'atlas-space-session-v1' as const

export type SpacePositionMeters = Readonly<{
  x: number
  y: number
  z: number
}>

export type SpaceEntityAnchor = Readonly<{
  kind: 'entity'
  entityId: SpaceEntityId
}>

export type NearOrbitAnchor = Readonly<{
  kind: 'near-orbit'
  planetId: SpacePlanetId
  positionMeters: SpacePositionMeters
}>

export type SpaceSafeAnchor = SpaceEntityAnchor | NearOrbitAnchor

export type SpaceSessionNavigation = Readonly<{
  selectedTargetId: SpaceEntityId | null
  controlMode: 'manual' | 'autopilot'
  routeRevision: number
}>

export type SpaceSession = Readonly<{
  version: typeof SPACE_SESSION_VERSION
  navigation: SpaceSessionNavigation
  latestSafeAnchor: SpaceSafeAnchor
  latestReachedEntityId: SpaceEntityId | null
  discoveredEntityIds: readonly SpaceEntityId[]
  nearOrbitReturnAnchor: NearOrbitAnchor | null
}>

export type SpaceRecoverySource = 'refresh' | 'surface-return'

export type SpaceRecovery = Readonly<{
  version: typeof SPACE_SESSION_VERSION
  source: SpaceRecoverySource
  spawnAnchor: SpaceSafeAnchor
  selectedTargetId: SpaceEntityId | null
  controlMode: 'manual' | 'autopilot'
  routeRevision: number
  autopilotResumePhase: 'acquire-target' | null
  linearVelocityMetersPerSecond: SpacePositionMeters
  angularVelocityRadiansPerSecond: SpacePositionMeters
}>

const entityIds = new Set<string>(SPACE_ENTITY_IDS)
const SESSION_KEYS = [
  'version',
  'navigation',
  'latestSafeAnchor',
  'latestReachedEntityId',
  'discoveredEntityIds',
  'nearOrbitReturnAnchor',
] as const
const NAVIGATION_KEYS = [
  'selectedTargetId',
  'controlMode',
  'routeRevision',
] as const
const POSITION_KEYS = ['x', 'y', 'z'] as const
const ZERO_VECTOR = Object.freeze({ x: 0, y: 0, z: 0 })

function assertPlainRecord(
  label: string,
  value: unknown
): asserts value is Record<string, unknown> {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new TypeError(`${label} must be a plain object.`)
  }
}

function snapshotDataRecord(
  label: string,
  value: unknown
): Record<string, unknown> {
  assertPlainRecord(label, value)
  const descriptors = Object.getOwnPropertyDescriptors(value) as unknown as Record<
    PropertyKey,
    PropertyDescriptor
  >
  const actualKeys = Reflect.ownKeys(descriptors)
  if (
    actualKeys.some((key) => typeof key !== 'string')
  ) {
    throw new TypeError(`${label} contains unsupported fields.`)
  }

  const snapshot = Object.create(null) as Record<string, unknown>
  for (const key of actualKeys as string[]) {
    const descriptor = descriptors[key]
    if (
      descriptor === undefined ||
      !Object.hasOwn(descriptor, 'value') ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(
        `${label} fields must be enumerable own data properties.`
      )
    }
    snapshot[key] = descriptor.value
  }
  return snapshot
}

function assertExactSnapshotKeys(
  label: string,
  snapshot: Record<string, unknown>,
  expectedKeys: readonly string[]
): void {
  const actualKeys = Object.keys(snapshot)
  if (
    actualKeys.length !== expectedKeys.length ||
    expectedKeys.some((key) => !Object.hasOwn(snapshot, key))
  ) {
    throw new TypeError(`${label} contains unsupported fields.`)
  }
}

function snapshotExactDataRecord(
  label: string,
  value: unknown,
  expectedKeys: readonly string[]
): Record<string, unknown> {
  const snapshot = snapshotDataRecord(label, value)
  assertExactSnapshotKeys(label, snapshot, expectedKeys)
  return snapshot
}

function assertKnownEntity(
  label: string,
  value: unknown
): asserts value is SpaceEntityId {
  if (typeof value !== 'string' || !entityIds.has(value)) {
    throw new RangeError(`${label} is not a known Space entity ID.`)
  }
}

function canonicalPosition(value: unknown): SpacePositionMeters {
  const position = snapshotExactDataRecord(
    'Space session position',
    value,
    POSITION_KEYS
  )

  for (const axis of POSITION_KEYS) {
    if (
      typeof position[axis] !== 'number' ||
      !Number.isFinite(position[axis])
    ) {
      throw new RangeError(`Space session position ${axis} must be finite.`)
    }
  }

  return Object.freeze({
    x: position.x as number,
    y: position.y as number,
    z: position.z as number,
  })
}

function canonicalAnchor(value: unknown): SpaceSafeAnchor {
  const anchor = snapshotDataRecord('Space session anchor', value)

  if (anchor.kind === 'entity') {
    assertExactSnapshotKeys('Space session entity anchor', anchor, [
      'kind',
      'entityId',
    ])
    assertKnownEntity('Space session anchor entityId', anchor.entityId)
    return Object.freeze({ kind: 'entity', entityId: anchor.entityId })
  }

  if (anchor.kind === 'near-orbit') {
    assertExactSnapshotKeys('Space session near-orbit anchor', anchor, [
      'kind',
      'planetId',
      'positionMeters',
    ])
    if (
      typeof anchor.planetId !== 'string' ||
      !isSpacePlanetId(anchor.planetId)
    ) {
      throw new RangeError('Space session near-orbit anchor requires a known planet ID.')
    }
    return Object.freeze({
      kind: 'near-orbit',
      planetId: anchor.planetId,
      positionMeters: canonicalPosition(anchor.positionMeters),
    })
  }

  throw new RangeError('Space session anchor kind is invalid.')
}

function canonicalNavigation(value: unknown): SpaceSessionNavigation {
  const navigation = snapshotExactDataRecord(
    'Space session navigation',
    value,
    NAVIGATION_KEYS
  )

  if (navigation.selectedTargetId !== null) {
    assertKnownEntity(
      'Space session navigation selectedTargetId',
      navigation.selectedTargetId
    )
  }
  if (
    navigation.controlMode !== 'manual' &&
    navigation.controlMode !== 'autopilot'
  ) {
    throw new RangeError('Space session navigation controlMode is invalid.')
  }
  if (
    !Number.isSafeInteger(navigation.routeRevision) ||
    (navigation.routeRevision as number) < 0
  ) {
    throw new RangeError(
      'Space session navigation routeRevision must be a non-negative safe integer.'
    )
  }
  if (
    navigation.controlMode === 'autopilot' &&
    navigation.selectedTargetId === null
  ) {
    throw new RangeError('Space session autopilot requires a selected target.')
  }

  return Object.freeze({
    selectedTargetId: navigation.selectedTargetId as SpaceEntityId | null,
    controlMode: navigation.controlMode,
    routeRevision: navigation.routeRevision as number,
  })
}

function canonicalDiscovery(value: unknown): readonly SpaceEntityId[] {
  if (!Array.isArray(value)) {
    throw new RangeError(
      'Space session discoveredEntityIds must be a bounded non-empty array.'
    )
  }

  const descriptors = Object.getOwnPropertyDescriptors(value) as unknown as Record<
    PropertyKey,
    PropertyDescriptor
  >
  const ownKeys = Reflect.ownKeys(descriptors)
  const lengthDescriptor = descriptors.length
  if (
    ownKeys.some((key) => typeof key !== 'string') ||
    lengthDescriptor === undefined ||
    !Object.hasOwn(lengthDescriptor, 'value') ||
    !Number.isSafeInteger(lengthDescriptor.value) ||
    (lengthDescriptor.value as number) <= 0 ||
    (lengthDescriptor.value as number) > 64
  ) {
    throw new RangeError(
      'Space session discoveredEntityIds must be a bounded non-empty array.'
    )
  }

  const length = lengthDescriptor.value as number
  const expectedKeys = [
    ...Array.from({ length }, (_, index) => String(index)),
    'length',
  ]
  if (
    ownKeys.length !== expectedKeys.length ||
    expectedKeys.some((key) => !Object.hasOwn(descriptors, key))
  ) {
    throw new TypeError(
      'Space session discoveredEntityIds contains unsupported fields.'
    )
  }

  const unique: SpaceEntityId[] = []
  const seen = new Set<SpaceEntityId>()
  for (let index = 0; index < length; index += 1) {
    const descriptor = descriptors[String(index)]
    if (
      descriptor === undefined ||
      !Object.hasOwn(descriptor, 'value') ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(
        'Space session discoveredEntityIds entries must be enumerable own data properties.'
      )
    }
    const id = descriptor.value
    assertKnownEntity('Space session discovered entity ID', id)
    if (!seen.has(id)) {
      seen.add(id)
      unique.push(id)
    }
  }
  return Object.freeze(unique)
}

function anchorEntityId(anchor: SpaceSafeAnchor): SpaceEntityId {
  return anchor.kind === 'entity' ? anchor.entityId : anchor.planetId
}

function canonicalSession(value: unknown): SpaceSession {
  const session = snapshotExactDataRecord(
    'Space session',
    value,
    SESSION_KEYS
  )
  if (session.version !== SPACE_SESSION_VERSION) {
    throw new RangeError(`Space session version "${String(session.version)}" is unsupported.`)
  }

  const navigation = canonicalNavigation(session.navigation)
  const latestSafeAnchor = canonicalAnchor(session.latestSafeAnchor)
  const discoveredEntityIds = canonicalDiscovery(session.discoveredEntityIds)

  let latestReachedEntityId: SpaceEntityId | null = null
  if (session.latestReachedEntityId !== null) {
    assertKnownEntity(
      'Space session latestReachedEntityId',
      session.latestReachedEntityId
    )
    latestReachedEntityId = session.latestReachedEntityId
  }

  let nearOrbitReturnAnchor: NearOrbitAnchor | null = null
  if (session.nearOrbitReturnAnchor !== null) {
    const anchor = canonicalAnchor(session.nearOrbitReturnAnchor)
    if (anchor.kind !== 'near-orbit') {
      throw new RangeError('Space session return anchor must be near orbit.')
    }
    if (navigation.selectedTargetId !== anchor.planetId) {
      throw new RangeError(
        'Space session return anchor must match the selected target.'
      )
    }
    nearOrbitReturnAnchor = anchor
  }

  const discovered = new Set(discoveredEntityIds)
  if (!discovered.has(anchorEntityId(latestSafeAnchor))) {
    throw new RangeError('Space session safe anchor must be discovered.')
  }
  if (
    latestReachedEntityId !== null &&
    !discovered.has(latestReachedEntityId)
  ) {
    throw new RangeError('Space session latest reached entity must be discovered.')
  }
  if (
    nearOrbitReturnAnchor !== null &&
    !discovered.has(nearOrbitReturnAnchor.planetId)
  ) {
    throw new RangeError('Space session return anchor planet must be discovered.')
  }

  return Object.freeze({
    version: SPACE_SESSION_VERSION,
    navigation,
    latestSafeAnchor,
    latestReachedEntityId,
    discoveredEntityIds,
    nearOrbitReturnAnchor,
  })
}

function appendDiscovered(
  session: SpaceSession,
  ...ids: Array<SpaceEntityId | null>
): readonly SpaceEntityId[] {
  return [...session.discoveredEntityIds, ...ids.filter((id) => id !== null)]
}

export function createSpaceSession(intent: LaunchIntent): SpaceSession {
  const navigation = createAutopilotState(intent)
  return canonicalSession({
    version: SPACE_SESSION_VERSION,
    navigation: {
      selectedTargetId: navigation.selectedTargetId,
      controlMode: navigation.controlMode,
      routeRevision: navigation.routeRevision,
    },
    latestSafeAnchor: {
      kind: 'entity',
      entityId: NAVIGATION_STATION_ID,
    },
    latestReachedEntityId: NAVIGATION_STATION_ID,
    discoveredEntityIds: [NAVIGATION_STATION_ID],
    nearOrbitReturnAnchor: null,
  })
}

export function serializeSpaceSession(session: SpaceSession): string {
  return JSON.stringify(canonicalSession(session))
}

export function parseSpaceSession(encoded: string): SpaceSession | undefined {
  if (typeof encoded !== 'string') return undefined
  try {
    return canonicalSession(JSON.parse(encoded) as unknown)
  } catch {
    return undefined
  }
}

export function recordSpaceNavigation(
  session: SpaceSession,
  navigation: SpaceSessionNavigation
): SpaceSession {
  const current = canonicalSession(session)
  const nextNavigation = canonicalNavigation(navigation)
  if (nextNavigation.routeRevision < current.navigation.routeRevision) {
    throw new RangeError('Space session route revision cannot move backwards.')
  }
  const startsOrRetargetsAutopilot =
    nextNavigation.controlMode === 'autopilot' &&
    (current.navigation.controlMode !== 'autopilot' ||
      current.navigation.selectedTargetId !== nextNavigation.selectedTargetId)
  if (
    startsOrRetargetsAutopilot &&
    nextNavigation.routeRevision <= current.navigation.routeRevision
  ) {
    throw new RangeError(
      'Space session autopilot activation or retarget requires a fresh route revision.'
    )
  }
  const keepReturnAnchor =
    current.nearOrbitReturnAnchor !== null &&
    current.nearOrbitReturnAnchor.planetId === nextNavigation.selectedTargetId

  return canonicalSession({
    ...current,
    navigation: nextNavigation,
    nearOrbitReturnAnchor: keepReturnAnchor
      ? current.nearOrbitReturnAnchor
      : null,
  })
}

export function recordSafeAnchor(
  session: SpaceSession,
  anchor: SpaceSafeAnchor,
  reachedEntityId?: SpaceEntityId
): SpaceSession {
  const current = canonicalSession(session)
  const safeAnchor = canonicalAnchor(anchor)
  if (reachedEntityId !== undefined) {
    assertKnownEntity('Space session reached entity ID', reachedEntityId)
    if (reachedEntityId !== anchorEntityId(safeAnchor)) {
      throw new RangeError(
        'Space session reached entity must match its checkpoint anchor.'
      )
    }
  }
  const reached = reachedEntityId ?? current.latestReachedEntityId

  return canonicalSession({
    ...current,
    latestSafeAnchor: safeAnchor,
    latestReachedEntityId: reached,
    discoveredEntityIds: appendDiscovered(
      current,
      anchorEntityId(safeAnchor),
      reached
    ),
  })
}

export function recordNearOrbitReturnAnchor(
  session: SpaceSession,
  planetId: SpacePlanetId,
  positionMeters: SpacePositionMeters
): SpaceSession {
  const current = canonicalSession(session)
  if (!isSpacePlanetId(planetId)) {
    throw new RangeError('Space session return anchor requires a known planet ID.')
  }
  if (current.navigation.selectedTargetId !== planetId) {
    throw new RangeError(
      'Space session return anchor must match the selected target.'
    )
  }

  const returnAnchor = canonicalAnchor({
    kind: 'near-orbit',
    planetId,
    positionMeters,
  }) as NearOrbitAnchor
  const checkpointed = recordSafeAnchor(current, returnAnchor, planetId)

  return canonicalSession({
    ...checkpointed,
    nearOrbitReturnAnchor: returnAnchor,
  })
}

export function buildSpaceRecovery(
  session: SpaceSession,
  source: SpaceRecoverySource
): SpaceRecovery {
  const current = canonicalSession(session)
  if (source !== 'refresh' && source !== 'surface-return') {
    throw new RangeError('Space recovery source is invalid.')
  }
  if (source === 'surface-return' && current.nearOrbitReturnAnchor === null) {
    throw new Error('Space recovery is missing a near-orbit return anchor.')
  }

  return Object.freeze({
    version: SPACE_SESSION_VERSION,
    source,
    spawnAnchor:
      source === 'surface-return'
        ? (current.nearOrbitReturnAnchor as NearOrbitAnchor)
        : current.latestSafeAnchor,
    selectedTargetId: current.navigation.selectedTargetId,
    controlMode: current.navigation.controlMode,
    routeRevision: current.navigation.routeRevision,
    autopilotResumePhase:
      current.navigation.controlMode === 'autopilot'
        ? 'acquire-target'
        : null,
    linearVelocityMetersPerSecond: ZERO_VECTOR,
    angularVelocityRadiansPerSecond: ZERO_VECTOR,
  })
}

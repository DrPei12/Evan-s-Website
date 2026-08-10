import {
  SPACE_ENTITY_IDS,
  isSpacePlanetId,
  type SpaceEntityId,
  type SpacePlanetId,
} from '../../../lib/knowledge-space/entityDefinitions.ts'
import type { LaunchIntent } from '../../../lib/knowledge-space/launchIntent.ts'
import type { AutopilotPhase } from '../../../lib/knowledge-space/autopilotState.ts'
import type { RuntimeCompatibilityReport } from '../../../lib/knowledge-space/runtime/compatibility.ts'
import type { RuntimeLifecycleAdapter } from '../../../lib/knowledge-space/runtime/RuntimeLifecycleCoordinator.ts'

export const SPACE_RUNTIME_SNAPSHOT_VERSION = 1 as const

export const SPACE_RUNTIME_UNCONFIGURED_MESSAGE =
  'The Space runtime is not connected in this build.'

export type SpaceRuntimePublishedStatus =
  | 'loading'
  | 'ready'
  | 'incompatible'
  | 'failed'

export type SpaceHostStatus =
  | 'idle'
  | SpaceRuntimePublishedStatus
  | 'returning'
  | 'disposed'

export type SpaceControlMode = 'manual' | 'autopilot' | 'course-hold'
export type SpaceRuntimeAdapterKind = 'runtime' | 'test'
export type SpaceHostAdapterKind = SpaceRuntimeAdapterKind | 'unconfigured'
export type SpaceHostRecovery =
  | 'none'
  | 'retry-and-return'
  | 'reload-required'

export type SpaceRuntimePublishedSnapshot = Readonly<{
  version: typeof SPACE_RUNTIME_SNAPSHOT_VERSION
  status: SpaceRuntimePublishedStatus
  speedMetersPerSecond: number
  controlMode: SpaceControlMode
  autopilotPhase: AutopilotPhase | null
  selectedTargetId: SpaceEntityId | null
  entryReady: boolean
  message: string | null
}>

export type SpaceHostSnapshot = Readonly<{
  version: typeof SPACE_RUNTIME_SNAPSHOT_VERSION
  status: SpaceHostStatus
  speedMetersPerSecond: number
  controlMode: SpaceControlMode
  autopilotPhase: AutopilotPhase | null
  launchTargetId: SpacePlanetId | null
  selectedTargetId: SpaceEntityId | null
  entryReady: boolean
  message: string | null
  adapterKind: SpaceHostAdapterKind
  recovery: SpaceHostRecovery
}>

export type SpaceRuntimeMount = Readonly<{
  attach: (node: HTMLElement) => void
  clear: () => void
}>

export function createSpaceRuntimeMount(host: HTMLElement): SpaceRuntimeMount {
  let ownedNode: HTMLElement | null = null

  return Object.freeze({
    attach(node: HTMLElement) {
      if (ownedNode === node) return
      if (ownedNode !== null) {
        throw new Error('Space runtime mount already owns an attached node.')
      }
      host.replaceChildren(node)
      ownedNode = node
    },
    clear() {
      host.replaceChildren()
      ownedNode = null
    },
  })
}

export type SpaceRuntimeFactoryContext = Readonly<{
  initialIntent: LaunchIntent
  reducedMotion: boolean
  compatibility: RuntimeCompatibilityReport
  mount: SpaceRuntimeMount
}>

export type SpaceRuntimePreflight = () => RuntimeCompatibilityReport

export type SpaceRuntimePublicationListener = (snapshot: unknown) => void

export type SpaceRuntimePort = RuntimeLifecycleAdapter &
  Readonly<{
    adapterKind: SpaceRuntimeAdapterKind
    getSnapshot: () => unknown
    subscribe: (listener: SpaceRuntimePublicationListener) => () => void
  }>

export type SpaceRuntimeFactory = (
  context: SpaceRuntimeFactoryContext
) => SpaceRuntimePort

const SNAPSHOT_KEYS = [
  'version',
  'status',
  'speedMetersPerSecond',
  'controlMode',
  'autopilotPhase',
  'selectedTargetId',
  'entryReady',
  'message',
] as const

const statuses = new Set<string>([
  'loading',
  'ready',
  'incompatible',
  'failed',
])
const controlModes = new Set<string>(['manual', 'autopilot', 'course-hold'])
const autopilotPhases = new Set<string>([
  'acquire-target',
  'align',
  'accelerate',
  'cruise',
  'approach-braking',
  'near-orbit-hold',
])
const entityIds = new Set<string>(SPACE_ENTITY_IDS)

function assertPlainExactSnapshot(
  value: unknown
): asserts value is Record<(typeof SNAPSHOT_KEYS)[number], unknown> {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new TypeError('Space runtime snapshot must be a plain object.')
  }

  const keys = Reflect.ownKeys(value)
  if (
    keys.some((key) => typeof key !== 'string') ||
    keys.length !== SNAPSHOT_KEYS.length ||
    SNAPSHOT_KEYS.some((key) => !Object.hasOwn(value, key))
  ) {
    throw new TypeError('Space runtime snapshot contains unsupported fields.')
  }
}

export function parseSpaceRuntimePublishedSnapshot(
  value: unknown
): SpaceRuntimePublishedSnapshot {
  assertPlainExactSnapshot(value)

  if (value.version !== SPACE_RUNTIME_SNAPSHOT_VERSION) {
    throw new RangeError('Space runtime snapshot version is unsupported.')
  }
  if (typeof value.status !== 'string' || !statuses.has(value.status)) {
    throw new RangeError('Space runtime snapshot status is invalid.')
  }
  if (
    typeof value.speedMetersPerSecond !== 'number' ||
    !Number.isFinite(value.speedMetersPerSecond)
  ) {
    throw new RangeError('Space runtime snapshot speed must be finite.')
  }
  if (value.speedMetersPerSecond < 0) {
    throw new RangeError('Space runtime snapshot speed must be non-negative.')
  }
  if (
    typeof value.controlMode !== 'string' ||
    !controlModes.has(value.controlMode)
  ) {
    throw new RangeError('Space runtime snapshot control mode is invalid.')
  }
  if (
    value.autopilotPhase !== null &&
    (typeof value.autopilotPhase !== 'string' ||
      !autopilotPhases.has(value.autopilotPhase))
  ) {
    throw new RangeError('Space runtime snapshot autopilot phase is invalid.')
  }
  if (
    value.selectedTargetId !== null &&
    (typeof value.selectedTargetId !== 'string' ||
      !entityIds.has(value.selectedTargetId))
  ) {
    throw new RangeError('Space runtime snapshot target is invalid.')
  }
  if (typeof value.entryReady !== 'boolean') {
    throw new TypeError('Space runtime snapshot entry readiness must be boolean.')
  }
  if (
    value.message !== null &&
    (typeof value.message !== 'string' || value.message.trim().length === 0)
  ) {
    throw new TypeError('Space runtime snapshot message must be null or non-empty.')
  }
  if (
    (value.status === 'failed' || value.status === 'incompatible') &&
    value.message === null
  ) {
    throw new RangeError(
      'Failed or incompatible runtime snapshots require a message.'
    )
  }
  if (
    value.controlMode === 'autopilot' &&
    (value.selectedTargetId === null || value.autopilotPhase === null)
  ) {
    throw new RangeError(
      'Autopilot runtime snapshots require a target and autopilot phase.'
    )
  }
  if (
    value.controlMode !== 'autopilot' &&
    value.autopilotPhase !== null
  ) {
    throw new RangeError(
      'Manual and course-hold runtime snapshots cannot expose an autopilot phase.'
    )
  }
  if (
    value.entryReady &&
    (value.status !== 'ready' ||
      typeof value.selectedTargetId !== 'string' ||
      !isSpacePlanetId(value.selectedTargetId) ||
      (value.controlMode === 'autopilot' &&
        value.autopilotPhase !== 'near-orbit-hold'))
  ) {
    throw new RangeError('Space runtime snapshot entry readiness is incoherent.')
  }

  return Object.freeze({
    version: SPACE_RUNTIME_SNAPSHOT_VERSION,
    status: value.status as SpaceRuntimePublishedStatus,
    speedMetersPerSecond: value.speedMetersPerSecond,
    controlMode: value.controlMode as SpaceControlMode,
    autopilotPhase: value.autopilotPhase as AutopilotPhase | null,
    selectedTargetId: value.selectedTargetId as SpaceEntityId | null,
    entryReady: value.entryReady,
    message: value.message as string | null,
  })
}

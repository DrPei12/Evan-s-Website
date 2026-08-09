import {
  NAVIGATION_STATION_ID,
  SPACE_ENTITY_IDS,
  isSpacePlanetId,
  type SpaceEntityId,
} from './entityDefinitions.ts'
import {
  LAUNCH_INTENT_VERSION,
  type LaunchIntent,
} from './launchIntent.ts'

export const AUTOPILOT_STATE_VERSION = 1 as const

export type AutopilotPhase =
  | 'acquire-target'
  | 'align'
  | 'accelerate'
  | 'cruise'
  | 'approach-braking'
  | 'near-orbit-hold'

export type AutopilotControlMode = 'manual' | 'autopilot' | 'course-hold'

export type AutopilotTuning = Readonly<{
  alignmentErrorThreshold: number
  cruiseDistance: number
  approachBrakingDistance: number
  nearOrbitDistance: number
  cruiseSpeed: number
  nearOrbitMaxSpeed: number
  manualTakeoverThreshold: number
}>

export type AutopilotTargetSample = Readonly<{
  targetId: SpaceEntityId
  targetResolved: boolean
  distanceToTarget: number
  alignmentError: number
  speed: number
}>

export type AutopilotState = Readonly<{
  version: typeof AUTOPILOT_STATE_VERSION
  controlMode: AutopilotControlMode
  selectedTargetId: SpaceEntityId | null
  autopilotPhase: AutopilotPhase | null
  routeRevision: number
  entryReady: boolean
  courseHoldResumeMode: 'manual' | 'autopilot' | null
}>

function freezeState(state: AutopilotState): AutopilotState {
  return Object.freeze({
    version: state.version,
    controlMode: state.controlMode,
    selectedTargetId: state.selectedTargetId,
    autopilotPhase: state.autopilotPhase,
    routeRevision: state.routeRevision,
    entryReady: state.entryReady,
    courseHoldResumeMode: state.courseHoldResumeMode,
  })
}

function canonicalState(state: AutopilotState): AutopilotState {
  return Object.isFrozen(state) ? state : freezeState(state)
}

const entityIds = new Set<string>(SPACE_ENTITY_IDS)
const controlModes = new Set<string>(['manual', 'autopilot', 'course-hold'])
const autopilotPhases = new Set<string>([
  'acquire-target',
  'align',
  'accelerate',
  'cruise',
  'approach-braking',
  'near-orbit-hold',
])
const resumeModes = new Set<string>(['manual', 'autopilot'])
const AUTOPILOT_STATE_KEYS = [
  'version',
  'controlMode',
  'selectedTargetId',
  'autopilotPhase',
  'routeRevision',
  'entryReady',
  'courseHoldResumeMode',
] as const

const NON_NEGATIVE_TUNING_FIELDS = [
  'alignmentErrorThreshold',
  'cruiseDistance',
  'approachBrakingDistance',
  'nearOrbitDistance',
  'cruiseSpeed',
  'nearOrbitMaxSpeed',
] as const

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be finite.`)
  }
}

function assertNonNegative(label: string, value: number): void {
  assertFinite(label, value)
  if (value < 0) throw new RangeError(`${label} must be non-negative.`)
}

function assertKnownTarget(targetId: string): asserts targetId is SpaceEntityId {
  if (!entityIds.has(targetId)) {
    throw new RangeError(`Unknown autopilot target "${targetId}".`)
  }
}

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

function assertExactKeys(
  label: string,
  value: Record<string, unknown>,
  expectedKeys: readonly string[]
): void {
  const actualKeys = Reflect.ownKeys(value)
  if (
    actualKeys.some((key) => typeof key !== 'string') ||
    actualKeys.length !== expectedKeys.length ||
    expectedKeys.some((key) => !Object.hasOwn(value, key))
  ) {
    throw new TypeError(`${label} contains unsupported fields.`)
  }
}

function assertValidLaunchIntent(intent: unknown): asserts intent is LaunchIntent {
  assertPlainRecord('Launch intent', intent)

  if (
    intent.version !== LAUNCH_INTENT_VERSION ||
    intent.source !== 'orbit-hub'
  ) {
    throw new RangeError('Launch intent metadata is invalid.')
  }

  if (intent.mode === 'targeted') {
    assertExactKeys('Launch intent', intent, [
      'version',
      'mode',
      'targetId',
      'autopilot',
      'source',
    ])
    if (intent.autopilot !== true) {
      throw new RangeError('Launch intent targeted mode requires autopilot.')
    }
    if (typeof intent.targetId !== 'string' || !isSpacePlanetId(intent.targetId)) {
      throw new RangeError(`Launch intent has unknown target "${String(intent.targetId)}".`)
    }
    return
  }

  if (intent.mode === 'explore') {
    assertExactKeys('Launch intent', intent, [
      'version',
      'mode',
      'autopilot',
      'source',
    ])
    if (intent.autopilot !== false) {
      throw new RangeError('Launch intent explore mode cannot enable autopilot.')
    }
    return
  }

  throw new RangeError(`Launch intent mode "${String(intent.mode)}" is invalid.`)
}

function assertValidTuning(tuning: AutopilotTuning): void {
  for (const field of NON_NEGATIVE_TUNING_FIELDS) {
    assertNonNegative(`tuning.${field}`, tuning[field])
  }
  assertFinite(
    'tuning.manualTakeoverThreshold',
    tuning.manualTakeoverThreshold
  )
  if (
    tuning.manualTakeoverThreshold < 0 ||
    tuning.manualTakeoverThreshold > 1
  ) {
    throw new RangeError(
      'tuning.manualTakeoverThreshold must be between 0 and 1.'
    )
  }
  if (tuning.nearOrbitDistance >= tuning.approachBrakingDistance) {
    throw new RangeError(
      'tuning.nearOrbitDistance must be less than tuning.approachBrakingDistance.'
    )
  }
  if (tuning.approachBrakingDistance >= tuning.cruiseDistance) {
    throw new RangeError(
      'tuning.approachBrakingDistance must be less than tuning.cruiseDistance.'
    )
  }
  if (tuning.nearOrbitMaxSpeed > tuning.cruiseSpeed) {
    throw new RangeError(
      'tuning.nearOrbitMaxSpeed must not exceed tuning.cruiseSpeed.'
    )
  }
}

function assertValidSample(sample: AutopilotTargetSample): void {
  assertKnownTarget(sample.targetId)
  if (typeof sample.targetResolved !== 'boolean') {
    throw new TypeError('sample.targetResolved must be boolean.')
  }
  assertNonNegative('sample.distanceToTarget', sample.distanceToTarget)
  assertNonNegative('sample.alignmentError', sample.alignmentError)
  assertNonNegative('sample.speed', sample.speed)
}

function assertValidState(state: AutopilotState): void {
  assertPlainRecord('Autopilot state', state)
  assertExactKeys('Autopilot state', state, AUTOPILOT_STATE_KEYS)
  if (state.version !== AUTOPILOT_STATE_VERSION) {
    throw new RangeError(`Autopilot state version "${state.version}" is unsupported.`)
  }
  if (!controlModes.has(state.controlMode)) {
    throw new RangeError(`Autopilot state control mode "${state.controlMode}" is invalid.`)
  }
  if (
    state.selectedTargetId !== null &&
    (typeof state.selectedTargetId !== 'string' ||
      !entityIds.has(state.selectedTargetId))
  ) {
    throw new RangeError('Autopilot state contains an unknown target.')
  }
  if (
    state.autopilotPhase !== null &&
    (typeof state.autopilotPhase !== 'string' ||
      !autopilotPhases.has(state.autopilotPhase))
  ) {
    throw new RangeError('Autopilot state phase is invalid.')
  }
  if (!Number.isSafeInteger(state.routeRevision) || state.routeRevision < 0) {
    throw new RangeError('Autopilot state route revision must be a non-negative safe integer.')
  }
  if (typeof state.entryReady !== 'boolean') {
    throw new TypeError('Autopilot state entry readiness must be boolean.')
  }
  if (
    state.courseHoldResumeMode !== null &&
    (typeof state.courseHoldResumeMode !== 'string' ||
      !resumeModes.has(state.courseHoldResumeMode))
  ) {
    throw new RangeError('Autopilot state course-hold resume mode is invalid.')
  }

  if (
    state.controlMode === 'autopilot' &&
    (state.selectedTargetId === null ||
      state.autopilotPhase === null ||
      state.courseHoldResumeMode !== null)
  ) {
    throw new RangeError('Autopilot state has an inconsistent autopilot mode.')
  }
  if (
    state.controlMode === 'manual' &&
    (state.autopilotPhase !== null || state.courseHoldResumeMode !== null)
  ) {
    throw new RangeError('Autopilot state has an inconsistent manual mode.')
  }
  if (
    state.controlMode === 'course-hold' &&
    (state.autopilotPhase !== null || state.courseHoldResumeMode === null)
  ) {
    throw new RangeError('Autopilot state has an inconsistent course-hold mode.')
  }
  if (
    state.courseHoldResumeMode === 'autopilot' &&
    state.selectedTargetId === null
  ) {
    throw new RangeError('Autopilot state cannot resume without a target.')
  }
  if (
    state.entryReady &&
    (state.selectedTargetId === null ||
      !isSpacePlanetId(state.selectedTargetId) ||
      (state.controlMode === 'autopilot' &&
        state.autopilotPhase !== 'near-orbit-hold'))
  ) {
    throw new RangeError('Autopilot state entry readiness is inconsistent.')
  }
}

function nextRouteRevision(state: AutopilotState): number {
  if (state.routeRevision === Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Autopilot route revision is exhausted.')
  }
  return state.routeRevision + 1
}

function assertMatchingTarget(
  state: AutopilotState,
  sample: AutopilotTargetSample
): asserts state is AutopilotState & { selectedTargetId: SpaceEntityId } {
  if (state.selectedTargetId === null) {
    throw new Error('Autopilot requires a selected target.')
  }
  if (sample.targetId !== state.selectedTargetId) {
    throw new RangeError(
      `Autopilot sample target "${sample.targetId}" does not match selected target "${state.selectedTargetId}".`
    )
  }
}

export function createAutopilotState(intent: LaunchIntent): AutopilotState {
  assertValidLaunchIntent(intent)

  if (intent.mode === 'targeted') {
    if (!isSpacePlanetId(intent.targetId)) {
      throw new RangeError(`Unknown launch target "${intent.targetId}".`)
    }
    return freezeState({
      version: AUTOPILOT_STATE_VERSION,
      controlMode: 'autopilot',
      selectedTargetId: intent.targetId,
      autopilotPhase: 'acquire-target',
      routeRevision: 1,
      entryReady: false,
      courseHoldResumeMode: null,
    })
  }

  return freezeState({
    version: AUTOPILOT_STATE_VERSION,
    controlMode: 'manual',
    selectedTargetId: null,
    autopilotPhase: null,
    routeRevision: 0,
    entryReady: false,
    courseHoldResumeMode: null,
  })
}

export function resolveAutopilotPhase(
  sample: AutopilotTargetSample,
  tuning: AutopilotTuning
): AutopilotPhase {
  assertValidSample(sample)
  assertValidTuning(tuning)

  if (!sample.targetResolved) return 'acquire-target'

  if (sample.distanceToTarget <= tuning.approachBrakingDistance) {
    if (
      sample.distanceToTarget <= tuning.nearOrbitDistance &&
      sample.speed <= tuning.nearOrbitMaxSpeed
    ) {
      return 'near-orbit-hold'
    }
    return 'approach-braking'
  }

  if (sample.alignmentError > tuning.alignmentErrorThreshold) return 'align'

  if (
    sample.distanceToTarget > tuning.cruiseDistance &&
    sample.speed < tuning.cruiseSpeed
  ) {
    return 'accelerate'
  }

  return 'cruise'
}

export function applyManualInput(
  state: AutopilotState,
  inputMagnitude: number,
  tuning: AutopilotTuning
): AutopilotState {
  assertValidState(state)
  assertValidTuning(tuning)
  assertFinite('inputMagnitude', inputMagnitude)
  if (inputMagnitude < 0 || inputMagnitude > 1) {
    throw new RangeError('inputMagnitude must be between 0 and 1.')
  }

  if (
    state.controlMode !== 'autopilot' ||
    inputMagnitude < tuning.manualTakeoverThreshold
  ) {
    return canonicalState(state)
  }

  return freezeState({
    ...state,
    controlMode: 'manual',
    autopilotPhase: null,
    courseHoldResumeMode: null,
  })
}

export function resumeAutopilot(
  state: AutopilotState,
  sample: AutopilotTargetSample,
  tuning: AutopilotTuning
): AutopilotState {
  assertValidState(state)
  assertValidSample(sample)
  assertMatchingTarget(state, sample)
  const phase = resolveAutopilotPhase(sample, tuning)

  return freezeState({
    ...state,
    controlMode: 'autopilot',
    autopilotPhase: phase,
    routeRevision: nextRouteRevision(state),
    entryReady:
      isSpacePlanetId(state.selectedTargetId) && phase === 'near-orbit-hold',
    courseHoldResumeMode: null,
  })
}

export function selectTarget(
  state: AutopilotState,
  targetId: SpaceEntityId
): AutopilotState {
  assertValidState(state)
  assertKnownTarget(targetId)

  return freezeState({
    ...state,
    controlMode:
      state.controlMode === 'course-hold' ? 'course-hold' : 'manual',
    selectedTargetId: targetId,
    autopilotPhase: null,
    entryReady: false,
    courseHoldResumeMode:
      state.controlMode === 'course-hold' ? 'manual' : null,
  })
}

export function clearTarget(state: AutopilotState): AutopilotState {
  assertValidState(state)
  return freezeState({
    ...state,
    controlMode:
      state.controlMode === 'course-hold' ? 'course-hold' : 'manual',
    selectedTargetId: null,
    autopilotPhase: null,
    entryReady: false,
    courseHoldResumeMode:
      state.controlMode === 'course-hold' ? 'manual' : null,
  })
}

export function returnToNavigationStation(
  state: AutopilotState
): AutopilotState {
  assertValidState(state)
  return freezeState({
    ...state,
    controlMode: 'autopilot',
    selectedTargetId: NAVIGATION_STATION_ID,
    autopilotPhase: 'acquire-target',
    routeRevision: nextRouteRevision(state),
    entryReady: false,
    courseHoldResumeMode: null,
  })
}

export function openStarMap(state: AutopilotState): AutopilotState {
  assertValidState(state)
  if (state.controlMode === 'course-hold') return canonicalState(state)

  return freezeState({
    ...state,
    controlMode: 'course-hold',
    autopilotPhase: null,
    courseHoldResumeMode:
      state.controlMode === 'autopilot' ? 'autopilot' : 'manual',
  })
}

export function closeStarMap(
  state: AutopilotState,
  sample: AutopilotTargetSample | null,
  tuning: AutopilotTuning
): AutopilotState {
  assertValidState(state)
  assertValidTuning(tuning)
  if (state.controlMode !== 'course-hold') return canonicalState(state)

  if (state.courseHoldResumeMode === 'autopilot') {
    if (sample === null) {
      throw new Error('Closing autopilot course hold requires a current sample.')
    }
    return resumeAutopilot(state, sample, tuning)
  }

  return freezeState({
    ...state,
    controlMode: 'manual',
    autopilotPhase: null,
    courseHoldResumeMode: null,
  })
}

export function updateAutopilotState(
  state: AutopilotState,
  sample: AutopilotTargetSample,
  tuning: AutopilotTuning
): AutopilotState {
  assertValidState(state)
  assertValidSample(sample)
  assertMatchingTarget(state, sample)
  const phase = resolveAutopilotPhase(sample, tuning)

  return freezeState({
    ...state,
    autopilotPhase: state.controlMode === 'autopilot' ? phase : null,
    entryReady:
      isSpacePlanetId(state.selectedTargetId) && phase === 'near-orbit-hold',
  })
}

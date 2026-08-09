import {
  applyManualInput,
  clearTarget as clearAutopilotTarget,
  closeStarMap as closeAutopilotStarMap,
  createAutopilotState,
  openStarMap as openAutopilotStarMap,
  resumeAutopilot as resumeAutopilotState,
  returnToNavigationStation as returnAutopilotToNavigationStation,
  selectTarget as selectAutopilotTarget,
  updateAutopilotState,
  type AutopilotControlMode,
  type AutopilotPhase,
  type AutopilotState,
  type AutopilotTargetSample,
  type AutopilotTuning,
} from '../autopilotState.ts'
import type { SpaceEntityId } from '../entityDefinitions.ts'
import type { FlightControlInput } from '../flightModel.ts'
import type { LaunchIntent } from '../launchIntent.ts'
import type { SpaceSessionNavigation } from '../spaceSession.ts'

export const NAVIGATION_GUIDANCE_INTENT_VERSION = 1 as const
export const NAVIGATION_SNAPSHOT_VERSION = 1 as const

export type NavigationGuidanceIntent = Readonly<{
  version: typeof NAVIGATION_GUIDANCE_INTENT_VERSION
  controlMode: AutopilotControlMode
  selectedTargetId: SpaceEntityId | null
  autopilotPhase: AutopilotPhase | null
  routeRevision: number
  entryReady: boolean
}>

export type NavigationSnapshot = Readonly<{
  version: typeof NAVIGATION_SNAPSHOT_VERSION
  lifecycle: 'active' | 'disposed'
  state: AutopilotState
  guidanceIntent: NavigationGuidanceIntent | null
}>

export interface TargetSamplePort {
  sample(targetId: SpaceEntityId): AutopilotTargetSample
}

export interface LastAppliedFlightInputPort {
  getLastAppliedInput(): FlightControlInput
}

export interface GuidanceIntentPort {
  getGuidanceIntent(): NavigationGuidanceIntent | null
}

export type NavigationPublicationListener = (
  snapshot: NavigationSnapshot
) => void

export type NavigationSystemOptions = Readonly<{
  initialIntent: LaunchIntent
  tuning: AutopilotTuning
  targetSamples: TargetSamplePort
  manualInput: LastAppliedFlightInputPort
  onPublicationError?: (error: unknown) => void
}>

function guidanceForState(
  state: AutopilotState
): NavigationGuidanceIntent | null {
  if (state.controlMode !== 'autopilot') return null

  return Object.freeze({
    version: NAVIGATION_GUIDANCE_INTENT_VERSION,
    controlMode: state.controlMode,
    selectedTargetId: state.selectedTargetId,
    autopilotPhase: state.autopilotPhase,
    routeRevision: state.routeRevision,
    entryReady: state.entryReady,
  })
}

function freezeSnapshot(
  state: AutopilotState,
  lifecycle: NavigationSnapshot['lifecycle'] = 'active'
): NavigationSnapshot {
  return Object.freeze({
    version: NAVIGATION_SNAPSHOT_VERSION,
    lifecycle,
    state,
    guidanceIntent: lifecycle === 'active' ? guidanceForState(state) : null,
  })
}

function statesEqual(left: AutopilotState, right: AutopilotState): boolean {
  return (
    left.version === right.version &&
    left.controlMode === right.controlMode &&
    left.selectedTargetId === right.selectedTargetId &&
    left.autopilotPhase === right.autopilotPhase &&
    left.routeRevision === right.routeRevision &&
    left.entryReady === right.entryReady &&
    left.courseHoldResumeMode === right.courseHoldResumeMode
  )
}

function freezeTuning(tuning: AutopilotTuning): AutopilotTuning {
  return Object.freeze({
    alignmentErrorThreshold: tuning.alignmentErrorThreshold,
    cruiseDistance: tuning.cruiseDistance,
    approachBrakingDistance: tuning.approachBrakingDistance,
    nearOrbitDistance: tuning.nearOrbitDistance,
    cruiseSpeed: tuning.cruiseSpeed,
    nearOrbitMaxSpeed: tuning.nearOrbitMaxSpeed,
    manualTakeoverThreshold: tuning.manualTakeoverThreshold,
  })
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    ((typeof value === 'object' && value !== null) ||
      typeof value === 'function') &&
    typeof (value as { then?: unknown }).then === 'function'
  )
}

export class NavigationSystem implements GuidanceIntentPort {
  private readonly tuning: AutopilotTuning
  private readonly targetSamples: TargetSamplePort
  private readonly manualInput: LastAppliedFlightInputPort
  private readonly onPublicationError: ((error: unknown) => void) | undefined
  private readonly listeners = new Set<NavigationPublicationListener>()
  private snapshot: NavigationSnapshot
  private mutationInProgress = false

  constructor(options: NavigationSystemOptions) {
    const initialState = createAutopilotState(options.initialIntent)
    this.tuning = freezeTuning(options.tuning)
    applyManualInput(initialState, 0, this.tuning)
    this.targetSamples = options.targetSamples
    this.manualInput = options.manualInput
    this.onPublicationError = options.onPublicationError
    this.snapshot = freezeSnapshot(initialState)
  }

  getSnapshot(): NavigationSnapshot {
    return this.snapshot
  }

  getGuidanceIntent(): NavigationGuidanceIntent | null {
    return this.snapshot.guidanceIntent
  }

  subscribe(listener: NavigationPublicationListener): () => void {
    this.assertActive('subscribe')
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSessionNavigation(): SpaceSessionNavigation {
    const { state } = this.snapshot
    const controlMode =
      state.controlMode === 'course-hold'
        ? state.courseHoldResumeMode
        : state.controlMode
    if (controlMode === null) {
      throw new Error('Course-hold navigation is missing its resume mode.')
    }

    return Object.freeze({
      selectedTargetId: state.selectedTargetId,
      controlMode,
      routeRevision: state.routeRevision,
    })
  }

  update(): NavigationSnapshot {
    return this.mutate('update', () => {
      const currentState = this.snapshot.state
      const input = this.manualInput.getLastAppliedInput()
      const manualMagnitude = Math.max(
        Math.abs(input.thrust),
        Math.abs(input.strafeX),
        Math.abs(input.strafeY),
        Math.abs(input.pitch),
        Math.abs(input.yaw),
        Math.abs(input.roll),
        input.brake
      )
      const nextState = applyManualInput(
        currentState,
        manualMagnitude,
        this.tuning
      )

      if (nextState !== currentState) {
        return this.commitState(nextState)
      }

      const selectedTargetId = nextState.selectedTargetId
      const updatedState =
        selectedTargetId === null
          ? nextState
          : updateAutopilotState(
              nextState,
              this.targetSamples.sample(selectedTargetId),
              this.tuning
            )

      return this.commitState(updatedState)
    })
  }

  selectTarget(targetId: SpaceEntityId): NavigationSnapshot {
    return this.mutate('select a target', () =>
      this.commitState(
        selectAutopilotTarget(this.snapshot.state, targetId)
      )
    )
  }

  clearTarget(): NavigationSnapshot {
    return this.mutate('clear the target', () =>
      this.commitState(clearAutopilotTarget(this.snapshot.state))
    )
  }

  resumeAutopilot(): NavigationSnapshot {
    return this.mutate('resume autopilot', () => {
      const targetId = this.snapshot.state.selectedTargetId
      if (targetId === null) {
        throw new Error('Cannot resume autopilot without a selected target.')
      }

      return this.commitState(
        resumeAutopilotState(
          this.snapshot.state,
          this.targetSamples.sample(targetId),
          this.tuning
        )
      )
    })
  }

  returnToNavigationStation(): NavigationSnapshot {
    return this.mutate('return to the navigation station', () =>
      this.commitState(
        returnAutopilotToNavigationStation(this.snapshot.state)
      )
    )
  }

  openStarMap(): NavigationSnapshot {
    return this.mutate('open the star map', () =>
      this.commitState(openAutopilotStarMap(this.snapshot.state))
    )
  }

  closeStarMap(): NavigationSnapshot {
    return this.mutate('close the star map', () => {
      const state = this.snapshot.state
      let sample: AutopilotTargetSample | null = null
      if (
        state.controlMode === 'course-hold' &&
        state.courseHoldResumeMode === 'autopilot'
      ) {
        const targetId = state.selectedTargetId
        if (targetId === null) {
          throw new Error(
            'Cannot resume held autopilot without a selected target.'
          )
        }
        sample = this.targetSamples.sample(targetId)
      }

      return this.commitState(
        closeAutopilotStarMap(state, sample, this.tuning)
      )
    })
  }

  dispose(): void {
    if (this.snapshot.lifecycle === 'disposed') return
    if (this.mutationInProgress) {
      throw new Error(
        'Cannot dispose; NavigationSystem mutation already in progress.'
      )
    }

    this.mutationInProgress = true
    try {
      this.snapshot = freezeSnapshot(this.snapshot.state, 'disposed')
      this.publish()
    } finally {
      this.listeners.clear()
      this.mutationInProgress = false
    }
  }

  private mutate(
    operation: string,
    action: () => NavigationSnapshot
  ): NavigationSnapshot {
    if (this.mutationInProgress) {
      throw new Error(
        `Cannot ${operation}; NavigationSystem mutation already in progress.`
      )
    }
    this.assertActive(operation)

    this.mutationInProgress = true
    try {
      return action()
    } finally {
      this.mutationInProgress = false
    }
  }

  private commitState(state: AutopilotState): NavigationSnapshot {
    if (statesEqual(this.snapshot.state, state)) return this.snapshot

    this.snapshot = freezeSnapshot(state)
    this.publish()
    return this.snapshot
  }

  private publish(): void {
    let firstUnhandledError: unknown
    let hasUnhandledError = false

    for (const listener of [...this.listeners]) {
      try {
        const result: unknown = listener(this.snapshot)
        if (isPromiseLike(result)) {
          void Promise.resolve(result).catch((error: unknown) => {
            this.reportPublicationError(error)
          })
          const contractError = new TypeError(
            'Navigation publication listeners must be synchronous and return void.'
          )
          if (
            !this.reportPublicationError(contractError) &&
            !hasUnhandledError
          ) {
            firstUnhandledError = contractError
            hasUnhandledError = true
          }
        }
      } catch (error) {
        if (!this.reportPublicationError(error) && !hasUnhandledError) {
          firstUnhandledError = error
          hasUnhandledError = true
        }
      }
    }

    if (hasUnhandledError) throw firstUnhandledError
  }

  private reportPublicationError(error: unknown): boolean {
    if (this.onPublicationError === undefined) return false

    try {
      this.onPublicationError(error)
    } catch {
      // Error reporting is observational and cannot break committed state.
    }
    return true
  }

  private assertActive(operation: string): void {
    if (this.snapshot.lifecycle === 'disposed') {
      throw new Error(`Cannot ${operation} after NavigationSystem is disposed.`)
    }
  }
}

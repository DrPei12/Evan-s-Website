import {
  mapFlightInput,
  type FlightInput,
  type FlightInputFocusOwner,
} from '../../../../lib/knowledge-space/inputMapping.ts'

export type InputSystemOptions = Readonly<{
  windowTarget?: Window
  documentTarget?: Document
  pointerSensitivity?: number
  reducedMotion?: boolean
}>

function isFormControl(value: unknown): boolean {
  if ((typeof value !== 'object' && typeof value !== 'function') || value === null) {
    return false
  }
  const candidate = value as {
    tagName?: unknown
    isContentEditable?: unknown
  }
  const tagName =
    typeof candidate.tagName === 'string'
      ? candidate.tagName.toLowerCase()
      : ''
  return (
    candidate.isContentEditable === true ||
    ['button', 'input', 'option', 'select', 'textarea'].includes(tagName)
  )
}

function eventComesFromFormControl(event: Event): boolean {
  if (isFormControl(event.target)) return true
  try {
    return event.composedPath().some(isFormControl)
  } catch {
    return false
  }
}

const ZERO_FLIGHT_INPUT: FlightInput = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
})

type ListenerBinding = Readonly<{
  target: EventTarget
  type: string
  listener: EventListener
}>

export class InputSystem {
  private readonly pointerLockTarget: HTMLElement
  private readonly windowTarget: Window
  private readonly documentTarget: Document
  private readonly pressedKeys = new Set<string>()
  private readonly listenerBindings: ListenerBinding[] = []
  private readonly pointerSensitivity: number
  private reducedMotion: boolean
  private focusOwner: FlightInputFocusOwner = 'none'
  private pointerDeltaX = 0
  private pointerDeltaY = 0
  private cachedInput: FlightInput | undefined
  private pointerLockRequestPending = false
  private pointerLockRequestOperation: Promise<void> | undefined
  private pointerLockRequestEpoch = 0
  private ownsPointerLock = false
  private formControlFocused = false
  private started = false
  private disposed = false

  private readonly handleKeyDown = (event: Event): void => {
    if (this.disposed) return
    if (this.hasSuppressedFocus(event)) {
      this.clearNavigationState()
      return
    }
    const code = (event as KeyboardEvent).code
    if (typeof code !== 'string' || this.pressedKeys.has(code)) return
    this.pressedKeys.add(code)
    this.cachedInput = undefined
  }

  private readonly handleKeyUp = (event: Event): void => {
    if (this.disposed) return
    if (this.hasSuppressedFocus(event)) {
      this.clearNavigationState()
      return
    }
    const code = (event as KeyboardEvent).code
    if (typeof code !== 'string' || !this.pressedKeys.delete(code)) return
    this.cachedInput = undefined
  }
  private readonly handleBlur = (): void => {
    if (this.disposed) return
    this.invalidatePointerLockRequest()
    this.clearNavigationState()
    this.releaseOwnedPointerLock()
  }
  private readonly handleMouseMove = (event: Event): void => {
    if (this.disposed) return
    if (
      !this.ownsPointerLock ||
      this.documentTarget.pointerLockElement !== this.pointerLockTarget ||
      this.hasSuppressedFocus()
    ) {
      return
    }

    const pointerEvent = event as MouseEvent
    this.pointerDeltaX += pointerEvent.movementX
    this.pointerDeltaY += pointerEvent.movementY
    this.cachedInput = undefined
  }

  private readonly handlePointerLockChange = (): void => {
    if (this.disposed) return
    const targetIsLocked =
      this.documentTarget.pointerLockElement === this.pointerLockTarget
    if (targetIsLocked && this.pointerLockRequestPending) {
      this.ownsPointerLock = true
    } else if (!targetIsLocked) {
      this.ownsPointerLock = false
    }
    this.clearPointerDelta()
  }

  private readonly handlePointerLockError = (): void => {
    if (this.disposed) return
    if (
      !this.pointerLockRequestPending ||
      this.hasConfirmedPointerLock()
    ) {
      return
    }
    this.invalidatePointerLockRequest()
    this.ownsPointerLock = false
    this.clearPointerDelta()
  }
  private readonly handleVisibilityChange = (): void => {
    if (this.disposed) return
    if (!this.documentTarget.hidden) return
    this.invalidatePointerLockRequest()
    this.clearNavigationState()
    this.releaseOwnedPointerLock()
  }

  constructor(pointerLockTarget: HTMLElement, options: InputSystemOptions = {}) {
    const pointerSensitivity = options.pointerSensitivity ?? 0.01
    if (!Number.isFinite(pointerSensitivity) || pointerSensitivity < 0) {
      throw new RangeError(
        'Pointer sensitivity must be finite and non-negative.'
      )
    }
    this.pointerLockTarget = pointerLockTarget
    this.windowTarget = options.windowTarget ?? window
    this.documentTarget = options.documentTarget ?? document
    this.pointerSensitivity = pointerSensitivity
    this.reducedMotion = options.reducedMotion ?? false
  }

  start(): void {
    if (this.started || this.disposed) return

    try {
      this.bind(this.windowTarget, 'keydown', this.handleKeyDown)
      this.bind(this.windowTarget, 'keyup', this.handleKeyUp)
      this.bind(this.windowTarget, 'blur', this.handleBlur)
      this.bind(this.documentTarget, 'mousemove', this.handleMouseMove)
      this.bind(
        this.documentTarget,
        'pointerlockchange',
        this.handlePointerLockChange
      )
      this.bind(
        this.documentTarget,
        'pointerlockerror',
        this.handlePointerLockError
      )
      this.bind(
        this.documentTarget,
        'visibilitychange',
        this.handleVisibilityChange
      )
      this.started = true
    } catch (startError) {
      const cleanupError = this.removeBoundListeners()
      this.started = false
      if (cleanupError !== undefined) {
        throw new AggregateError(
          [startError, cleanupError],
          'InputSystem failed to start and roll back its listeners.'
        )
      }
      throw startError
    }
  }

  requestPointerLock(): Promise<void> {
    if (this.disposed) {
      return Promise.reject(
        new Error('Cannot request pointer lock from a disposed InputSystem.')
      )
    }
    if (!this.started) {
      return Promise.reject(
        new Error('Cannot request pointer lock before InputSystem starts.')
      )
    }
    if (this.pointerLockRequestOperation) {
      return this.pointerLockRequestOperation
    }
    if (this.hasConfirmedPointerLock()) return Promise.resolve()

    const requestEpoch = this.pointerLockRequestEpoch + 1
    this.pointerLockRequestEpoch = requestEpoch
    this.pointerLockRequestPending = true
    let requestedLock: Promise<void>
    try {
      requestedLock = Promise.resolve(
        this.pointerLockTarget.requestPointerLock()
      )
    } catch (error) {
      this.pointerLockRequestPending = false
      if (!this.hasConfirmedPointerLock()) {
        this.ownsPointerLock = false
        this.clearPointerDelta()
      }
      return Promise.reject(error)
    }

    const request = requestedLock.then(
      () => {
        if (
          this.disposed ||
          requestEpoch !== this.pointerLockRequestEpoch
        ) {
          if (this.documentTarget.pointerLockElement === this.pointerLockTarget) {
            this.ownsPointerLock = true
            this.releaseOwnedPointerLock()
          }
          throw new Error(
            this.disposed
              ? 'InputSystem was disposed during pointer lock request.'
              : 'Pointer lock request was invalidated by focus loss.'
          )
        }
        if (this.documentTarget.pointerLockElement === this.pointerLockTarget) {
          this.ownsPointerLock = true
        }
      },
      (error: unknown) => {
        if (
          requestEpoch === this.pointerLockRequestEpoch &&
          !this.hasConfirmedPointerLock()
        ) {
          this.ownsPointerLock = false
          this.clearPointerDelta()
        }
        throw error
      }
    )
    const trackedRequest = request.finally(() => {
      if (this.pointerLockRequestOperation === trackedRequest) {
        this.pointerLockRequestOperation = undefined
      }
      if (requestEpoch === this.pointerLockRequestEpoch) {
        this.pointerLockRequestPending = false
      }
    })
    this.pointerLockRequestOperation = trackedRequest
    return trackedRequest
  }

  setFocusOwner(focusOwner: FlightInputFocusOwner): void {
    if (this.disposed) return
    if (this.focusOwner === focusOwner) return
    this.focusOwner = focusOwner
    if (focusOwner === 'none') {
      this.cachedInput = undefined
      return
    }
    this.clearNavigationState()
  }

  setReducedMotion(reducedMotion: boolean): void {
    if (this.disposed || this.reducedMotion === reducedMotion) return
    this.reducedMotion = reducedMotion
    this.cachedInput = undefined
  }

  read(): FlightInput {
    if (this.disposed) return ZERO_FLIGHT_INPUT
    const formControlFocused = isFormControl(this.documentTarget.activeElement)
    if (formControlFocused !== this.formControlFocused) {
      this.formControlFocused = formControlFocused
      if (formControlFocused) {
        this.clearNavigationState()
      } else {
        this.cachedInput = undefined
      }
    }
    if (this.cachedInput) return this.cachedInput

    const consumedPointerDelta =
      this.pointerDeltaX !== 0 || this.pointerDeltaY !== 0
    const sample = Object.freeze({
      ...mapFlightInput({
        pressedKeys: [...this.pressedKeys],
        pointer: {
          locked:
            this.ownsPointerLock &&
            this.documentTarget.pointerLockElement === this.pointerLockTarget,
          deltaX: this.pointerDeltaX,
          deltaY: this.pointerDeltaY,
          sensitivity: this.pointerSensitivity,
        },
        focusOwner:
          this.focusOwner !== 'none'
            ? this.focusOwner
            : formControlFocused
              ? 'form-control'
              : 'none',
        reducedMotion: this.reducedMotion,
      }),
    })
    if (consumedPointerDelta) {
      this.pointerDeltaX = 0
      this.pointerDeltaY = 0
    } else {
      this.cachedInput = sample
    }
    return sample
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.invalidatePointerLockRequest()
    this.pressedKeys.clear()
    this.pointerDeltaX = 0
    this.pointerDeltaY = 0
    this.focusOwner = 'none'
    this.formControlFocused = false
    this.cachedInput = ZERO_FLIGHT_INPUT

    const cleanupError = this.removeBoundListeners()
    this.started = false
    this.releaseOwnedPointerLock()
    if (cleanupError !== undefined) throw cleanupError
  }

  private clearPointerDelta(): void {
    this.pointerDeltaX = 0
    this.pointerDeltaY = 0
    this.cachedInput = undefined
  }

  private clearNavigationState(): void {
    this.pressedKeys.clear()
    this.clearPointerDelta()
  }

  private hasSuppressedFocus(event?: Event): boolean {
    return (
      this.focusOwner !== 'none' ||
      isFormControl(this.documentTarget.activeElement) ||
      (event !== undefined && eventComesFromFormControl(event))
    )
  }

  private releaseOwnedPointerLock(): void {
    const mustRelease = this.hasConfirmedPointerLock()
    this.ownsPointerLock = false
    if (!mustRelease) return

    try {
      const release = this.documentTarget.exitPointerLock()
      void Promise.resolve(release).catch(() => undefined)
    } catch {
      // Input has already been zeroed; lock release failure cannot revive it.
    }
  }

  private hasConfirmedPointerLock(): boolean {
    return (
      this.ownsPointerLock &&
      this.documentTarget.pointerLockElement === this.pointerLockTarget
    )
  }

  private invalidatePointerLockRequest(): void {
    this.pointerLockRequestEpoch += 1
    this.pointerLockRequestPending = false
  }

  private bind(
    target: EventTarget,
    type: string,
    listener: EventListener
  ): void {
    target.addEventListener(type, listener)
    this.listenerBindings.push({ target, type, listener })
  }

  private removeBoundListeners(): unknown {
    let firstError: unknown
    for (const binding of this.listenerBindings.splice(0).reverse()) {
      try {
        binding.target.removeEventListener(binding.type, binding.listener)
      } catch (error) {
        firstError ??= error
      }
    }
    return firstError
  }
}

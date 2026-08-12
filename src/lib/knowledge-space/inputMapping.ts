export type FlightInput = Readonly<{
  thrust: number
  strafeX: number
  strafeY: number
  pitch: number
  yaw: number
  roll: number
  brake: number
  boost: number
}>

export type FlightInputFocusOwner = 'none' | 'form-control' | 'star-map'

export type PointerMappingInput = Readonly<{
  locked: boolean
  deltaX: number
  deltaY: number
  sensitivity: number
}>

export type FlightInputMappingState = Readonly<{
  pressedKeys: readonly string[]
  pointer: PointerMappingInput
  focusOwner: FlightInputFocusOwner
  reducedMotion: boolean
}>

function pressed(keys: ReadonlySet<string>, code: string): number {
  return keys.has(code) ? 1 : 0
}

function pressedAny(
  keys: ReadonlySet<string>,
  codes: readonly string[]
): number {
  return codes.some((code) => keys.has(code)) ? 1 : 0
}

function clampSigned(value: number): number {
  const clamped = Math.max(-1, Math.min(1, value))
  return Object.is(clamped, -0) ? 0 : clamped
}

function zeroFlightInput(): FlightInput {
  return {
    thrust: 0,
    strafeX: 0,
    strafeY: 0,
    pitch: 0,
    yaw: 0,
    roll: 0,
    brake: 0,
    boost: 0,
  }
}

function hasValidLockedPointer(pointer: PointerMappingInput): boolean {
  return (
    Number.isFinite(pointer.deltaX) &&
    Number.isFinite(pointer.deltaY) &&
    Number.isFinite(pointer.sensitivity) &&
    pointer.sensitivity >= 0
  )
}

export function mapFlightInput(state: FlightInputMappingState): FlightInput {
  if (state.focusOwner !== 'none') return zeroFlightInput()
  if (state.pointer.locked && !hasValidLockedPointer(state.pointer)) {
    return zeroFlightInput()
  }

  let pitch = 0
  let yaw = 0
  if (state.pointer.locked) {
    const rawPitch = -state.pointer.deltaY * state.pointer.sensitivity
    // Pointer right is a right turn. The candidate flight basis treats
    // negative yaw as right, so screen-space X must be inverted here.
    const rawYaw = -state.pointer.deltaX * state.pointer.sensitivity
    if (!Number.isFinite(rawPitch) || !Number.isFinite(rawYaw)) {
      return zeroFlightInput()
    }
    pitch = clampSigned(rawPitch)
    yaw = clampSigned(rawYaw)
  }

  const keys = new Set(state.pressedKeys)

  return {
    thrust: pressed(keys, 'KeyW') - pressed(keys, 'KeyS'),
    strafeX: 0,
    strafeY:
      pressed(keys, 'Space') -
      pressedAny(keys, ['ControlLeft', 'ControlRight']),
    pitch,
    yaw:
      yaw + pressed(keys, 'KeyA') - pressed(keys, 'KeyD') === 0
        ? 0
        : clampSigned(yaw + pressed(keys, 'KeyA') - pressed(keys, 'KeyD')),
    roll: 0,
    brake: pressed(keys, 'KeyX'),
    boost: pressedAny(keys, ['ShiftLeft', 'ShiftRight']),
  }
}

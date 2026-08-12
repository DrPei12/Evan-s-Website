import type { AutopilotPhase } from '../../../../src/lib/knowledge-space/autopilotState.ts'
import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import type { Vec3 } from '../../../../src/lib/knowledge-space/vectorMath.ts'
import type { CandidateFlightState } from './candidateFlightSimulation.ts'

export type CandidateAutopilotControlTuning = Readonly<{
  steeringGain: number
  alignmentGateRadians: number
  cruiseThrust: number
  cruiseSpeed: number
  approachSpeedPerMeter: number
  nearOrbitDistance: number
  nearOrbitMaxSpeed: number
}>

export type CandidateAutopilotControlInput = Readonly<{
  state: CandidateFlightState
  targetPosition: Vec3
  phase: AutopilotPhase
  tuning: CandidateAutopilotControlTuning
}>

const PHASES: readonly AutopilotPhase[] = Object.freeze([
  'acquire-target',
  'align',
  'accelerate',
  'cruise',
  'approach-braking',
  'near-orbit-hold',
])
const BASIS_TOLERANCE = 1e-6

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) throw new RangeError(`${label} must be finite.`)
}

function assertRange(
  label: string,
  value: number,
  minimum: number,
  maximum: number,
): void {
  assertFinite(label, value)
  if (value < minimum || value > maximum) {
    throw new RangeError(`${label} must be within [${minimum}, ${maximum}].`)
  }
}

function assertPositive(label: string, value: number): void {
  assertFinite(label, value)
  if (value <= 0) throw new RangeError(`${label} must be positive.`)
}

function assertVector(label: string, value: Vec3): void {
  assertFinite(`${label}.x`, value.x)
  assertFinite(`${label}.y`, value.y)
  assertFinite(`${label}.z`, value.z)
}

function dot(left: Vec3, right: Vec3): number {
  return left.x * right.x + left.y * right.y + left.z * right.z
}

function cross(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.y * right.z - left.z * right.y,
    y: left.z * right.x - left.x * right.z,
    z: left.x * right.y - left.y * right.x,
  }
}

function magnitude(value: Vec3): number {
  return Math.hypot(value.x, value.y, value.z)
}

function subtract(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.x - right.x,
    y: left.y - right.y,
    z: left.z - right.z,
  }
}

function scale(value: Vec3, scalar: number): Vec3 {
  return { x: value.x * scalar, y: value.y * scalar, z: value.z * scalar }
}

function clamp(value: number, minimum = 0, maximum = 1): number {
  const clamped = Math.max(minimum, Math.min(maximum, value))
  return Object.is(clamped, -0) ? 0 : clamped
}

function orbitalTangent(inward: Vec3): Vec3 {
  for (const reference of [
    { x: 0, y: 1, z: 0 },
    { x: 1, y: 0, z: 0 },
  ]) {
    const projected = subtract(reference, scale(inward, dot(reference, inward)))
    const projectedMagnitude = magnitude(projected)
    if (projectedMagnitude > BASIS_TOLERANCE) {
      return scale(projected, 1 / projectedMagnitude)
    }
  }
  throw new RangeError('target radial direction cannot define an orbital tangent.')
}

function validateTuning(tuning: CandidateAutopilotControlTuning): void {
  assertRange('tuning.steeringGain', tuning.steeringGain, 0, Number.MAX_VALUE)
  assertRange(
    'tuning.alignmentGateRadians',
    tuning.alignmentGateRadians,
    0,
    Math.PI,
  )
  assertRange('tuning.cruiseThrust', tuning.cruiseThrust, 0, 1)
  assertPositive('tuning.cruiseSpeed', tuning.cruiseSpeed)
  assertPositive('tuning.approachSpeedPerMeter', tuning.approachSpeedPerMeter)
  assertPositive('tuning.nearOrbitDistance', tuning.nearOrbitDistance)
  assertPositive('tuning.nearOrbitMaxSpeed', tuning.nearOrbitMaxSpeed)
  if (tuning.nearOrbitMaxSpeed > tuning.cruiseSpeed) {
    throw new RangeError('tuning.nearOrbitMaxSpeed cannot exceed cruiseSpeed.')
  }
}

function validateState(state: CandidateFlightState): void {
  assertVector('state.position', state.position)
  assertVector('state.velocity', state.velocity)
  assertVector('state.angularVelocity', state.angularVelocity)
  assertFinite('state.speed', state.speed)
  if (state.speed < 0) throw new RangeError('state.speed must be non-negative.')
  if (Math.abs(state.speed - magnitude(state.velocity)) > BASIS_TOLERANCE) {
    throw new RangeError('state.speed must match state.velocity.')
  }

  const axes = [state.basis.forward, state.basis.right, state.basis.up]
  axes.forEach((axis, index) => {
    assertVector(`state.basis[${index}]`, axis)
    if (Math.abs(magnitude(axis) - 1) > BASIS_TOLERANCE) {
      throw new RangeError('state.basis axes must be unit vectors.')
    }
  })
  if (
    Math.abs(dot(axes[0]!, axes[1]!)) > BASIS_TOLERANCE ||
    Math.abs(dot(axes[0]!, axes[2]!)) > BASIS_TOLERANCE ||
    Math.abs(dot(axes[1]!, axes[2]!)) > BASIS_TOLERANCE
  ) {
    throw new RangeError('state.basis axes must be orthogonal.')
  }
  const backward = scale(state.basis.forward, -1)
  if (Math.abs(dot(cross(state.basis.right, state.basis.up), backward) - 1) > BASIS_TOLERANCE) {
    throw new RangeError('state.basis axes must be right handed.')
  }
}

function freezeInput({
  thrust = 0,
  pitch = 0,
  yaw = 0,
  brake = 0,
}: Partial<FlightInput>): FlightInput {
  return Object.freeze({
    thrust: clamp(thrust, -1, 1),
    strafeX: 0,
    strafeY: 0,
    pitch: clamp(pitch, -1, 1),
    yaw: clamp(yaw, -1, 1),
    roll: 0,
    brake: clamp(brake),
    boost: 0,
  })
}

export function computeCandidateAutopilotInput({
  state,
  targetPosition,
  phase,
  tuning,
}: CandidateAutopilotControlInput): FlightInput {
  validateState(state)
  assertVector('targetPosition', targetPosition)
  if (!PHASES.includes(phase)) {
    throw new TypeError('phase must be a known AutopilotPhase.')
  }
  validateTuning(tuning)

  const offset = subtract(targetPosition, state.position)
  const distance = magnitude(offset)
  assertFinite('target distance', distance)
  if (distance === 0) {
    return freezeInput({ brake: state.speed === 0 ? 0 : 1 })
  }

  const direction = scale(offset, 1 / distance)
  const steeringDirection = phase === 'near-orbit-hold'
    ? orbitalTangent(direction)
    : direction
  const forwardAlignment = clamp(
    dot(steeringDirection, state.basis.forward),
    -1,
    1,
  )
  const alignmentError = Math.acos(forwardAlignment)
  let yaw = -dot(steeringDirection, state.basis.right) * tuning.steeringGain
  const pitch = dot(steeringDirection, state.basis.up) * tuning.steeringGain
  if (
    forwardAlignment < -1 + BASIS_TOLERANCE &&
    Math.abs(yaw) < BASIS_TOLERANCE &&
    Math.abs(pitch) < BASIS_TOLERANCE
  ) {
    yaw = 1
  }

  const steering = { yaw, pitch }
  const aligned =
    forwardAlignment > 0 && alignmentError <= tuning.alignmentGateRadians
  const closingSpeed = dot(state.velocity, direction)
  assertFinite('closing speed', closingSpeed)

  if (phase === 'acquire-target' || phase === 'align') {
    return freezeInput(steering)
  }

  if (phase === 'accelerate') {
    return freezeInput({ ...steering, thrust: aligned ? 1 : 0 })
  }

  if (phase === 'cruise') {
    const overspeed = Math.max(
      0,
      closingSpeed - tuning.cruiseSpeed,
      state.speed - tuning.cruiseSpeed,
    )
    const brake = clamp(overspeed / tuning.cruiseSpeed)
    return freezeInput({
      ...steering,
      thrust: aligned && brake === 0 && closingSpeed < tuning.cruiseSpeed
        ? tuning.cruiseThrust
        : 0,
      brake,
    })
  }

  if (phase === 'approach-braking') {
    if (distance <= tuning.nearOrbitDistance) {
      const holdOverspeed = Math.max(0, state.speed - tuning.nearOrbitMaxSpeed)
      return freezeInput({
        ...steering,
        thrust: 0,
        brake: holdOverspeed / tuning.nearOrbitMaxSpeed,
      })
    }
    const remainingDistance = Math.max(0, distance - tuning.nearOrbitDistance)
    const desiredClosingSpeed = Math.min(
      tuning.cruiseSpeed,
      Math.max(
        tuning.nearOrbitMaxSpeed,
        remainingDistance * tuning.approachSpeedPerMeter,
      ),
    )
    const overspeed = Math.max(
      closingSpeed - desiredClosingSpeed,
      state.speed - desiredClosingSpeed,
    )
    const brake = clamp(overspeed / Math.max(desiredClosingSpeed, 1))
    return freezeInput({
      ...steering,
      thrust: aligned && brake === 0 && closingSpeed < desiredClosingSpeed
        ? 0.25
        : 0,
      brake,
    })
  }

  return freezeInput({
    ...steering,
    thrust: 0,
    brake: state.speed / tuning.nearOrbitMaxSpeed,
  })
}

import { add, length, negate, scale, type Vec3 } from './vectorMath.ts'

export type FlightControlInput = Readonly<{
  thrust: number
  strafeX: number
  strafeY: number
  pitch: number
  yaw: number
  roll: number
  brake: number
}>

export type FlightBasis = Readonly<{
  forward: Vec3
  right: Vec3
  up: Vec3
}>

export type FlightTuning = Readonly<{
  mainThrust: number
  strafeThrust: number
  torque: number
  linearDamping: number
  angularDamping: number
  brakeForce: number
}>

export type FlightForceInput = Readonly<{
  input: FlightControlInput
  velocity: Vec3
  angularVelocity: Vec3
  basis: FlightBasis
  tuning: FlightTuning
}>

export type FlightForces = Readonly<{
  /** World-space force suitable for a route-local physics adapter. */
  force: Vec3
  /** World-space torque after transforming ship-local controls by `basis`. */
  torque: Vec3
}>

const SIGNED_CONTROL_FIELDS = [
  'thrust',
  'strafeX',
  'strafeY',
  'pitch',
  'yaw',
  'roll',
] as const

const TUNING_FIELDS = [
  'mainThrust',
  'strafeThrust',
  'torque',
  'linearDamping',
  'angularDamping',
  'brakeForce',
] as const

const BASIS_TOLERANCE = 1e-6

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be finite.`)
  }
}

function assertRange(
  label: string,
  value: number,
  minimum: number,
  maximum: number
): void {
  assertFinite(label, value)
  if (value < minimum || value > maximum) {
    throw new RangeError(`${label} must be between ${minimum} and ${maximum}.`)
  }
}

function assertNonNegative(label: string, value: number): void {
  assertFinite(label, value)
  if (value < 0) {
    throw new RangeError(`${label} must be non-negative.`)
  }
}

function assertFiniteVector(label: string, vector: Vec3): void {
  assertFinite(`${label}.x`, vector.x)
  assertFinite(`${label}.y`, vector.y)
  assertFinite(`${label}.z`, vector.z)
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

function validateBasis(basis: FlightBasis): void {
  const axes = [
    ['forward', basis.forward],
    ['right', basis.right],
    ['up', basis.up],
  ] as const

  for (const [name, axis] of axes) {
    assertFiniteVector(`basis.${name}`, axis)
    if (Math.abs(length(axis) - 1) > BASIS_TOLERANCE) {
      throw new RangeError(`basis.${name} must be a unit vector.`)
    }
  }

  if (
    Math.abs(dot(basis.forward, basis.right)) > BASIS_TOLERANCE ||
    Math.abs(dot(basis.forward, basis.up)) > BASIS_TOLERANCE ||
    Math.abs(dot(basis.right, basis.up)) > BASIS_TOLERANCE
  ) {
    throw new RangeError('basis axes must be orthogonal.')
  }

  const backward = negate(basis.forward)
  if (
    Math.abs(dot(cross(basis.right, basis.up), backward) - 1) >
    BASIS_TOLERANCE
  ) {
    throw new RangeError('basis axes must be right handed.')
  }
}

function validateFlightForceInput(state: FlightForceInput): void {
  for (const field of SIGNED_CONTROL_FIELDS) {
    assertRange(`input.${field}`, state.input[field], -1, 1)
  }
  assertRange('input.brake', state.input.brake, 0, 1)

  assertFiniteVector('velocity', state.velocity)
  assertFiniteVector('angularVelocity', state.angularVelocity)
  validateBasis(state.basis)

  for (const field of TUNING_FIELDS) {
    assertNonNegative(`tuning.${field}`, state.tuning[field])
  }

}

export function computeFlightForces(state: FlightForceInput): FlightForces {
  validateFlightForceInput(state)

  const translation = add(
    scale(state.basis.forward, state.input.thrust * state.tuning.mainThrust),
    add(
      scale(
        state.basis.right,
        state.input.strafeX * state.tuning.strafeThrust
      ),
      scale(state.basis.up, state.input.strafeY * state.tuning.strafeThrust)
    )
  )
  const damping = scale(
    state.velocity,
    -(state.tuning.linearDamping +
      state.input.brake * state.tuning.brakeForce)
  )

  const controlTorque = add(
    scale(state.basis.right, state.input.pitch * state.tuning.torque),
    add(
      scale(state.basis.up, state.input.yaw * state.tuning.torque),
      scale(
        negate(state.basis.forward),
        state.input.roll * state.tuning.torque
      )
    )
  )
  const force = add(translation, damping)
  const torque = add(
    controlTorque,
    scale(state.angularVelocity, -state.tuning.angularDamping)
  )
  assertFiniteVector('computed force', force)
  assertFiniteVector('computed torque', torque)

  return { force, torque }
}

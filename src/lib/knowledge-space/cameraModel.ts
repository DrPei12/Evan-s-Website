import type { FlightBasis } from './flightModel.ts'
import { add, length, scale, type Vec3 } from './vectorMath.ts'

export type ChaseCameraTuning = Readonly<{
  baseDistanceMeters: number
  speedDistanceGainMeters: number
  heightMeters: number
  baseLookAheadMeters: number
  speedLookAheadGainMeters: number
  minFovDegrees: number
  maxFovDegrees: number
  speedForMaximumEffectMetersPerSecond: number
}>

export type ChaseCameraTargetInput = Readonly<{
  shipPositionMeters: Vec3
  shipVelocityMetersPerSecond: Vec3
  shipBasis: FlightBasis
  tuning: ChaseCameraTuning
}>

export type ChaseCameraTarget = Readonly<{
  positionMeters: Vec3
  lookAtMeters: Vec3
  fovDegrees: number
  speedEffect: number
}>

export const SPACE_CAMERA_MIN_FOV_DEGREES = 44
export const SPACE_CAMERA_MAX_FOV_DEGREES = 68

const BASIS_TOLERANCE = 1e-6

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be finite.`)
  }
}

function assertFiniteVector(label: string, vector: Vec3): void {
  assertFinite(`${label}.x`, vector.x)
  assertFinite(`${label}.y`, vector.y)
  assertFinite(`${label}.z`, vector.z)
}

function assertNonNegative(label: string, value: number): void {
  assertFinite(label, value)
  if (value < 0) throw new RangeError(`${label} must be non-negative.`)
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
    assertFiniteVector(`shipBasis.${name}`, axis)
    if (Math.abs(length(axis) - 1) > BASIS_TOLERANCE) {
      throw new RangeError(`shipBasis.${name} must be a unit vector.`)
    }
  }

  if (
    Math.abs(dot(basis.forward, basis.right)) > BASIS_TOLERANCE ||
    Math.abs(dot(basis.forward, basis.up)) > BASIS_TOLERANCE ||
    Math.abs(dot(basis.right, basis.up)) > BASIS_TOLERANCE
  ) {
    throw new RangeError('shipBasis axes must be orthogonal.')
  }

  const backward = scale(basis.forward, -1)
  if (
    Math.abs(dot(cross(basis.right, basis.up), backward) - 1) >
    BASIS_TOLERANCE
  ) {
    throw new RangeError('shipBasis axes must be right handed.')
  }
}

function validateTuning(tuning: ChaseCameraTuning): void {
  assertNonNegative('tuning.baseDistanceMeters', tuning.baseDistanceMeters)
  assertNonNegative(
    'tuning.speedDistanceGainMeters',
    tuning.speedDistanceGainMeters
  )
  assertNonNegative('tuning.heightMeters', tuning.heightMeters)
  assertNonNegative('tuning.baseLookAheadMeters', tuning.baseLookAheadMeters)
  assertNonNegative(
    'tuning.speedLookAheadGainMeters',
    tuning.speedLookAheadGainMeters
  )
  assertFinite('tuning.minFovDegrees', tuning.minFovDegrees)
  assertFinite('tuning.maxFovDegrees', tuning.maxFovDegrees)
  if (
    tuning.minFovDegrees < SPACE_CAMERA_MIN_FOV_DEGREES ||
    tuning.maxFovDegrees > SPACE_CAMERA_MAX_FOV_DEGREES ||
    tuning.minFovDegrees > tuning.maxFovDegrees
  ) {
    throw new RangeError(
      `Camera FOV must be ordered within ${SPACE_CAMERA_MIN_FOV_DEGREES}–${SPACE_CAMERA_MAX_FOV_DEGREES} degrees.`
    )
  }
  assertFinite(
    'tuning.speedForMaximumEffectMetersPerSecond',
    tuning.speedForMaximumEffectMetersPerSecond
  )
  if (tuning.speedForMaximumEffectMetersPerSecond <= 0) {
    throw new RangeError(
      'tuning.speedForMaximumEffectMetersPerSecond must be positive.'
    )
  }
}

function freezeVector(vector: Vec3): Vec3 {
  assertFiniteVector('computed camera vector', vector)
  return Object.freeze({ x: vector.x, y: vector.y, z: vector.z })
}

export function computeChaseCameraTarget(
  input: ChaseCameraTargetInput
): ChaseCameraTarget {
  assertFiniteVector('shipPositionMeters', input.shipPositionMeters)
  assertFiniteVector(
    'shipVelocityMetersPerSecond',
    input.shipVelocityMetersPerSecond
  )
  validateBasis(input.shipBasis)
  validateTuning(input.tuning)

  const speedEffect = Math.min(
    1,
    length(input.shipVelocityMetersPerSecond) /
      input.tuning.speedForMaximumEffectMetersPerSecond
  )
  const chaseDistance =
    input.tuning.baseDistanceMeters +
    input.tuning.speedDistanceGainMeters * speedEffect
  const lookAheadDistance =
    input.tuning.baseLookAheadMeters +
    input.tuning.speedLookAheadGainMeters * speedEffect
  const positionMeters = freezeVector(
    add(
      add(
        input.shipPositionMeters,
        scale(input.shipBasis.forward, -chaseDistance)
      ),
      scale(input.shipBasis.up, input.tuning.heightMeters)
    )
  )
  const lookAtMeters = freezeVector(
    add(
      input.shipPositionMeters,
      scale(input.shipBasis.forward, lookAheadDistance)
    )
  )
  const fovDegrees =
    input.tuning.minFovDegrees +
    (input.tuning.maxFovDegrees - input.tuning.minFovDegrees) * speedEffect
  assertFinite('computed FOV', fovDegrees)

  return Object.freeze({
    positionMeters,
    lookAtMeters,
    fovDegrees,
    speedEffect,
  })
}

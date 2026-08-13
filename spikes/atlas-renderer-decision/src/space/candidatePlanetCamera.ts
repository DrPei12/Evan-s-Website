import type { ChaseCameraTarget } from '../../../../src/lib/knowledge-space/cameraModel.ts'
import type { FlightBasis } from '../../../../src/lib/knowledge-space/flightModel.ts'
import type { Vec3 } from '../../../../src/lib/knowledge-space/vectorMath.ts'

export const CANDIDATE_PLANET_CAMERA_TUNING = Object.freeze({
  horizonStartAltitudeMeters: 2_000_000,
  horizonFullAltitudeMeters: 350_000,
  horizonDisableSpeedMetersPerSecond: 30_000,
  horizonCameraTrailMeters: 36,
  horizonCameraHeightMeters: 14,
  horizonCameraShoulderMeters: 20,
  horizonLookAheadMeters: 20,
  horizonLookHeightMeters: 7,
  horizonFovDegrees: 48,
})

export type CandidatePlanetCameraMode = 'ship-chase' | 'orbital-horizon'

export type CandidatePlanetCameraResult = Readonly<{
  target: ChaseCameraTarget
  upDirection: Vec3
  mode: CandidatePlanetCameraMode
  horizonBlend: number
}>

const DEFAULT_CAMERA_UP: Vec3 = Object.freeze({ x: 0, y: 1, z: 0 })

function assertFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be finite`)
}

function assertFinitePositive(name: string, value: number): void {
  assertFinite(name, value)
  if (value <= 0) throw new RangeError(`${name} must be positive`)
}

function assertVector(name: string, vector: Vec3): void {
  for (const axis of ['x', 'y', 'z'] as const) {
    assertFinite(`${name}.${axis}`, vector[axis])
  }
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function smoothstep01(value: number): number {
  const clamped = clamp01(value)
  return clamped * clamped * (3 - 2 * clamped)
}

function dot(left: Vec3, right: Vec3): number {
  return left.x * right.x + left.y * right.y + left.z * right.z
}

function length(vector: Vec3): number {
  return Math.hypot(vector.x, vector.y, vector.z)
}

function normalize(vector: Vec3, name: string): Vec3 {
  const magnitude = length(vector)
  if (!Number.isFinite(magnitude) || magnitude <= Number.EPSILON) {
    throw new RangeError(`${name} must have a finite positive length`)
  }
  return Object.freeze({
    x: vector.x / magnitude,
    y: vector.y / magnitude,
    z: vector.z / magnitude,
  })
}

function projectedTangent(candidate: Vec3, outward: Vec3): Vec3 | null {
  const projection = dot(candidate, outward)
  const tangent = {
    x: candidate.x - outward.x * projection,
    y: candidate.y - outward.y * projection,
    z: candidate.z - outward.z * projection,
  }
  return length(tangent) > 1e-6 ? normalize(tangent, 'horizon tangent') : null
}

function lerp(left: number, right: number, alpha: number): number {
  return left + (right - left) * alpha
}

function lerpVector(left: Vec3, right: Vec3, alpha: number): Vec3 {
  return Object.freeze({
    x: lerp(left.x, right.x, alpha),
    y: lerp(left.y, right.y, alpha),
    z: lerp(left.z, right.z, alpha),
  })
}

function freezeTarget(target: ChaseCameraTarget): ChaseCameraTarget {
  return Object.freeze({
    positionMeters: Object.freeze({ ...target.positionMeters }),
    lookAtMeters: Object.freeze({ ...target.lookAtMeters }),
    fovDegrees: target.fovDegrees,
    speedEffect: target.speedEffect,
  })
}

export function composeCandidatePlanetCameraTarget({
  baseTarget,
  planetCenterMeters,
  planetRadiusMeters,
  shipBasis,
  speedMetersPerSecond,
}: Readonly<{
  baseTarget: ChaseCameraTarget
  planetCenterMeters: Vec3
  planetRadiusMeters: number
  shipBasis: FlightBasis
  speedMetersPerSecond: number
}>): CandidatePlanetCameraResult {
  assertVector('baseTarget.positionMeters', baseTarget.positionMeters)
  assertVector('baseTarget.lookAtMeters', baseTarget.lookAtMeters)
  assertFinitePositive('baseTarget.fovDegrees', baseTarget.fovDegrees)
  assertFinite('baseTarget.speedEffect', baseTarget.speedEffect)
  assertVector('planetCenterMeters', planetCenterMeters)
  assertFinitePositive('planetRadiusMeters', planetRadiusMeters)
  assertFinite('speedMetersPerSecond', speedMetersPerSecond)
  if (speedMetersPerSecond < 0) {
    throw new RangeError('speedMetersPerSecond must be non-negative')
  }
  assertVector('shipBasis.forward', shipBasis.forward)
  assertVector('shipBasis.right', shipBasis.right)
  assertVector('shipBasis.up', shipBasis.up)

  const centerDistance = length(planetCenterMeters)
  if (centerDistance <= planetRadiusMeters) {
    throw new RangeError('planet center distance must exceed planet radius')
  }
  const altitude = centerDistance - planetRadiusMeters
  const altitudeRange =
    CANDIDATE_PLANET_CAMERA_TUNING.horizonStartAltitudeMeters
    - CANDIDATE_PLANET_CAMERA_TUNING.horizonFullAltitudeMeters
  const altitudeBlend = smoothstep01(
    (CANDIDATE_PLANET_CAMERA_TUNING.horizonStartAltitudeMeters - altitude)
      / altitudeRange,
  )
  const speedBlend = 1 - smoothstep01(
    speedMetersPerSecond
      / CANDIDATE_PLANET_CAMERA_TUNING.horizonDisableSpeedMetersPerSecond,
  )
  const horizonBlend = altitudeBlend * speedBlend
  if (horizonBlend <= Number.EPSILON) {
    return Object.freeze({
      target: baseTarget,
      upDirection: DEFAULT_CAMERA_UP,
      mode: 'ship-chase',
      horizonBlend: 0,
    })
  }

  const inward = normalize(planetCenterMeters, 'planetCenterMeters')
  const outward = Object.freeze({ x: -inward.x, y: -inward.y, z: -inward.z })
  const tangent = projectedTangent(shipBasis.forward, outward)
    ?? projectedTangent(shipBasis.up, outward)
    ?? projectedTangent(shipBasis.right, outward)
  if (tangent === null) {
    throw new RangeError('ship basis cannot define an orbital horizon tangent')
  }

  const side = normalize({
    x: tangent.y * outward.z - tangent.z * outward.y,
    y: tangent.z * outward.x - tangent.x * outward.z,
    z: tangent.x * outward.y - tangent.y * outward.x,
  }, 'horizon side')
  const cinematicLookAt: Vec3 = Object.freeze({
    x: tangent.x * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookAheadMeters
      + outward.x * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookHeightMeters,
    y: tangent.y * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookAheadMeters
      + outward.y * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookHeightMeters,
    z: tangent.z * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookAheadMeters
      + outward.z * CANDIDATE_PLANET_CAMERA_TUNING.horizonLookHeightMeters,
  })
  const cinematicPosition: Vec3 = Object.freeze({
    x: -tangent.x * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraTrailMeters
      + outward.x * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraHeightMeters
      + side.x * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraShoulderMeters,
    y: -tangent.y * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraTrailMeters
      + outward.y * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraHeightMeters
      + side.y * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraShoulderMeters,
    z: -tangent.z * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraTrailMeters
      + outward.z * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraHeightMeters
      + side.z * CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraShoulderMeters,
  })
  const target = freezeTarget({
    positionMeters: lerpVector(baseTarget.positionMeters, cinematicPosition, horizonBlend),
    lookAtMeters: lerpVector(baseTarget.lookAtMeters, cinematicLookAt, horizonBlend),
    fovDegrees: lerp(
      baseTarget.fovDegrees,
      CANDIDATE_PLANET_CAMERA_TUNING.horizonFovDegrees,
      horizonBlend,
    ),
    speedEffect: baseTarget.speedEffect,
  })
  const blendedUp = lerpVector(DEFAULT_CAMERA_UP, outward, horizonBlend)
  const upDirection = length(blendedUp) > 1e-6
    ? normalize(blendedUp, 'camera up direction')
    : outward

  return Object.freeze({
    target,
    upDirection,
    mode: horizonBlend >= 0.999 ? 'orbital-horizon' : 'ship-chase',
    horizonBlend,
  })
}

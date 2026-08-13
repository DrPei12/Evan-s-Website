import assert from 'node:assert/strict'
import test from 'node:test'

import type { ChaseCameraTarget } from '../../../src/lib/knowledge-space/cameraModel.ts'
import type { FlightBasis } from '../../../src/lib/knowledge-space/flightModel.ts'
import {
  CANDIDATE_PLANET_CAMERA_TUNING,
  composeCandidatePlanetCameraTarget,
} from '../src/space/candidatePlanetCamera.ts'

const BASE_TARGET: ChaseCameraTarget = Object.freeze({
  positionMeters: Object.freeze({ x: 8, y: 6.5, z: 18 }),
  lookAtMeters: Object.freeze({ x: -1.8, y: 0, z: -5 }),
  fovDegrees: 44,
  speedEffect: 0,
})

const BASIS: FlightBasis = Object.freeze({
  forward: Object.freeze({ x: 0, y: 0, z: -1 }),
  right: Object.freeze({ x: 1, y: 0, z: 0 }),
  up: Object.freeze({ x: 0, y: 1, z: 0 }),
})

test('preserves the ordinary chase target while the planet is still a full globe', () => {
  const result = composeCandidatePlanetCameraTarget({
    baseTarget: BASE_TARGET,
    planetCenterMeters: { x: 0, y: 0, z: -9_000_000 },
    planetRadiusMeters: 6_371_000,
    shipBasis: BASIS,
    speedMetersPerSecond: 0,
  })

  assert.equal(result.horizonBlend, 0)
  assert.deepEqual(result.target, BASE_TARGET)
  assert.deepEqual(result.upDirection, { x: 0, y: 1, z: 0 })
})

test('turns a settled low-orbit view toward the physical horizon instead of planet center', () => {
  const radius = 6_371_000
  const altitude = 14_000
  const result = composeCandidatePlanetCameraTarget({
    baseTarget: BASE_TARGET,
    planetCenterMeters: { x: 0, y: 0, z: -(radius + altitude) },
    planetRadiusMeters: radius,
    shipBasis: BASIS,
    speedMetersPerSecond: 0,
  })

  assert.equal(result.horizonBlend, 1)
  assert.equal(result.mode, 'orbital-horizon')
  const cameraDistanceMeters = Math.hypot(
    result.target.positionMeters.x,
    result.target.positionMeters.y,
    result.target.positionMeters.z,
  )
  const projectedVehicleHeightPixels = (
    11 / (2 * cameraDistanceMeters * Math.tan(result.target.fovDegrees * Math.PI / 360))
  ) * 900
  assert.ok(cameraDistanceMeters >= 36)
  assert.ok(cameraDistanceMeters <= 44)
  assert.ok(projectedVehicleHeightPixels >= 220)
  assert.ok(CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraOrbitMeters >= 34)
  assert.ok(CANDIDATE_PLANET_CAMERA_TUNING.horizonCameraOrbitMeters <= 38)
  assert.ok(result.target.positionMeters.y > 18)
  assert.ok(result.target.positionMeters.x > 22)
  assert.ok(result.target.positionMeters.z > 10)
  assert.ok(result.target.lookAtMeters.x > 4)
  assert.ok(result.target.lookAtMeters.z > 5)
  assert.ok(result.upDirection.z > 0.999)
  assert.equal(result.target.fovDegrees, CANDIDATE_PLANET_CAMERA_TUNING.horizonFovDegrees)
  assert.ok(result.target.fovDegrees >= 46 && result.target.fovDegrees <= 52)
})

test('keeps a fast final approach aimed at the target until braking has settled', () => {
  const radius = 6_371_000
  const result = composeCandidatePlanetCameraTarget({
    baseTarget: BASE_TARGET,
    planetCenterMeters: { x: 0, y: 0, z: -(radius + 14_000) },
    planetRadiusMeters: radius,
    shipBasis: BASIS,
    speedMetersPerSecond: CANDIDATE_PLANET_CAMERA_TUNING.horizonDisableSpeedMetersPerSecond,
  })

  assert.equal(result.horizonBlend, 0)
  assert.deepEqual(result.target, BASE_TARGET)
})

test('fails closed on invalid physical inputs', () => {
  assert.throws(
    () => composeCandidatePlanetCameraTarget({
      baseTarget: BASE_TARGET,
      planetCenterMeters: { x: Number.NaN, y: 0, z: -1 },
      planetRadiusMeters: 6_371_000,
      shipBasis: BASIS,
      speedMetersPerSecond: 0,
    }),
    /planetCenterMeters\.x/,
  )
  assert.throws(
    () => composeCandidatePlanetCameraTarget({
      baseTarget: BASE_TARGET,
      planetCenterMeters: { x: 0, y: 0, z: -1 },
      planetRadiusMeters: 0,
      shipBasis: BASIS,
      speedMetersPerSecond: 0,
    }),
    /planetRadiusMeters/,
  )
})

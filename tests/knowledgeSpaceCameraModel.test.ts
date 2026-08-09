import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  computeChaseCameraTarget,
  type ChaseCameraTuning,
} from '../src/lib/knowledge-space/cameraModel.ts'

const tuning = {
  baseDistanceMeters: 12,
  speedDistanceGainMeters: 18,
  heightMeters: 4,
  baseLookAheadMeters: 6,
  speedLookAheadGainMeters: 24,
  minFovDegrees: 44,
  maxFovDegrees: 68,
  speedForMaximumEffectMetersPerSecond: 100,
} satisfies ChaseCameraTuning

const identityBasis = {
  forward: { x: 0, y: 0, z: -1 },
  right: { x: 1, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
}

test('camera target derives chase position look-ahead and bounded FOV from speed', () => {
  const target = computeChaseCameraTarget({
    shipPositionMeters: { x: 10, y: 20, z: 30 },
    shipVelocityMetersPerSecond: { x: 0, y: 0, z: -50 },
    shipBasis: identityBasis,
    tuning,
  })

  assert.deepEqual(target, {
    positionMeters: { x: 10, y: 24, z: 51 },
    lookAtMeters: { x: 10, y: 20, z: 12 },
    fovDegrees: 56,
    speedEffect: 0.5,
  })
  assert.equal(Object.isFrozen(target), true)
  assert.equal(Object.isFrozen(target.positionMeters), true)
  assert.equal(Object.isFrozen(target.lookAtMeters), true)
})

test('camera target follows a rotated semantic ship basis without engine objects', () => {
  const target = computeChaseCameraTarget({
    shipPositionMeters: { x: 5, y: 2, z: -3 },
    shipVelocityMetersPerSecond: { x: 100, y: 0, z: 0 },
    shipBasis: {
      forward: { x: 1, y: 0, z: 0 },
      right: { x: 0, y: 0, z: 1 },
      up: { x: 0, y: 1, z: 0 },
    },
    tuning,
  })

  assert.deepEqual(target, {
    positionMeters: { x: -25, y: 6, z: -3 },
    lookAtMeters: { x: 35, y: 2, z: -3 },
    fovDegrees: 68,
    speedEffect: 1,
  })
})

test('speed effect clamps at both ends and never exceeds the FOV contract', () => {
  const stopped = computeChaseCameraTarget({
    shipPositionMeters: { x: 0, y: 0, z: 0 },
    shipVelocityMetersPerSecond: { x: 0, y: 0, z: 0 },
    shipBasis: identityBasis,
    tuning,
  })
  const fast = computeChaseCameraTarget({
    shipPositionMeters: { x: 0, y: 0, z: 0 },
    shipVelocityMetersPerSecond: { x: 0, y: 0, z: -500 },
    shipBasis: identityBasis,
    tuning,
  })

  assert.equal(stopped.speedEffect, 0)
  assert.equal(stopped.fovDegrees, 44)
  assert.equal(fast.speedEffect, 1)
  assert.equal(fast.fovDegrees, 68)
})

test('invalid transforms basis and tuning fail before returning a camera target', () => {
  const base = {
    shipPositionMeters: { x: 0, y: 0, z: 0 },
    shipVelocityMetersPerSecond: { x: 0, y: 0, z: 0 },
    shipBasis: identityBasis,
    tuning,
  }

  assert.throws(
    () =>
      computeChaseCameraTarget({
        ...base,
        shipPositionMeters: { x: Number.NaN, y: 0, z: 0 },
      }),
    /finite/i
  )
  assert.throws(
    () =>
      computeChaseCameraTarget({
        ...base,
        shipBasis: {
          ...identityBasis,
          forward: { x: 0, y: 0, z: -2 },
        },
      }),
    /unit vector/i
  )
  assert.throws(
    () =>
      computeChaseCameraTarget({
        ...base,
        tuning: { ...tuning, speedForMaximumEffectMetersPerSecond: 0 },
      }),
    /positive/i
  )
  assert.throws(
    () =>
      computeChaseCameraTarget({
        ...base,
        tuning: { ...tuning, minFovDegrees: 80 },
      }),
    /FOV/i
  )
  for (const invalidFov of [
    { minFovDegrees: 43, maxFovDegrees: 68 },
    { minFovDegrees: 44, maxFovDegrees: 69 },
  ]) {
    assert.throws(
      () =>
        computeChaseCameraTarget({
          ...base,
          tuning: { ...tuning, ...invalidFov },
        }),
      /44.*68/i
    )
  }
})

test('camera target does not retain mutable semantic inputs', () => {
  const shipPositionMeters = { x: 10, y: 20, z: 30 }
  const shipVelocityMetersPerSecond = { x: 0, y: 0, z: -50 }
  const mutableTuning = { ...tuning }
  const target = computeChaseCameraTarget({
    shipPositionMeters,
    shipVelocityMetersPerSecond,
    shipBasis: identityBasis,
    tuning: mutableTuning,
  })
  const snapshot = structuredClone(target)

  shipPositionMeters.x = 999
  shipVelocityMetersPerSecond.z = 0
  mutableTuning.maxFovDegrees = 120

  assert.deepEqual(target, snapshot)
})

test('camera model is renderer-neutral pure math', async () => {
  const source = await readFile(
    new URL('../src/lib/knowledge-space/cameraModel.ts', import.meta.url),
    'utf8'
  )

  assert.doesNotMatch(
    source,
    /(?:three|spark|rapier|react|window|document|navigator|renderer|camera\.|canvas|requestAnimationFrame|setAnimationLoop)/i
  )
})

import assert from 'node:assert/strict'
import test from 'node:test'

import { PerspectiveCamera, Vector3 } from 'three/webgpu'

import type { ChaseCameraTarget } from '../../../src/lib/knowledge-space/cameraModel.ts'
import type { FlightInput } from '../../../src/lib/knowledge-space/inputMapping.ts'
import {
  createCandidateFlightView,
  type CandidateFlightViewFrame,
} from '../src/space/candidateFlightView.ts'
import { createCandidateSpaceWorld } from '../src/space/candidateSpaceRuntime.ts'
import {
  CANDIDATE_AI_RESEARCH_POSITION,
} from '../src/space/candidateSpaceRuntime.ts'
import { CANDIDATE_PLANET_RADIUS_METERS } from '../src/space/candidatePlanetVisual.ts'
import type { CandidateFlightState } from '../src/space/candidateFlightSimulation.ts'

const neutralInput: FlightInput = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
})

const parkedTarget: ChaseCameraTarget = Object.freeze({
  positionMeters: Object.freeze({ x: 0, y: 7, z: 19 }),
  lookAtMeters: Object.freeze({ x: 0, y: 0, z: -18 }),
  fovDegrees: 44,
  speedEffect: 0,
})

function frame(
  overrides: Partial<CandidateFlightViewFrame> = {},
): CandidateFlightViewFrame {
  return {
    target: parkedTarget,
    input: neutralInput,
    speedMetersPerSecond: 0,
    deltaSeconds: 1 / 60,
    elapsedSeconds: 0,
    reducedMotion: false,
    ...overrides,
  }
}

test('initializes the chase camera exactly and keeps speed references hidden at rest', () => {
  const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 100000)
  const view = createCandidateFlightView(camera)

  const snapshot = view.update(frame())

  assert.deepEqual(camera.position.toArray(), [0, 7, 19])
  assert.equal(camera.fov, 44)
  assert.equal(snapshot.cameraLagMeters, 0)
  assert.equal(snapshot.speedReferenceStrength, 0)
  assert.equal(view.speedReferences.visible, false)
  view.dispose()
})

test('uses elastic follow and camera roll so steering changes screen composition', () => {
  const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 100000)
  const view = createCandidateFlightView(camera)
  view.update(frame())
  const movingTarget: ChaseCameraTarget = Object.freeze({
    positionMeters: Object.freeze({ x: 24, y: 10, z: -35 }),
    lookAtMeters: Object.freeze({ x: 10, y: 3, z: -80 }),
    fovDegrees: 68,
    speedEffect: 1,
  })

  const snapshot = view.update(frame({
    target: movingTarget,
    input: { ...neutralInput, yaw: 1, strafeX: 0.7 },
    speedMetersPerSecond: 5000,
    deltaSeconds: 0.1,
    elapsedSeconds: 4,
  }))

  assert.notDeepEqual(camera.position.toArray(), [24, 10, -35])
  assert.equal(snapshot.cameraLagMeters > 1, true)
  assert.equal(snapshot.cameraLagMeters <= 9, true)
  assert.equal(Math.abs(snapshot.cameraRollRadians) > 0.01, true)
  assert.equal(camera.fov > 44 && camera.fov < 68, true)
  assert.equal(view.speedReferences.visible, true)
  assert.equal(snapshot.speedReferenceStrength > 0.9, true)
  assert.equal(view.speedReferences.geometry.attributes.position.count, 96)
  assert.equal(view.speedReferences.material.opacity <= 0.28, true)
  view.dispose()
})

test('bounds elastic lag after a coarse deterministic frame so the ship stays composed', () => {
  const camera = new PerspectiveCamera()
  const view = createCandidateFlightView(camera)
  view.update(frame())
  const farTarget: ChaseCameraTarget = Object.freeze({
    positionMeters: Object.freeze({ x: 0, y: 7, z: -1250 }),
    lookAtMeters: Object.freeze({ x: 0, y: 0, z: -1300 }),
    fovDegrees: 68,
    speedEffect: 1,
  })

  const snapshot = view.update(frame({
    target: farTarget,
    speedMetersPerSecond: 5000,
    deltaSeconds: 0.25,
    elapsedSeconds: 0.25,
  }))

  assert.equal(snapshot.cameraLagMeters <= 9, true)
  assert.equal(camera.position.distanceTo(new Vector3(0, 7, -1250)) <= 9, true)
  view.dispose()
})

test('speed reference geometry advances deterministically from elapsed simulation time', () => {
  const cameraA = new PerspectiveCamera()
  const cameraB = new PerspectiveCamera()
  const viewA = createCandidateFlightView(cameraA)
  const viewB = createCandidateFlightView(cameraB)
  const sequence = [
    frame(),
    frame({ speedMetersPerSecond: 3500, elapsedSeconds: 2, deltaSeconds: 0.2 }),
    frame({ speedMetersPerSecond: 3500, elapsedSeconds: 2.5, deltaSeconds: 0.2 }),
  ]

  for (const sample of sequence) {
    assert.deepEqual(viewA.update(sample), viewB.update(sample))
  }

  const positionsA = Array.from(viewA.speedReferences.geometry.attributes.position.array)
  const positionsB = Array.from(viewB.speedReferences.geometry.attributes.position.array)
  assert.deepEqual(positionsA, positionsB)
  assert.equal(new Set(positionsA).size > 20, true)
  viewA.dispose()
  viewB.dispose()
})

test('reduced motion preserves navigation while removing elastic lag and roll', () => {
  const camera = new PerspectiveCamera()
  const view = createCandidateFlightView(camera)
  view.update(frame())
  const nextTarget: ChaseCameraTarget = Object.freeze({
    positionMeters: Object.freeze({ x: 50, y: 12, z: -90 }),
    lookAtMeters: Object.freeze({ x: 0, y: 0, z: -130 }),
    fovDegrees: 60,
    speedEffect: 0.7,
  })

  const snapshot = view.update(frame({
    target: nextTarget,
    input: { ...neutralInput, yaw: 1 },
    speedMetersPerSecond: 3500,
    deltaSeconds: 0.1,
    elapsedSeconds: 3,
    reducedMotion: true,
  }))

  assert.deepEqual(camera.position.toArray(), [50, 12, -90])
  assert.equal(snapshot.cameraLagMeters, 0)
  assert.equal(snapshot.cameraRollRadians, 0)
  assert.equal(snapshot.speedReferenceStrength, 0)
  assert.equal(view.speedReferences.visible, false)
  view.dispose()
})

test('orbital presentation suppresses speed streaks without changing camera response', () => {
  const camera = new PerspectiveCamera()
  const view = createCandidateFlightView(camera)
  view.update(frame())
  const snapshot = view.update(frame({
    target: Object.freeze({ ...parkedTarget, speedEffect: 1 }),
    speedMetersPerSecond: 5_000,
    deltaSeconds: 0.2,
    elapsedSeconds: 2,
    suppressSpeedReferences: true,
  }))

  assert.equal(snapshot.speedReferenceStrength > 0.9, true)
  assert.equal(view.speedReferences.visible, false)
  view.dispose()
})

test('dispose is idempotent and prevents later view updates', () => {
  const view = createCandidateFlightView(new PerspectiveCamera())
  view.update(frame())
  view.dispose()
  view.dispose()

  assert.equal(view.speedReferences.parent, null)
  assert.throws(() => view.update(frame()), /disposed/)
})

test('the real candidate world renders camera-owned motion references from applied input', () => {
  const world = createCandidateSpaceWorld()
  const parkedState: CandidateFlightState = Object.freeze({
    step: 0,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
    velocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    angularVelocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    basis: Object.freeze({
      right: Object.freeze({ x: 1, y: 0, z: 0 }),
      up: Object.freeze({ x: 0, y: 1, z: 0 }),
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
    }),
    speed: 0,
  })
  const movingState: CandidateFlightState = Object.freeze({
    ...parkedState,
    step: 60,
    position: Object.freeze({ x: 18, y: 2, z: -400 }),
    velocity: Object.freeze({ x: 0, y: 0, z: -500_000 }),
    speed: 500_000,
  })
  world.updateCamera(parkedState, neutralInput, 0, 0, false)
  assert.equal(world.camera.position.x, -28)
  const targetGuide = world.scene.getObjectByName('candidate-ai-research-target-guide')
  assert.equal(targetGuide?.parent, world.camera)
  assert.equal(targetGuide?.visible, true)
  assert.equal(targetGuide?.userData.targetEntityId, 'ai-research')
  world.updateCamera(
    movingState,
    { ...neutralInput, thrust: 1, yaw: 0.8 },
    0.1,
    1,
    false,
  )

  const references = world.scene.getObjectByName('candidate-flight-speed-references')
  assert.equal(references?.visible, true)
  assert.equal(references?.parent, world.camera)
  assert.equal(world.camera.parent, world.scene)
  assert.notDeepEqual(world.camera.position.toArray(), [18, 9, -363])
  assert.equal(Math.abs(targetGuide?.position.x ?? 99) <= 1.65, true)
  assert.equal(Math.abs(targetGuide?.position.y ?? 99) <= 0.92, true)
  world.dispose()
})

test('keeps stars behind the planetary limb and preserves the ship in orbital-horizon framing', () => {
  const world = createCandidateSpaceWorld()
  const stars = world.scene.getObjectByName('candidate-space-seeded-stars') as {
    geometry: { attributes: { position: { array: ArrayLike<number> } } }
  }
  const starPositions = stars.geometry.attributes.position.array
  let minimumStarDistance = Number.POSITIVE_INFINITY
  for (let index = 0; index < starPositions.length; index += 3) {
    minimumStarDistance = Math.min(
      minimumStarDistance,
      Math.hypot(
        starPositions[index]!,
        starPositions[index + 1]!,
        starPositions[index + 2]!,
      ),
    )
  }
  assert.ok(minimumStarDistance >= 80_000_000)

  const altitudeMeters = 15_000
  world.updateFloatingOrigin({
    x: 0,
    y: 0,
    z: CANDIDATE_AI_RESEARCH_POSITION.z
      + CANDIDATE_PLANET_RADIUS_METERS
      + altitudeMeters,
  })
  world.applyPlanetPresentation({
    current: 'near',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 0, sphere: 0, atmosphere: 0, near: 1 },
  }, true)
  const parkedState: CandidateFlightState = Object.freeze({
    step: 0,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
    velocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    angularVelocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    basis: Object.freeze({
      right: Object.freeze({ x: 1, y: 0, z: 0 }),
      up: Object.freeze({ x: 0, y: 1, z: 0 }),
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
    }),
    speed: 0,
  })
  world.updateCamera(parkedState, neutralInput, 0, 0, true)
  const shipProjection = new Vector3(0, 0, 0).project(world.camera)
  assert.ok(Math.abs(shipProjection.x) < 0.88)
  assert.ok(Math.abs(shipProjection.y) < 0.78)
  assert.equal(
    world.scene.getObjectByName('candidate-ai-research-target-guide')?.visible,
    false,
  )
  world.dispose()
})

test('retires the navigation reticle once the authored full globe is visually resident', () => {
  const world = createCandidateSpaceWorld()
  const parkedState: CandidateFlightState = Object.freeze({
    step: 0,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
    velocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    angularVelocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    basis: Object.freeze({
      right: Object.freeze({ x: 1, y: 0, z: 0 }),
      up: Object.freeze({ x: 0, y: 1, z: 0 }),
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
    }),
    speed: 0,
  })

  world.applyPlanetPresentation({
    current: 'atmosphere',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 0, sphere: 0, atmosphere: 1, near: 0 },
  }, false)
  world.updateCamera(parkedState, neutralInput, 0, 0, true)

  assert.equal(
    world.scene.getObjectByName('candidate-ai-research-target-guide')?.visible,
    false,
  )
  world.dispose()
})

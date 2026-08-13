import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicNodeMaterial,
  LineSegments,
  PerspectiveCamera,
  Vector3,
} from 'three/webgpu'

import type { ChaseCameraTarget } from '../../../../src/lib/knowledge-space/cameraModel.ts'
import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'

const SPEED_REFERENCE_COUNT = 48
const SPEED_REFERENCE_DEPTH_METERS = 74
const CAMERA_POSITION_RESPONSE_PER_SECOND = 4.2
const CAMERA_LOOK_RESPONSE_PER_SECOND = 7.5
const CAMERA_FOV_RESPONSE_PER_SECOND = 4.8
const CAMERA_ROLL_RESPONSE_PER_SECOND = 9
const SPEED_REFERENCE_RESPONSE_PER_SECOND = 30
const MAX_CAMERA_ROLL_RADIANS = 0.035
const MAX_CAMERA_POSITION_LAG_METERS = 9
const MAX_CAMERA_LOOK_LAG_METERS = 7

export type CandidateFlightViewFrame = Readonly<{
  target: ChaseCameraTarget
  input: FlightInput
  speedMetersPerSecond: number
  deltaSeconds: number
  elapsedSeconds: number
  reducedMotion: boolean
  suppressSpeedReferences?: boolean
}>

export type CandidateFlightViewSnapshot = Readonly<{
  cameraLagMeters: number
  cameraRollRadians: number
  speedReferenceStrength: number
}>

export type CandidateFlightView = Readonly<{
  speedReferences: LineSegments<BufferGeometry, LineBasicNodeMaterial>
  update(frame: CandidateFlightViewFrame): CandidateFlightViewSnapshot
  dispose(): void
}>

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function responseAlpha(deltaSeconds: number, response: number): number {
  return 1 - Math.exp(-response * deltaSeconds)
}

function assertFiniteNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be finite and non-negative`)
  }
}

function assertTarget(target: ChaseCameraTarget): void {
  for (const [name, vector] of [
    ['positionMeters', target.positionMeters],
    ['lookAtMeters', target.lookAtMeters],
  ] as const) {
    for (const axis of ['x', 'y', 'z'] as const) {
      if (!Number.isFinite(vector[axis])) {
        throw new RangeError(`target.${name}.${axis} must be finite`)
      }
    }
  }
  if (!Number.isFinite(target.fovDegrees) || target.fovDegrees <= 0) {
    throw new RangeError('target.fovDegrees must be finite and positive')
  }
  if (!Number.isFinite(target.speedEffect) || target.speedEffect < 0 || target.speedEffect > 1) {
    throw new RangeError('target.speedEffect must be between zero and one')
  }
}

function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor
}

export function createCandidateFlightView(camera: PerspectiveCamera): CandidateFlightView {
  if (!(camera instanceof PerspectiveCamera)) {
    throw new TypeError('Candidate flight view requires a PerspectiveCamera.')
  }

  const geometry = new BufferGeometry()
  const positionAttribute = new Float32BufferAttribute(
    new Float32Array(SPEED_REFERENCE_COUNT * 2 * 3),
    3,
  )
  geometry.setAttribute('position', positionAttribute)
  const positions = positionAttribute.array as Float32Array
  const material = new LineBasicNodeMaterial({
    color: 0xa9ddff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: false,
  })
  material.userData.materialSource = 'procedural-candidate-flight-effect'
  const speedReferences = new LineSegments(geometry, material)
  speedReferences.name = 'candidate-flight-speed-references'
  speedReferences.frustumCulled = false
  speedReferences.renderOrder = 20
  speedReferences.visible = false
  camera.add(speedReferences)

  const random = seededRandom(0x4252554e)
  const seeds = Array.from({ length: SPEED_REFERENCE_COUNT }, () => Object.freeze({
    x: (random() * 2 - 1) * 7.5,
    y: (random() * 2 - 1) * 4.5,
    phase: random(),
    travel: 0.62 + random() * 0.76,
  }))

  const smoothedPosition = new Vector3()
  const smoothedLookAt = new Vector3()
  const desiredPosition = new Vector3()
  const desiredLookAt = new Vector3()
  const lagScratch = new Vector3()
  let initialized = false
  let disposed = false
  let cameraRollRadians = 0
  let speedReferenceStrength = 0

  const updateSpeedReferences = (elapsedSeconds: number): void => {
    const travelDistance = 3 + speedReferenceStrength * 8
    const streakLength = 0.15 + speedReferenceStrength * 2.15
    for (let index = 0; index < seeds.length; index += 1) {
      const seed = seeds[index]!
      const phase = positiveModulo(
        seed.phase - elapsedSeconds * seed.travel * travelDistance * 0.16,
        1,
      )
      const depth = 8 + phase * SPEED_REFERENCE_DEPTH_METERS
      const spread = 0.48 + phase * 0.54
      const offset = index * 6
      positions[offset] = seed.x * spread
      positions[offset + 1] = seed.y * spread
      positions[offset + 2] = -depth
      positions[offset + 3] = seed.x * (spread + speedReferenceStrength * 0.035)
      positions[offset + 4] = seed.y * (spread + speedReferenceStrength * 0.035)
      positions[offset + 5] = -depth - streakLength
    }
    geometry.attributes.position.needsUpdate = true
  }

  const update = (frame: CandidateFlightViewFrame): CandidateFlightViewSnapshot => {
    if (disposed) throw new Error('Candidate flight view is disposed.')
    assertTarget(frame.target)
    assertFiniteNonNegative('speedMetersPerSecond', frame.speedMetersPerSecond)
    assertFiniteNonNegative('deltaSeconds', frame.deltaSeconds)
    assertFiniteNonNegative('elapsedSeconds', frame.elapsedSeconds)
    if (typeof frame.reducedMotion !== 'boolean') {
      throw new TypeError('reducedMotion must be a boolean')
    }

    desiredPosition.set(
      frame.target.positionMeters.x,
      frame.target.positionMeters.y,
      frame.target.positionMeters.z,
    )
    desiredLookAt.set(
      frame.target.lookAtMeters.x,
      frame.target.lookAtMeters.y,
      frame.target.lookAtMeters.z,
    )

    if (!initialized || frame.reducedMotion) {
      initialized = true
      smoothedPosition.copy(desiredPosition)
      smoothedLookAt.copy(desiredLookAt)
      camera.fov = frame.target.fovDegrees
      cameraRollRadians = 0
      speedReferenceStrength = 0
    } else {
      smoothedPosition.lerp(
        desiredPosition,
        responseAlpha(frame.deltaSeconds, CAMERA_POSITION_RESPONSE_PER_SECOND),
      )
      smoothedLookAt.lerp(
        desiredLookAt,
        responseAlpha(frame.deltaSeconds, CAMERA_LOOK_RESPONSE_PER_SECOND),
      )
      lagScratch.copy(smoothedPosition).sub(desiredPosition)
      if (lagScratch.length() > MAX_CAMERA_POSITION_LAG_METERS) {
        smoothedPosition.copy(desiredPosition).add(
          lagScratch.setLength(MAX_CAMERA_POSITION_LAG_METERS),
        )
      }
      lagScratch.copy(smoothedLookAt).sub(desiredLookAt)
      if (lagScratch.length() > MAX_CAMERA_LOOK_LAG_METERS) {
        smoothedLookAt.copy(desiredLookAt).add(
          lagScratch.setLength(MAX_CAMERA_LOOK_LAG_METERS),
        )
      }
      camera.fov += (frame.target.fovDegrees - camera.fov)
        * responseAlpha(frame.deltaSeconds, CAMERA_FOV_RESPONSE_PER_SECOND)
      const targetRoll = (
        -frame.input.yaw * MAX_CAMERA_ROLL_RADIANS
        - frame.input.strafeX * MAX_CAMERA_ROLL_RADIANS * 0.42
      )
      cameraRollRadians += (targetRoll - cameraRollRadians)
        * responseAlpha(frame.deltaSeconds, CAMERA_ROLL_RESPONSE_PER_SECOND)
      speedReferenceStrength += (
        frame.target.speedEffect - speedReferenceStrength
      ) * responseAlpha(frame.deltaSeconds, SPEED_REFERENCE_RESPONSE_PER_SECOND)
    }

    camera.position.copy(smoothedPosition)
    camera.lookAt(smoothedLookAt)
    camera.rotateZ(cameraRollRadians)
    camera.updateProjectionMatrix()

    speedReferences.visible = speedReferenceStrength > 0.025
      && frame.suppressSpeedReferences !== true
    material.opacity = Math.min(0.28, speedReferenceStrength * 0.28)
    updateSpeedReferences(frame.elapsedSeconds)

    return Object.freeze({
      cameraLagMeters: frame.reducedMotion
        ? 0
        : smoothedPosition.distanceTo(desiredPosition),
      cameraRollRadians: cameraRollRadians === 0 ? 0 : cameraRollRadians,
      speedReferenceStrength: speedReferenceStrength === 0 ? 0 : speedReferenceStrength,
    })
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true
    speedReferences.removeFromParent()
    geometry.dispose()
    material.dispose()
  }

  return Object.freeze({ speedReferences, update, dispose })
}

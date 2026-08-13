import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import type { Vec3 } from '../../../../src/lib/knowledge-space/vectorMath.ts'
import type { CandidateFlightState } from './candidateFlightSimulation.ts'

export const CANDIDATE_ASSISTED_FLIGHT_TUNING = Object.freeze({
  normalCruiseSpeed: 80_000,
  boostCruiseSpeed: 350_000,
  minimumApproachSpeed: 120,
  approachDeceleration: 30_000,
  stoppingSafetyFactor: 0.72,
  surfaceSafetyMargin: 250,
  pitchRateRadiansPerSecond: 1.1,
  yawRateRadiansPerSecond: 1.35,
  rollRateRadiansPerSecond: 0.9,
  rollLevelStrength: 0.85,
  lateralDampingSpeed: 10_000,
})

export type CandidateAssistedFlightResult = Readonly<{
  mode: 'arcade-assisted'
  input: FlightInput
  surfaceAltitudeMeters: number
  speedLimitMetersPerSecond: number
  stoppingDistanceMeters: number
  collisionAvoidanceActive: boolean
}>

export class CandidateManualSteeringLatch {
  private yaw = 0
  private pitch = 0

  sample(rawInput: FlightInput, deltaSeconds: number): FlightInput {
    validateInput(rawInput)
    finite('deltaSeconds', deltaSeconds)
    if (deltaSeconds < 0) throw new RangeError('deltaSeconds must be non-negative.')
    const boundedDelta = Math.min(deltaSeconds, 0.25)
    const steeringResponse = 1 - Math.exp(-22 * boundedDelta)
    const retention = Math.exp(-1.35 * boundedDelta)
    this.yaw = Math.abs(rawInput.yaw) > 1e-6
      ? this.yaw + (rawInput.yaw - this.yaw) * steeringResponse
      : this.yaw * retention
    this.pitch = Math.abs(rawInput.pitch) > 1e-6
      ? this.pitch + (rawInput.pitch - this.pitch) * steeringResponse
      : this.pitch * retention
    if (Math.abs(this.yaw) < 1e-4) this.yaw = 0
    if (Math.abs(this.pitch) < 1e-4) this.pitch = 0
    return Object.freeze({
      ...rawInput,
      yaw: this.yaw,
      pitch: this.pitch,
      roll: 0,
    })
  }

  reset(): void {
    this.yaw = 0
    this.pitch = 0
  }
}

type CandidateAssistedFlightOptions = Readonly<{
  rawInput: FlightInput
  state: CandidateFlightState
  targetCenter: Vec3
  planetRadius: number
}>

function finite(label: string, value: number): number {
  if (!Number.isFinite(value)) throw new RangeError(`${label} must be finite.`)
  return value
}

function finiteVector(label: string, vector: Vec3): void {
  finite(`${label}.x`, vector.x)
  finite(`${label}.y`, vector.y)
  finite(`${label}.z`, vector.z)
}

function clampSigned(value: number): number {
  const result = Math.max(-1, Math.min(1, value))
  return Object.is(result, -0) ? 0 : result
}

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function dot(left: Vec3, right: Vec3): number {
  return left.x * right.x + left.y * right.y + left.z * right.z
}

function subtract(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.x - right.x,
    y: left.y - right.y,
    z: left.z - right.z,
  }
}

function cross(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.y * right.z - left.z * right.y,
    y: left.z * right.x - left.x * right.z,
    z: left.x * right.y - left.y * right.x,
  }
}

function scale(vector: Vec3, scalar: number): Vec3 {
  return { x: vector.x * scalar, y: vector.y * scalar, z: vector.z * scalar }
}

function normalize(vector: Vec3): Vec3 | undefined {
  const magnitude = Math.hypot(vector.x, vector.y, vector.z)
  if (!Number.isFinite(magnitude) || magnitude <= 1e-9) return undefined
  return scale(vector, 1 / magnitude)
}

function validateInput(input: FlightInput): void {
  for (const field of [
    'thrust',
    'strafeX',
    'strafeY',
    'pitch',
    'yaw',
    'roll',
    'brake',
    'boost',
  ] as const) {
    const value = finite(`rawInput.${field}`, input[field])
    if (value < -1 || value > 1 || ((field === 'brake' || field === 'boost') && value < 0)) {
      throw new RangeError(`rawInput.${field} is outside its normalized range.`)
    }
  }
}

function computeRollLevelCommand(state: CandidateFlightState): number {
  const worldUp = { x: 0, y: 1, z: 0 }
  const desiredRight = normalize(cross(state.basis.forward, worldUp))
  if (desiredRight === undefined) {
    const rollRate = dot(state.angularVelocity, scale(state.basis.forward, -1))
    return clampSigned(-rollRate / CANDIDATE_ASSISTED_FLIGHT_TUNING.rollRateRadiansPerSecond)
  }
  const desiredUp = normalize(cross(desiredRight, state.basis.forward))
  if (desiredUp === undefined) return 0
  const rollError = Math.atan2(
    dot(cross(state.basis.up, desiredUp), state.basis.forward),
    dot(state.basis.up, desiredUp),
  )
  const rollRate = dot(state.angularVelocity, scale(state.basis.forward, -1))
  return clampSigned(
    rollError * CANDIDATE_ASSISTED_FLIGHT_TUNING.rollLevelStrength
      - rollRate / CANDIDATE_ASSISTED_FLIGHT_TUNING.rollRateRadiansPerSecond,
  )
}

export function computeCandidateAssistedFlightInput({
  rawInput,
  state,
  targetCenter,
  planetRadius,
}: CandidateAssistedFlightOptions): CandidateAssistedFlightResult {
  validateInput(rawInput)
  finiteVector('state.position', state.position)
  finiteVector('state.velocity', state.velocity)
  finiteVector('state.angularVelocity', state.angularVelocity)
  finiteVector('targetCenter', targetCenter)
  finite('planetRadius', planetRadius)
  if (planetRadius <= 0) throw new RangeError('planetRadius must be positive.')

  const targetOffset = subtract(targetCenter, state.position)
  const centerDistance = Math.hypot(targetOffset.x, targetOffset.y, targetOffset.z)
  const surfaceAltitudeMeters = Math.max(0, centerDistance - planetRadius)
  const directionToTarget = normalize(targetOffset) ?? { x: 0, y: 0, z: 0 }
  const closingSpeed = Math.max(0, dot(state.velocity, directionToTarget))
  const stoppingDistanceMeters =
    (closingSpeed * closingSpeed)
    / (2 * CANDIDATE_ASSISTED_FLIGHT_TUNING.approachDeceleration)
  const usableAltitude = Math.max(
    0,
    surfaceAltitudeMeters - CANDIDATE_ASSISTED_FLIGHT_TUNING.surfaceSafetyMargin,
  )
  const stoppingLimitedSpeed =
    CANDIDATE_ASSISTED_FLIGHT_TUNING.minimumApproachSpeed
    + Math.sqrt(
      2
      * CANDIDATE_ASSISTED_FLIGHT_TUNING.approachDeceleration
      * usableAltitude,
    ) * CANDIDATE_ASSISTED_FLIGHT_TUNING.stoppingSafetyFactor
  const modeCruiseSpeed = rawInput.boost > 0
    ? CANDIDATE_ASSISTED_FLIGHT_TUNING.boostCruiseSpeed
    : CANDIDATE_ASSISTED_FLIGHT_TUNING.normalCruiseSpeed
  const speedLimitMetersPerSecond = Math.min(modeCruiseSpeed, stoppingLimitedSpeed)
  const collisionAvoidanceActive =
    closingSpeed > speedLimitMetersPerSecond
    || stoppingDistanceMeters > usableAltitude

  const pitchRate = dot(state.angularVelocity, state.basis.right)
  const yawRate = dot(state.angularVelocity, state.basis.up)
  const rightSpeed = dot(state.velocity, state.basis.right)
  const upSpeed = dot(state.velocity, state.basis.up)
  const input = Object.freeze({
    thrust:
      collisionAvoidanceActive && rawInput.thrust > 0
        ? 0
        : clampSigned(rawInput.thrust),
    strafeX: clampSigned(
      rawInput.strafeX
        - rightSpeed / CANDIDATE_ASSISTED_FLIGHT_TUNING.lateralDampingSpeed,
    ),
    strafeY: clampSigned(
      rawInput.strafeY
        - upSpeed / CANDIDATE_ASSISTED_FLIGHT_TUNING.lateralDampingSpeed,
    ),
    pitch: clampSigned(
      rawInput.pitch
        - pitchRate / CANDIDATE_ASSISTED_FLIGHT_TUNING.pitchRateRadiansPerSecond,
    ),
    yaw: clampSigned(
      rawInput.yaw
        - yawRate / CANDIDATE_ASSISTED_FLIGHT_TUNING.yawRateRadiansPerSecond,
    ),
    roll: computeRollLevelCommand(state),
    brake: clampUnit(Math.max(rawInput.brake, collisionAvoidanceActive ? 1 : 0)),
    boost: clampUnit(rawInput.boost),
  }) satisfies FlightInput

  return Object.freeze({
    mode: 'arcade-assisted' as const,
    input,
    surfaceAltitudeMeters,
    speedLimitMetersPerSecond,
    stoppingDistanceMeters,
    collisionAvoidanceActive,
  })
}

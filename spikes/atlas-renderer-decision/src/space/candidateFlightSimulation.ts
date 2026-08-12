import {
  computeFlightForces,
  type FlightBasis,
  type FlightForces,
  type FlightTuning,
} from '../../../../src/lib/knowledge-space/flightModel.ts'
import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import type { Vec3 } from '../../../../src/lib/knowledge-space/vectorMath.ts'

export const CANDIDATE_FLIGHT_FIXED_STEP_SECONDS = 1 / 60

export type CandidateOrientation = Readonly<{
  x: number
  y: number
  z: number
  w: number
}>

export type CandidateFlightState = Readonly<{
  step: number
  position: Vec3
  velocity: Vec3
  angularVelocity: Vec3
  orientation: CandidateOrientation
  basis: FlightBasis
  speed: number
}>

export type CandidateTargetSample = Readonly<{
  distanceToTarget: number
  alignmentError: number
  closingSpeed: number
  speed: number
}>

export type CandidateFlightSimulationTuning = FlightTuning & Readonly<{
  mass: number
  angularInertia: number
  boostMultiplier: number
}>

export type CandidateFlightInitialState = Readonly<{
  position?: Vec3
  velocity?: Vec3
  angularVelocity?: Vec3
  orientation?: CandidateOrientation
}>

export type CandidateFlightSimulationOptions = Readonly<{
  input: Readonly<{ read(): FlightInput }>
  tuning: CandidateFlightSimulationTuning
  initialState?: CandidateFlightInitialState
  onReplaceForces?: (forces: FlightForces) => void
  exclusionSphere?: Readonly<{
    center: Vec3
    radius: number
    clearance: number
  }>
}>

const IDENTITY_ORIENTATION: CandidateOrientation = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
  w: 1,
})

const ZERO_VECTOR: Vec3 = Object.freeze({ x: 0, y: 0, z: 0 })
const QUATERNION_TOLERANCE = 1e-9

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be finite.`)
  }
}

function assertFinitePositive(label: string, value: number): void {
  assertFinite(label, value)
  if (value <= 0) {
    throw new RangeError(`${label} must be positive.`)
  }
}

function assertFiniteVector(label: string, value: Vec3): void {
  assertFinite(`${label}.x`, value.x)
  assertFinite(`${label}.y`, value.y)
  assertFinite(`${label}.z`, value.z)
}

function freezeVector(value: Vec3): Vec3 {
  return Object.freeze({ x: value.x, y: value.y, z: value.z })
}

function add(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.x + right.x,
    y: left.y + right.y,
    z: left.z + right.z,
  }
}

function subtract(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.x - right.x,
    y: left.y - right.y,
    z: left.z - right.z,
  }
}

function scale(value: Vec3, scalar: number): Vec3 {
  return {
    x: value.x * scalar,
    y: value.y * scalar,
    z: value.z * scalar,
  }
}

function dot(left: Vec3, right: Vec3): number {
  return left.x * right.x + left.y * right.y + left.z * right.z
}

function length(value: Vec3): number {
  return Math.hypot(value.x, value.y, value.z)
}

function normalize(value: Vec3): Vec3 {
  const magnitude = length(value)
  if (magnitude === 0) return { x: 0, y: 0, z: 0 }
  return scale(value, 1 / magnitude)
}

function resolveExclusionSphere({
  previousPosition,
  proposedPosition,
  proposedVelocity,
  sphere,
}: Readonly<{
  previousPosition: Vec3
  proposedPosition: Vec3
  proposedVelocity: Vec3
  sphere: Readonly<{ center: Vec3; radius: number; clearance: number }>
}>): Readonly<{ position: Vec3; velocity: Vec3 }> {
  const minimumDistance = sphere.radius + sphere.clearance
  const startOffset = subtract(previousPosition, sphere.center)
  const endOffset = subtract(proposedPosition, sphere.center)
  const motion = subtract(proposedPosition, previousPosition)
  const motionLengthSquared = dot(motion, motion)
  let collisionNormal: Vec3 | undefined

  const endDistance = length(endOffset)
  if (endDistance < minimumDistance) {
    collisionNormal = normalize(endDistance > 1e-9 ? endOffset : startOffset)
  } else if (motionLengthSquared > 0 && dot(startOffset, motion) < 0) {
    const b = dot(startOffset, motion)
    const c = dot(startOffset, startOffset) - minimumDistance * minimumDistance
    const discriminant = b * b - motionLengthSquared * c
    if (discriminant >= 0) {
      const time = (-b - Math.sqrt(discriminant)) / motionLengthSquared
      if (time >= 0 && time <= 1) {
        collisionNormal = normalize(add(startOffset, scale(motion, time)))
      }
    }
  }

  if (collisionNormal === undefined || length(collisionNormal) === 0) {
    return { position: proposedPosition, velocity: proposedVelocity }
  }
  const position = add(sphere.center, scale(collisionNormal, minimumDistance))
  const inwardSpeed = dot(proposedVelocity, collisionNormal)
  const velocity = inwardSpeed < 0
    ? subtract(proposedVelocity, scale(collisionNormal, inwardSpeed))
    : proposedVelocity
  return { position, velocity }
}

function preventBrakeReversal(
  previousVelocity: Vec3,
  proposedVelocity: Vec3,
  brake: number,
): Vec3 {
  if (brake === 0) return proposedVelocity
  const previousDirection = normalize(previousVelocity)
  if (length(previousDirection) === 0) return proposedVelocity
  const proposedAlongPrevious = dot(proposedVelocity, previousDirection)
  if (proposedAlongPrevious >= 0) return proposedVelocity
  return subtract(
    proposedVelocity,
    scale(previousDirection, proposedAlongPrevious),
  )
}

function copyOrientation(
  orientation: CandidateOrientation,
): CandidateOrientation {
  const copy = {
    x: orientation.x,
    y: orientation.y,
    z: orientation.z,
    w: orientation.w,
  }
  assertFinite('orientation.x', copy.x)
  assertFinite('orientation.y', copy.y)
  assertFinite('orientation.z', copy.z)
  assertFinite('orientation.w', copy.w)
  const magnitude = Math.hypot(copy.x, copy.y, copy.z, copy.w)
  if (Math.abs(magnitude - 1) > QUATERNION_TOLERANCE) {
    throw new RangeError('orientation must be a unit quaternion.')
  }
  return Object.freeze(copy)
}

function multiplyOrientation(
  left: CandidateOrientation,
  right: CandidateOrientation,
): CandidateOrientation {
  return {
    x:
      left.w * right.x +
      left.x * right.w +
      left.y * right.z -
      left.z * right.y,
    y:
      left.w * right.y -
      left.x * right.z +
      left.y * right.w +
      left.z * right.x,
    z:
      left.w * right.z +
      left.x * right.y -
      left.y * right.x +
      left.z * right.w,
    w:
      left.w * right.w -
      left.x * right.x -
      left.y * right.y -
      left.z * right.z,
  }
}

function normalizeOrientation(
  orientation: CandidateOrientation,
): CandidateOrientation {
  const magnitude = Math.hypot(
    orientation.x,
    orientation.y,
    orientation.z,
    orientation.w,
  )
  assertFinitePositive('integrated orientation magnitude', magnitude)
  return copyOrientation({
    x: orientation.x / magnitude,
    y: orientation.y / magnitude,
    z: orientation.z / magnitude,
    w: orientation.w / magnitude,
  })
}

function integrateOrientation(
  orientation: CandidateOrientation,
  angularVelocity: Vec3,
  deltaSeconds = CANDIDATE_FLIGHT_FIXED_STEP_SECONDS,
): CandidateOrientation {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
    throw new RangeError('orientation deltaSeconds must be finite and non-negative.')
  }
  const angularSpeed = length(angularVelocity)
  assertFinite('integrated angular speed', angularSpeed)
  if (angularSpeed === 0) return copyOrientation(orientation)

  const halfAngle = (angularSpeed * deltaSeconds) / 2
  const sinHalfAngle = Math.sin(halfAngle)
  const axis = scale(angularVelocity, 1 / angularSpeed)
  const worldDelta = {
    x: axis.x * sinHalfAngle,
    y: axis.y * sinHalfAngle,
    z: axis.z * sinHalfAngle,
    w: Math.cos(halfAngle),
  }
  return normalizeOrientation(multiplyOrientation(worldDelta, orientation))
}

function rotateVector(orientation: CandidateOrientation, vector: Vec3): Vec3 {
  const quaternionVector = { x: orientation.x, y: orientation.y, z: orientation.z }
  const uv = {
    x: quaternionVector.y * vector.z - quaternionVector.z * vector.y,
    y: quaternionVector.z * vector.x - quaternionVector.x * vector.z,
    z: quaternionVector.x * vector.y - quaternionVector.y * vector.x,
  }
  const uuv = {
    x: quaternionVector.y * uv.z - quaternionVector.z * uv.y,
    y: quaternionVector.z * uv.x - quaternionVector.x * uv.z,
    z: quaternionVector.x * uv.y - quaternionVector.y * uv.x,
  }
  return add(vector, add(scale(uv, 2 * orientation.w), scale(uuv, 2)))
}

function basisFromOrientation(
  orientation: CandidateOrientation,
): FlightBasis {
  const basis = {
    forward: freezeVector(rotateVector(orientation, { x: 0, y: 0, z: -1 })),
    right: freezeVector(rotateVector(orientation, { x: 1, y: 0, z: 0 })),
    up: freezeVector(rotateVector(orientation, { x: 0, y: 1, z: 0 })),
  }
  return Object.freeze(basis)
}

function freezeState({
  step,
  position,
  velocity,
  angularVelocity,
  orientation,
}: {
  step: number
  position: Vec3
  velocity: Vec3
  angularVelocity: Vec3
  orientation: CandidateOrientation
}): CandidateFlightState {
  if (!Number.isSafeInteger(step) || step < 0) {
    throw new RangeError('step must be a non-negative safe integer.')
  }
  assertFiniteVector('position', position)
  assertFiniteVector('velocity', velocity)
  assertFiniteVector('angularVelocity', angularVelocity)
  const frozenOrientation = copyOrientation(orientation)
  const speed = length(velocity)
  assertFinite('speed', speed)

  return Object.freeze({
    step,
    position: freezeVector(position),
    velocity: freezeVector(velocity),
    angularVelocity: freezeVector(angularVelocity),
    orientation: frozenOrientation,
    basis: basisFromOrientation(frozenOrientation),
    speed,
  })
}

function freezeInput(input: FlightInput): FlightInput {
  return Object.freeze({
    thrust: input.thrust,
    strafeX: input.strafeX,
    strafeY: input.strafeY,
    pitch: input.pitch,
    yaw: input.yaw,
    roll: input.roll,
    brake: input.brake,
    boost: input.boost,
  })
}

function freezeForces(forces: FlightForces): FlightForces {
  return Object.freeze({
    force: freezeVector(forces.force),
    torque: freezeVector(forces.torque),
  })
}

function copyTuning(
  tuning: CandidateFlightSimulationTuning,
): CandidateFlightSimulationTuning {
  const copy = {
    mainThrust: tuning.mainThrust,
    strafeThrust: tuning.strafeThrust,
    torque: tuning.torque,
    linearDamping: tuning.linearDamping,
    angularDamping: tuning.angularDamping,
    brakeForce: tuning.brakeForce,
    mass: tuning.mass,
    angularInertia: tuning.angularInertia,
    boostMultiplier: tuning.boostMultiplier,
  }
  assertFinitePositive('tuning.mass', copy.mass)
  assertFinitePositive('tuning.angularInertia', copy.angularInertia)
  assertFinitePositive('tuning.boostMultiplier', copy.boostMultiplier)
  if (copy.boostMultiplier < 1) {
    throw new RangeError('tuning.boostMultiplier cannot be less than one.')
  }

  computeFlightForces({
    input: neutralFlightInput(),
    velocity: ZERO_VECTOR,
    angularVelocity: ZERO_VECTOR,
    basis: basisFromOrientation(IDENTITY_ORIENTATION),
    tuning: copy,
  })
  return Object.freeze(copy)
}

function neutralFlightInput(): FlightInput {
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

export class CandidateFlightSimulation {
  private readonly input: CandidateFlightSimulationOptions['input']
  private readonly tuning: CandidateFlightSimulationTuning
  private readonly onReplaceForces: (forces: FlightForces) => void
  private readonly exclusionSphere: Readonly<{
    center: Vec3
    radius: number
    clearance: number
  }> | undefined
  private state: CandidateFlightState
  private lastAppliedInput: FlightInput | undefined
  private lastAppliedForces: FlightForces | undefined
  private previousAppliedForces: FlightForces | undefined
  private disposed = false
  private stepInProgress = false

  constructor(options: CandidateFlightSimulationOptions) {
    if (typeof options.input?.read !== 'function') {
      throw new TypeError('input.read must be a function.')
    }
    if (
      options.onReplaceForces !== undefined &&
      typeof options.onReplaceForces !== 'function'
    ) {
      throw new TypeError('onReplaceForces must be a function when provided.')
    }

    this.input = options.input
    this.tuning = copyTuning(options.tuning)
    this.onReplaceForces = options.onReplaceForces ?? (() => undefined)
    if (options.exclusionSphere !== undefined) {
      assertFiniteVector('exclusionSphere.center', options.exclusionSphere.center)
      assertFinitePositive('exclusionSphere.radius', options.exclusionSphere.radius)
      assertFinite('exclusionSphere.clearance', options.exclusionSphere.clearance)
      if (options.exclusionSphere.clearance < 0) {
        throw new RangeError('exclusionSphere.clearance must be non-negative.')
      }
      this.exclusionSphere = Object.freeze({
        center: freezeVector(options.exclusionSphere.center),
        radius: options.exclusionSphere.radius,
        clearance: options.exclusionSphere.clearance,
      })
    }
    this.state = freezeState({
      step: 0,
      position: options.initialState?.position ?? ZERO_VECTOR,
      velocity: options.initialState?.velocity ?? ZERO_VECTOR,
      angularVelocity: options.initialState?.angularVelocity ?? ZERO_VECTOR,
      orientation: options.initialState?.orientation ?? IDENTITY_ORIENTATION,
    })
  }

  getState(): CandidateFlightState {
    this.assertActive('read state')
    return this.state
  }

  getPresentationState(leadSeconds: number): CandidateFlightState {
    this.assertActive('read presentation state')
    if (
      !Number.isFinite(leadSeconds) ||
      leadSeconds < 0 ||
      leadSeconds >= CANDIDATE_FLIGHT_FIXED_STEP_SECONDS + 1e-9
    ) {
      throw new RangeError(
        'presentation leadSeconds must be within one fixed simulation step.',
      )
    }
    return freezeState({
      step: this.state.step,
      position: add(this.state.position, scale(this.state.velocity, leadSeconds)),
      velocity: this.state.velocity,
      angularVelocity: this.state.angularVelocity,
      orientation: integrateOrientation(
        this.state.orientation,
        this.state.angularVelocity,
        leadSeconds,
      ),
    })
  }

  getLastAppliedInput(): FlightInput {
    this.assertActive('read applied input')
    if (this.lastAppliedInput === undefined) {
      throw new Error('Candidate flight simulation has no applied input yet.')
    }
    return this.lastAppliedInput
  }

  getLastAppliedForces(): FlightForces {
    this.assertActive('read applied forces')
    if (this.lastAppliedForces === undefined) {
      throw new Error('Candidate flight simulation has no applied forces yet.')
    }
    return this.lastAppliedForces
  }

  getPreviousAppliedForces(): FlightForces {
    this.assertActive('read previous applied forces')
    if (this.previousAppliedForces === undefined) {
      throw new Error('Candidate flight simulation has no previous applied forces yet.')
    }
    return this.previousAppliedForces
  }

  stepFixed(): CandidateFlightState {
    this.assertActive('step')
    if (this.stepInProgress) {
      throw new Error('Cannot step while a candidate flight step is in progress.')
    }

    this.stepInProgress = true
    try {
      const input = freezeInput(this.input.read())
      const forces = freezeForces(
        computeFlightForces({
          input,
          velocity: this.state.velocity,
          angularVelocity: this.state.angularVelocity,
          basis: this.state.basis,
          tuning: {
            ...this.tuning,
            mainThrust:
              this.tuning.mainThrust
              * (1 + input.boost * (this.tuning.boostMultiplier - 1)),
          },
        }),
      )
      const unconstrainedVelocity = preventBrakeReversal(
        this.state.velocity,
        add(
          this.state.velocity,
          scale(
            forces.force,
            CANDIDATE_FLIGHT_FIXED_STEP_SECONDS / this.tuning.mass,
          ),
        ),
        input.brake,
      )
      const angularVelocity = add(
        this.state.angularVelocity,
        scale(
          forces.torque,
          CANDIDATE_FLIGHT_FIXED_STEP_SECONDS / this.tuning.angularInertia,
        ),
      )
      const unconstrainedPosition = add(
        this.state.position,
        scale(unconstrainedVelocity, CANDIDATE_FLIGHT_FIXED_STEP_SECONDS),
      )
      const constrained = this.exclusionSphere === undefined
        ? { position: unconstrainedPosition, velocity: unconstrainedVelocity }
        : resolveExclusionSphere({
            previousPosition: this.state.position,
            proposedPosition: unconstrainedPosition,
            proposedVelocity: unconstrainedVelocity,
            sphere: this.exclusionSphere,
          })
      const nextState = freezeState({
        step: this.state.step + 1,
        position: constrained.position,
        velocity: constrained.velocity,
        angularVelocity,
        orientation: integrateOrientation(this.state.orientation, angularVelocity),
      })

      this.onReplaceForces(forces)
      this.previousAppliedForces = this.lastAppliedForces
      this.lastAppliedForces = forces
      this.lastAppliedInput = input
      this.state = nextState
      return this.state
    } finally {
      this.stepInProgress = false
    }
  }

  sampleTarget(target: Vec3): CandidateTargetSample {
    this.assertActive('sample target')
    assertFiniteVector('target', target)
    const offset = subtract(target, this.state.position)
    const distanceToTarget = length(offset)
    const direction = normalize(offset)
    const alignmentError = distanceToTarget === 0
      ? 0
      : Math.acos(
          Math.max(-1, Math.min(1, dot(this.state.basis.forward, direction))),
        )
    const closingSpeed = distanceToTarget === 0
      ? 0
      : dot(this.state.velocity, direction)
    assertFinite('target distanceToTarget', distanceToTarget)
    assertFinite('target alignmentError', alignmentError)
    assertFinite('target closingSpeed', closingSpeed)

    return Object.freeze({
      distanceToTarget,
      alignmentError,
      closingSpeed,
      speed: this.state.speed,
    })
  }

  dispose(): void {
    if (this.disposed) return
    if (this.stepInProgress) {
      throw new Error(
        'Cannot dispose candidate flight simulation while a step is in progress.',
      )
    }
    this.disposed = true
  }

  private assertActive(operation: string): void {
    if (this.disposed) {
      throw new Error(`Cannot ${operation} after candidate flight simulation is disposed.`)
    }
  }
}

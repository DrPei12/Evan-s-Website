import {
  computeFlightForces,
  type FlightControlInput,
  type FlightForces,
  type FlightTuning,
} from '../flightModel.ts'
import type { FlightPhysicsPort } from './PhysicsFacade.ts'

export interface FlightControlSource {
  read(): FlightControlInput
}

export type FlightSystemOptions = Readonly<{
  input: FlightControlSource
  physics: FlightPhysicsPort
  tuning: FlightTuning
}>

const TUNING_FIELDS = [
  'mainThrust',
  'strafeThrust',
  'torque',
  'linearDamping',
  'angularDamping',
  'brakeForce',
] as const satisfies readonly (keyof FlightTuning)[]

function copyTuning(tuning: FlightTuning): FlightTuning {
  const copy = {
    mainThrust: tuning.mainThrust,
    strafeThrust: tuning.strafeThrust,
    torque: tuning.torque,
    linearDamping: tuning.linearDamping,
    angularDamping: tuning.angularDamping,
    brakeForce: tuning.brakeForce,
  }

  for (const field of TUNING_FIELDS) {
    if (!Number.isFinite(copy[field]) || copy[field] < 0) {
      throw new RangeError(`tuning.${field} must be finite and non-negative.`)
    }
  }

  return Object.freeze(copy)
}

function freezeForces(forces: FlightForces): FlightForces {
  return Object.freeze({
    force: Object.freeze({ ...forces.force }),
    torque: Object.freeze({ ...forces.torque }),
  })
}

function freezeInput(input: FlightControlInput): FlightControlInput {
  return Object.freeze({
    thrust: input.thrust,
    strafeX: input.strafeX,
    strafeY: input.strafeY,
    pitch: input.pitch,
    yaw: input.yaw,
    roll: input.roll,
    brake: input.brake,
  })
}

export class FlightSystem {
  private readonly input: FlightControlSource
  private readonly physics: FlightPhysicsPort
  private readonly tuning: FlightTuning
  private lastAppliedInput: FlightControlInput | undefined
  private disposed = false
  private updateInProgress = false

  constructor(options: FlightSystemOptions) {
    this.input = options.input
    this.physics = options.physics
    this.tuning = copyTuning(options.tuning)
  }

  update(): FlightForces {
    if (this.disposed) {
      throw new Error('Cannot update FlightSystem after it is disposed.')
    }
    if (this.updateInProgress) {
      throw new Error('Cannot update FlightSystem while an update is in progress.')
    }

    this.updateInProgress = true
    try {
      const input = freezeInput(this.input.read())
      const kinematics = this.physics.readShipKinematics()
      const applied = freezeForces(
        computeFlightForces({
          input,
          velocity: kinematics.velocity,
          angularVelocity: kinematics.angularVelocity,
          basis: kinematics.basis,
          tuning: this.tuning,
        })
      )

      this.physics.replaceShipForces(applied)
      this.lastAppliedInput = input
      return applied
    } finally {
      this.updateInProgress = false
    }
  }

  getLastAppliedInput(): FlightControlInput {
    if (this.disposed) {
      throw new Error('Cannot read FlightSystem applied input after it is disposed.')
    }
    if (this.lastAppliedInput === undefined) {
      throw new Error('FlightSystem has no successfully applied input yet.')
    }
    return this.lastAppliedInput
  }

  dispose(): void {
    if (this.disposed) return
    if (this.updateInProgress) {
      throw new Error('Cannot dispose FlightSystem while an update is in progress.')
    }
    this.disposed = true
  }
}

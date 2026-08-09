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

export class FlightSystem {
  private readonly input: FlightControlSource
  private readonly physics: FlightPhysicsPort
  private readonly tuning: FlightTuning
  private disposed = false

  constructor(options: FlightSystemOptions) {
    this.input = options.input
    this.physics = options.physics
    this.tuning = copyTuning(options.tuning)
  }

  update(): FlightForces {
    if (this.disposed) {
      throw new Error('Cannot update FlightSystem after it is disposed.')
    }

    const input = this.input.read()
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
    return applied
  }

  dispose(): void {
    this.disposed = true
  }
}

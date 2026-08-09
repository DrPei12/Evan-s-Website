import type {
  FlightBasis,
  FlightForces,
} from '../flightModel.ts'
import type { Vec3 } from '../vectorMath.ts'

export const SPACE_FIXED_STEP_SECONDS = 1 / 60

export type ShipKinematics = Readonly<{
  velocity: Vec3
  angularVelocity: Vec3
  basis: FlightBasis
}>

export interface FlightPhysicsPort {
  readShipKinematics(): ShipKinematics
  replaceShipForces(forces: FlightForces): void
}

export interface PhysicsFacade extends FlightPhysicsPort {
  stepFixed(): void
  dispose(): void
}

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import * as runtimeCore from '../src/lib/knowledge-space/runtime/index.ts'
import {
  FlightSystem,
  type FlightControlSource,
} from '../src/lib/knowledge-space/runtime/FlightSystem.ts'
import {
  SPACE_FIXED_STEP_SECONDS,
  type FlightPhysicsPort,
  type PhysicsFacade,
  type ShipKinematics,
} from '../src/lib/knowledge-space/runtime/PhysicsFacade.ts'
import type {
  FlightControlInput,
  FlightForces,
  FlightTuning,
} from '../src/lib/knowledge-space/flightModel.ts'

const identityKinematics = {
  velocity: { x: 0, y: 0, z: 0 },
  angularVelocity: { x: 0, y: 0, z: 0 },
  basis: {
    forward: { x: 0, y: 0, z: -1 },
    right: { x: 1, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
  },
} satisfies ShipKinematics

const neutralInput = {
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
} satisfies FlightControlInput

const tuning = {
  mainThrust: 10,
  strafeThrust: 4,
  torque: 8,
  linearDamping: 0,
  angularDamping: 0,
  brakeForce: 20,
} satisfies FlightTuning

test('physics facade exposes one fixed-step renderer-neutral contract', () => {
  const facade = {
    readShipKinematics: () => identityKinematics,
    replaceShipForces: () => undefined,
    stepFixed: () => undefined,
    dispose: () => undefined,
  } satisfies PhysicsFacade

  assert.equal(SPACE_FIXED_STEP_SECONDS, 1 / 60)
  assert.equal(runtimeCore.SPACE_FIXED_STEP_SECONDS, SPACE_FIXED_STEP_SECONDS)
  assert.deepEqual(facade.readShipKinematics(), identityKinematics)
})

test('flight update samples once and replaces immutable rotated-basis forces', () => {
  let inputReads = 0
  let kinematicsReads = 0
  const replacements: FlightForces[] = []
  const input = {
    read: () => {
      inputReads += 1
      return {
        ...neutralInput,
        thrust: 1,
        strafeX: 0.5,
        strafeY: -0.25,
        pitch: 0.25,
        yaw: -0.5,
        roll: 0.75,
      }
    },
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => {
      kinematicsReads += 1
      return {
        ...identityKinematics,
        basis: {
          forward: { x: -1, y: 0, z: 0 },
          right: { x: 0, y: 0, z: -1 },
          up: { x: 0, y: 1, z: 0 },
        },
      }
    },
    replaceShipForces: (forces) => {
      replacements.push(forces)
    },
  } satisfies FlightPhysicsPort
  const flight = new FlightSystem({ input, physics, tuning })

  const applied = flight.update()

  assert.equal(inputReads, 1)
  assert.equal(kinematicsReads, 1)
  assert.equal(replacements.length, 1)
  assert.equal(replacements[0], applied)
  assert.deepEqual(applied, {
    force: { x: -10, y: -1, z: -2 },
    torque: { x: 6, y: -4, z: -2 },
  })
  assert.equal(Object.isFrozen(applied), true)
  assert.equal(Object.isFrozen(applied.force), true)
  assert.equal(Object.isFrozen(applied.torque), true)
})

test('flight exposes the frozen input from its last successful force replacement', () => {
  const sampledInput = { ...neutralInput, yaw: -0.5 }
  const input = {
    read: () => sampledInput,
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => identityKinematics,
    replaceShipForces: () => undefined,
  } satisfies FlightPhysicsPort
  const flight = new FlightSystem({ input, physics, tuning })

  assert.throws(() => flight.getLastAppliedInput(), /applied input/i)

  flight.update()
  sampledInput.yaw = 1

  assert.deepEqual(flight.getLastAppliedInput(), {
    ...neutralInput,
    yaw: -0.5,
  })
  assert.equal(Object.isFrozen(flight.getLastAppliedInput()), true)
})

test('last applied input is a transactional sample across physics callbacks and disposal', () => {
  let sampledInput: FlightControlInput = { ...neutralInput, yaw: -0.5 }
  let replacements = 0
  const flight = new FlightSystem({
    input: {
      read: () => sampledInput,
    },
    physics: {
      readShipKinematics: () => identityKinematics,
      replaceShipForces: () => {
        replacements += 1
        if (replacements === 1) {
          ;(sampledInput as { yaw: number }).yaw = 1
          return
        }
        throw new Error('synthetic replacement failure')
      },
    },
    tuning,
  })

  flight.update()
  assert.equal(flight.getLastAppliedInput().yaw, -0.5)

  sampledInput = { ...neutralInput, yaw: 0.75 }
  assert.throws(() => flight.update(), /replacement failure/i)
  assert.equal(flight.getLastAppliedInput().yaw, -0.5)

  flight.dispose()
  assert.throws(() => flight.getLastAppliedInput(), /disposed/i)
})

test('flight rejects a reentrant update before force and input ordering can diverge', () => {
  let inputReads = 0
  let replacementCalls = 0
  let reentrantError: unknown
  let attemptReentry = true
  const flight = new FlightSystem({
    input: {
      read: () => {
        inputReads += 1
        return { ...neutralInput, yaw: inputReads / 10 }
      },
    },
    physics: {
      readShipKinematics: () => identityKinematics,
      replaceShipForces: () => {
        replacementCalls += 1
        if (!attemptReentry) return
        attemptReentry = false
        try {
          flight.update()
        } catch (error) {
          reentrantError = error
        }
      },
    },
    tuning,
  })

  flight.update()

  assert.match(String(reentrantError), /update.*progress|reentran/i)
  assert.equal(inputReads, 1)
  assert.equal(replacementCalls, 1)
  assert.equal(flight.getLastAppliedInput().yaw, 0.1)
})

test('flight rejects disposal from an injected callback without half-disposing an update', () => {
  let disposalError: unknown
  const flight = new FlightSystem({
    input: {
      read: () => {
        try {
          flight.dispose()
        } catch (error) {
          disposalError = error
        }
        return neutralInput
      },
    },
    physics: {
      readShipKinematics: () => identityKinematics,
      replaceShipForces: () => undefined,
    },
    tuning,
  })

  flight.update()

  assert.match(String(disposalError), /update.*progress|reentran/i)
  assert.deepEqual(flight.getLastAppliedInput(), neutralInput)
  flight.dispose()
  assert.throws(() => flight.update(), /disposed/i)
})

test('flight construction validates and snapshots tuning before runtime work', () => {
  let inputReads = 0
  let kinematicsReads = 0
  let replacements = 0
  const input = {
    read: () => {
      inputReads += 1
      return { ...neutralInput, thrust: 1 }
    },
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => {
      kinematicsReads += 1
      return identityKinematics
    },
    replaceShipForces: () => {
      replacements += 1
    },
  } satisfies FlightPhysicsPort

  const invalidTunings: Array<[keyof FlightTuning, number]> = [
    ['mainThrust', Number.NaN],
    ['strafeThrust', Number.POSITIVE_INFINITY],
    ['torque', Number.NEGATIVE_INFINITY],
    ['linearDamping', -0.01],
    ['angularDamping', -0.01],
    ['brakeForce', -0.01],
  ]
  for (const [field, value] of invalidTunings) {
    assert.throws(
      () =>
        new FlightSystem({
          input,
          physics,
          tuning: { ...tuning, [field]: value },
        }),
      new RegExp(`tuning\\.${field}`, 'i')
    )
  }
  assert.equal(inputReads, 0)
  assert.equal(kinematicsReads, 0)
  assert.equal(replacements, 0)

  const callerOwnedTuning = { ...tuning }
  const flight = new FlightSystem({
    input,
    physics,
    tuning: callerOwnedTuning,
  })
  callerOwnedTuning.mainThrust = 999

  assert.deepEqual(flight.update().force, { x: 0, y: 0, z: -10 })
})

test('flight disposal is isolated, idempotent, and rejects later updates', () => {
  let inputReads = 0
  let kinematicsReads = 0
  let replacements = 0
  let fixedSteps = 0
  let physicsDisposals = 0
  const input = {
    read: () => {
      inputReads += 1
      return neutralInput
    },
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => {
      kinematicsReads += 1
      return identityKinematics
    },
    replaceShipForces: () => {
      replacements += 1
    },
    stepFixed: () => {
      fixedSteps += 1
    },
    dispose: () => {
      physicsDisposals += 1
    },
  } satisfies PhysicsFacade
  const flight = new FlightSystem({ input, physics, tuning })

  flight.update()
  flight.dispose()
  flight.dispose()

  assert.equal(inputReads, 1)
  assert.equal(kinematicsReads, 1)
  assert.equal(replacements, 1)
  assert.equal(fixedSteps, 0)
  assert.equal(physicsDisposals, 0)
  assert.throws(() => flight.update(), /disposed/i)
  assert.equal(inputReads, 1)
  assert.equal(kinematicsReads, 1)
  assert.equal(replacements, 1)
})

test('consecutive updates replace ship forces instead of accumulating them', () => {
  let sampledInput: FlightControlInput = { ...neutralInput, thrust: 1 }
  let activeForces: FlightForces | undefined
  const replacements: FlightForces[] = []
  const input = {
    read: () => sampledInput,
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => identityKinematics,
    replaceShipForces: (forces) => {
      activeForces = forces
      replacements.push(forces)
    },
  } satisfies FlightPhysicsPort
  const flight = new FlightSystem({ input, physics, tuning })

  const first = flight.update()
  sampledInput = { ...neutralInput, thrust: -0.5 }
  const second = flight.update()

  assert.equal(replacements.length, 2)
  assert.equal(replacements[0], first)
  assert.equal(replacements[1], second)
  assert.equal(activeForces, second)
  assert.deepEqual(first.force, { x: 0, y: 0, z: -10 })
  assert.deepEqual(second.force, { x: 0, y: 0, z: 5 })
})

test('invalid input or kinematics fails before replacing applied forces', () => {
  let sampledInput: FlightControlInput = neutralInput
  let sampledKinematics: ShipKinematics = identityKinematics
  let inputReads = 0
  let kinematicsReads = 0
  const replacements: FlightForces[] = []
  const input = {
    read: () => {
      inputReads += 1
      return sampledInput
    },
  } satisfies FlightControlSource
  const physics = {
    readShipKinematics: () => {
      kinematicsReads += 1
      return sampledKinematics
    },
    replaceShipForces: (forces) => {
      replacements.push(forces)
    },
  } satisfies FlightPhysicsPort
  const flight = new FlightSystem({ input, physics, tuning })
  const previouslyApplied = flight.update()

  sampledInput = { ...neutralInput, yaw: Number.NaN }
  assert.throws(() => flight.update(), /input\.yaw/i)
  assert.equal(replacements.length, 1)
  assert.equal(replacements[0], previouslyApplied)

  sampledInput = neutralInput
  sampledKinematics = {
    ...identityKinematics,
    angularVelocity: { x: 0, y: Number.POSITIVE_INFINITY, z: 0 },
  }
  assert.throws(() => flight.update(), /angularVelocity\.y/i)
  assert.equal(replacements.length, 1)
  assert.equal(replacements[0], previouslyApplied)
  assert.equal(inputReads, 3)
  assert.equal(kinematicsReads, 3)
})

test('flight system is exported and isolated from lifecycle or backend wiring', async () => {
  assert.equal(runtimeCore.FlightSystem, FlightSystem)

  const sources = await Promise.all(
    [
      '../src/lib/knowledge-space/runtime/PhysicsFacade.ts',
      '../src/lib/knowledge-space/runtime/FlightSystem.ts',
    ].map((path) => readFile(new URL(path, import.meta.url), 'utf8'))
  )

  assert.doesNotMatch(
    sources.join('\n'),
    /\b(?:autopilot|FramePipeline|window|document|navigator|HTMLElement|HTMLCanvasElement|requestAnimationFrame|three|spark|rapier|react|backend)\b/i
  )
})

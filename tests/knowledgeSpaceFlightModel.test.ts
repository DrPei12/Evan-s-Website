import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  add,
  length,
  negate,
  normalize,
  scale,
} from '../src/lib/knowledge-space/vectorMath.ts'
import {
  computeFlightForces,
  type FlightForceInput,
} from '../src/lib/knowledge-space/flightModel.ts'

const baseState = {
  input: {
    thrust: 0,
    strafeX: 0,
    strafeY: 0,
    pitch: 0,
    yaw: 0,
    roll: 0,
    brake: 0,
  },
  velocity: { x: 0, y: 0, z: 0 },
  angularVelocity: { x: 0, y: 0, z: 0 },
  basis: {
    forward: { x: 0, y: 0, z: -1 },
    right: { x: 1, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
  },
  tuning: {
    mainThrust: 180,
    strafeThrust: 90,
    torque: 48,
    linearDamping: 4,
    angularDamping: 5,
    brakeForce: 260,
  },
} satisfies FlightForceInput

test('vector operations return deterministic renderer-neutral values', () => {
  const vector = { x: 0, y: 3, z: 4 }

  assert.deepEqual(add(vector, { x: 2, y: -1, z: 1 }), {
    x: 2,
    y: 2,
    z: 5,
  })
  assert.deepEqual(scale(vector, 2), { x: 0, y: 6, z: 8 })
  assert.deepEqual(negate(vector), { x: -0, y: -3, z: -4 })
  assert.equal(length(vector), 5)
  assert.deepEqual(normalize(vector), { x: 0, y: 0.6, z: 0.8 })
})

test('translation force follows forward, right, and up basis vectors', () => {
  const result = computeFlightForces({
    ...baseState,
    input: {
      ...baseState.input,
      thrust: 1,
      strafeX: 0.5,
      strafeY: -1,
    },
  })

  assert.deepEqual(result.force, { x: 45, y: -90, z: -180 })
})

test('linear damping opposes drift and braking increases opposition', () => {
  const drifting = {
    ...baseState,
    velocity: { x: 10, y: -2, z: 0 },
  }

  const coast = computeFlightForces(drifting)
  const braking = computeFlightForces({
    ...drifting,
    input: { ...drifting.input, brake: 1 },
  })

  assert.deepEqual(coast.force, { x: -40, y: 8, z: 0 })
  assert.deepEqual(braking.force, { x: -2640, y: 528, z: 0 })
})

test('pitch, yaw, and roll map to x, y, and z torque axes', () => {
  const result = computeFlightForces({
    ...baseState,
    input: {
      ...baseState.input,
      pitch: 0.5,
      yaw: -0.25,
      roll: 1,
    },
  })

  assert.deepEqual(result.torque, { x: 24, y: -12, z: 48 })
})

test('control torque follows a rotated orthonormal ship basis in world space', () => {
  const result = computeFlightForces({
    ...baseState,
    input: {
      ...baseState.input,
      pitch: 1,
      yaw: 0.5,
      roll: -0.25,
    },
    basis: {
      forward: { x: -1, y: 0, z: 0 },
      right: { x: 0, y: 0, z: -1 },
      up: { x: 0, y: 1, z: 0 },
    },
  })

  assert.deepEqual(result.torque, { x: -12, y: 24, z: -48 })
})

test('angular damping opposes angular velocity on every axis', () => {
  const result = computeFlightForces({
    ...baseState,
    angularVelocity: { x: 2, y: -3, z: 4 },
  })

  assert.deepEqual(result.torque, { x: -10, y: 15, z: -20 })
})

test('normalizing the zero vector is finite and safe', () => {
  const result = normalize({ x: 0, y: 0, z: 0 })

  assert.deepEqual(result, { x: 0, y: 0, z: 0 })
  assert.equal(Object.values(result).every(Number.isFinite), true)
})

test('braking at zero velocity stays finite and adds no force', () => {
  const result = computeFlightForces({
    ...baseState,
    input: { ...baseState.input, brake: 1 },
  })

  assert.deepEqual(result.force, { x: 0, y: 0, z: 0 })
  assert.equal(Object.values(result.force).every(Number.isFinite), true)
})

test('control inputs must be finite and inside their physical ranges', () => {
  const invalidControls: Array<
    [keyof FlightForceInput['input'], number]
  > = [
    ['thrust', Number.NaN],
    ['strafeX', Number.POSITIVE_INFINITY],
    ['pitch', Number.NEGATIVE_INFINITY],
    ['yaw', 1.01],
    ['roll', -1.01],
    ['brake', -0.01],
    ['brake', 1.01],
  ]

  for (const [field, value] of invalidControls) {
    assert.throws(
      () =>
        computeFlightForces({
          ...baseState,
          input: { ...baseState.input, [field]: value },
        }),
      new RegExp(field, 'i')
    )
  }
})

test('tuning values must be finite and non-negative', () => {
  const invalidTuning: Array<
    [keyof FlightForceInput['tuning'], number]
  > = [
    ['mainThrust', Number.NaN],
    ['strafeThrust', Number.POSITIVE_INFINITY],
    ['torque', Number.NEGATIVE_INFINITY],
    ['linearDamping', -0.01],
    ['angularDamping', -0.01],
    ['brakeForce', -0.01],
  ]

  for (const [field, value] of invalidTuning) {
    assert.throws(
      () =>
        computeFlightForces({
          ...baseState,
          tuning: { ...baseState.tuning, [field]: value },
        }),
      new RegExp(field, 'i')
    )
  }
})

test('velocity, angular velocity, and basis vectors must be finite', () => {
  assert.throws(
    () =>
      computeFlightForces({
        ...baseState,
        velocity: { ...baseState.velocity, x: Number.NaN },
      }),
    /velocity\.x/i
  )
  assert.throws(
    () =>
      computeFlightForces({
        ...baseState,
        angularVelocity: {
          ...baseState.angularVelocity,
          y: Number.POSITIVE_INFINITY,
        },
      }),
    /angularVelocity\.y/i
  )
  assert.throws(
    () =>
      computeFlightForces({
        ...baseState,
        basis: {
          ...baseState.basis,
          forward: { ...baseState.basis.forward, z: Number.NEGATIVE_INFINITY },
        },
      }),
    /basis\.forward\.z/i
  )
})

test('basis vectors must be unit, orthogonal, and right handed', () => {
  const invalidBases: FlightForceInput['basis'][] = [
    {
      ...baseState.basis,
      forward: { x: 0, y: 0, z: 0 },
    },
    {
      ...baseState.basis,
      right: { x: 2, y: 0, z: 0 },
    },
    {
      ...baseState.basis,
      up: { x: Math.SQRT1_2, y: Math.SQRT1_2, z: 0 },
    },
    {
      forward: { x: 0, y: 0, z: 1 },
      right: { x: 1, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
    },
  ]

  for (const basis of invalidBases) {
    assert.throws(
      () => computeFlightForces({ ...baseState, basis }),
      /basis/i
    )
  }
})

test('computed forces do not retain mutable input objects', () => {
  const state = {
    ...baseState,
    input: { ...baseState.input, thrust: 1 },
    velocity: { ...baseState.velocity, x: 2 },
    angularVelocity: { ...baseState.angularVelocity, y: 3 },
    basis: {
      forward: { ...baseState.basis.forward },
      right: { ...baseState.basis.right },
      up: { ...baseState.basis.up },
    },
    tuning: { ...baseState.tuning },
  }
  const stateBeforeComputation = structuredClone(state)
  const result = computeFlightForces(state)
  const snapshot = structuredClone(result)

  assert.deepEqual(state, stateBeforeComputation)

  state.input.thrust = -1
  state.velocity.x = 999
  state.angularVelocity.y = 999
  state.basis.forward.z = 1
  state.tuning.mainThrust = 1

  assert.deepEqual(result, snapshot)
})

test('flight math has no DOM, renderer, or engine dependency', async () => {
  const sources = await Promise.all(
    [
      '../src/lib/knowledge-space/vectorMath.ts',
      '../src/lib/knowledge-space/flightModel.ts',
    ].map((path) => readFile(new URL(path, import.meta.url), 'utf8'))
  )
  const source = sources.join('\n')

  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /(?:import\s*\(|require\s*\()[^)]*(?:three|spark|rapier|react)/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:window|document|navigator|HTMLElement|HTMLCanvasElement|requestAnimationFrame|renderer)\b/i
  )
})

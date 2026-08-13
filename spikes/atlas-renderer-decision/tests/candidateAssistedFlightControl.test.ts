import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  CANDIDATE_ASSISTED_FLIGHT_TUNING,
  CandidateManualSteeringLatch,
  computeCandidateAssistedFlightInput,
} from '../src/space/candidateAssistedFlightControl.ts'
import type { CandidateFlightState } from '../src/space/candidateFlightSimulation.ts'
import type { FlightInput } from '../../../src/lib/knowledge-space/inputMapping.ts'

const neutralInput = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
}) satisfies FlightInput

function state(
  overrides: Partial<CandidateFlightState> = {},
): CandidateFlightState {
  return Object.freeze({
    step: 0,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
    velocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    angularVelocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    basis: Object.freeze({
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
      right: Object.freeze({ x: 1, y: 0, z: 0 }),
      up: Object.freeze({ x: 0, y: 1, z: 0 }),
    }),
    speed: 0,
    ...overrides,
  })
}

const planetaryTarget = Object.freeze({ x: 0, y: 0, z: -95_565_000 })
const planetRadius = 6_371_000

test('preserves correctly signed assisted mouse heading and removes manual roll', () => {
  const result = computeCandidateAssistedFlightInput({
    rawInput: { ...neutralInput, yaw: -0.65, pitch: 0.35, roll: 1 },
    state: state(),
    targetCenter: planetaryTarget,
    planetRadius,
  })

  assert.ok(result.input.yaw < 0, 'pointer right must remain a right turn')
  assert.ok(result.input.pitch > 0)
  assert.equal(result.input.roll, 0)
  assert.equal(result.mode, 'arcade-assisted')
})

test('manual mouse steering persists briefly and decays instead of vanishing after one sample', () => {
  const latch = new CandidateManualSteeringLatch()
  const first = latch.sample({ ...neutralInput, yaw: -1 }, 1 / 60)
  assert.ok(first.yaw < -0.2)
  assert.ok(first.yaw > -0.5)
  const second = latch.sample({ ...neutralInput, yaw: -1 }, 1 / 60)
  assert.ok(second.yaw < first.yaw)
  assert.ok(second.yaw > -0.75)
  const afterPointerFrame = latch.sample(neutralInput, 0.1)
  assert.ok(afterPointerFrame.yaw < -0.35)
  assert.equal(afterPointerFrame.roll, 0)
  const settled = latch.sample(neutralInput, 3)
  assert.ok(Math.abs(settled.yaw) < Math.abs(afterPointerFrame.yaw))
  latch.reset()
  assert.equal(latch.sample(neutralInput, 0).yaw, 0)
})

test('neutral input damps pitch and yaw rates while automatically leveling roll', () => {
  const rolled = Math.sin(Math.PI / 8)
  const rolledState = state({
    angularVelocity: Object.freeze({
      x: Math.SQRT1_2 * 0.9,
      y: Math.SQRT1_2 * 0.1,
      z: 0.3,
    }),
    orientation: Object.freeze({ x: 0, y: 0, z: -rolled, w: Math.cos(Math.PI / 8) }),
    basis: Object.freeze({
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
      right: Object.freeze({ x: Math.SQRT1_2, y: -Math.SQRT1_2, z: 0 }),
      up: Object.freeze({ x: Math.SQRT1_2, y: Math.SQRT1_2, z: 0 }),
    }),
  })
  const result = computeCandidateAssistedFlightInput({
    rawInput: neutralInput,
    state: rolledState,
    targetCenter: planetaryTarget,
    planetRadius,
  })

  assert.ok(result.input.pitch < 0)
  assert.ok(result.input.yaw < 0)
  assert.notEqual(result.input.roll, 0)
})

test('arcade assist cancels lateral drift instead of preserving inertial slide', () => {
  const result = computeCandidateAssistedFlightInput({
    rawInput: neutralInput,
    state: state({
      velocity: Object.freeze({ x: 8_000, y: -4_000, z: -10_000 }),
      speed: Math.hypot(8_000, 4_000, 10_000),
    }),
    targetCenter: planetaryTarget,
    planetRadius,
  })

  assert.ok(result.input.strafeX < 0)
  assert.ok(result.input.strafeY > 0)
})

test('planetary approach speed envelope distinguishes cruise, boost, and near surface', () => {
  const cruise = computeCandidateAssistedFlightInput({
    rawInput: { ...neutralInput, thrust: 1 },
    state: state(),
    targetCenter: planetaryTarget,
    planetRadius,
  })
  const boost = computeCandidateAssistedFlightInput({
    rawInput: { ...neutralInput, thrust: 1, boost: 1 },
    state: state(),
    targetCenter: planetaryTarget,
    planetRadius,
  })
  const near = computeCandidateAssistedFlightInput({
    rawInput: { ...neutralInput, thrust: 1 },
    state: state({
      position: Object.freeze({
        x: 0,
        y: 0,
        z: planetaryTarget.z + planetRadius + 1_000,
      }),
    }),
    targetCenter: planetaryTarget,
    planetRadius,
  })

  assert.equal(cruise.speedLimitMetersPerSecond, 80_000)
  assert.equal(boost.speedLimitMetersPerSecond, 350_000)
  assert.ok(near.speedLimitMetersPerSecond < 20_000)
  assert.ok(near.speedLimitMetersPerSecond >= CANDIDATE_ASSISTED_FLIGHT_TUNING.minimumApproachSpeed)
})

test('overspeed toward the surface suppresses thrust and applies automatic braking', () => {
  const position = Object.freeze({
    x: 0,
    y: 0,
    z: planetaryTarget.z + planetRadius + 2_000,
  })
  const towardPlanet = Object.freeze({ x: 0, y: 0, z: -35_000 })
  const result = computeCandidateAssistedFlightInput({
    rawInput: { ...neutralInput, thrust: 1 },
    state: state({
      position,
      velocity: towardPlanet,
      speed: 35_000,
    }),
    targetCenter: planetaryTarget,
    planetRadius,
  })

  assert.equal(result.input.thrust, 0)
  assert.equal(result.input.brake, 1)
  assert.equal(result.collisionAvoidanceActive, true)
  assert.ok(result.stoppingDistanceMeters > result.surfaceAltitudeMeters)
})

test('result and nested input are immutable and invalid geometry fails closed', () => {
  const result = computeCandidateAssistedFlightInput({
    rawInput: neutralInput,
    state: state(),
    targetCenter: planetaryTarget,
    planetRadius,
  })
  assert.equal(Object.isFrozen(result), true)
  assert.equal(Object.isFrozen(result.input), true)
  assert.throws(
    () => computeCandidateAssistedFlightInput({
      rawInput: neutralInput,
      state: state(),
      targetCenter: { x: Number.NaN, y: 0, z: 0 },
      planetRadius,
    }),
    /targetCenter\.x/i,
  )
})

test('assisted controller remains renderer and DOM neutral', async () => {
  const source = await readFile(
    new URL('../src/space/candidateAssistedFlightControl.ts', import.meta.url),
    'utf8',
  )
  assert.doesNotMatch(source, /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i)
  assert.doesNotMatch(source, /\b(?:window|document|navigator|canvas|renderer)\b/i)
})

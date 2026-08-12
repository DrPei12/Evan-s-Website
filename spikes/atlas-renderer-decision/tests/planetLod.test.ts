import assert from 'node:assert/strict'
import test from 'node:test'

import {
  PLANET_LOD_BLEND_MS,
  PLANET_LOD_ENTER_PX,
  advancePlanetLodPresentation,
  computeProjectedDiameterPx,
  createPlanetLodPresentation,
  selectPlanetLod,
  selectPlanetLodPreload,
  updatePlanetLodPresentation,
  type PlanetLod,
} from '../src/space/planetLod.ts'

test('declares the Plan 03 semantic bands and transition duration', () => {
  assert.deepEqual(PLANET_LOD_ENTER_PX, {
    sphere: 2,
    atmosphere: 430,
    near: 1_250,
  })
  assert.equal(PLANET_LOD_BLEND_MS, 600)
  assert.equal(Object.isFrozen(PLANET_LOD_ENTER_PX), true)
})

test('selects at most one adjacent band while approaching', () => {
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1.99, previous: 'point' }), 'point')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 2, previous: 'point' }), 'sphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1_000, previous: 'point' }), 'sphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 430, previous: 'sphere' }), 'atmosphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1_250, previous: 'atmosphere' }), 'near')
})

test('uses 80 percent exit hysteresis and exits at most one adjacent band', () => {
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1.6, previous: 'sphere' }), 'sphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1.599, previous: 'sphere' }), 'point')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 344, previous: 'atmosphere' }), 'atmosphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 343.99, previous: 'atmosphere' }), 'sphere')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 1_000, previous: 'near' }), 'near')
  assert.equal(selectPlanetLod({ projectedDiameterPx: 0, previous: 'near' }), 'atmosphere')
})

test('preloads the next adjacent band at 80 percent of its enter threshold', () => {
  assert.equal(selectPlanetLodPreload({ projectedDiameterPx: 1.599, current: 'point' }), null)
  assert.equal(selectPlanetLodPreload({ projectedDiameterPx: 1.6, current: 'point' }), 'sphere')
  assert.equal(selectPlanetLodPreload({ projectedDiameterPx: 344, current: 'sphere' }), 'atmosphere')
  assert.equal(selectPlanetLodPreload({ projectedDiameterPx: 1_000, current: 'atmosphere' }), 'near')
  assert.equal(selectPlanetLodPreload({ projectedDiameterPx: 10_000, current: 'near' }), null)
})

test('rejects invalid diameters and unknown semantic bands', () => {
  for (const projectedDiameterPx of [Number.NaN, Number.POSITIVE_INFINITY, -0.001]) {
    assert.throws(
      () => selectPlanetLod({ projectedDiameterPx, previous: 'point' }),
      /projectedDiameterPx/,
    )
  }
  assert.throws(
    () => selectPlanetLod({ projectedDiameterPx: 10, previous: 'detail' as PlanetLod }),
    /previous/,
  )
  assert.throws(
    () => selectPlanetLodPreload({ projectedDiameterPx: 10, current: 'detail' as PlanetLod }),
    /current/,
  )
})

test('derives projected diameter from radius, distance, vertical FOV, and viewport height', () => {
  const diameter = computeProjectedDiameterPx({
    radius: 1,
    distance: 10,
    verticalFovRadians: Math.PI / 2,
    viewportHeightPx: 1_000,
  })

  assert.ok(Math.abs(diameter - 100.503_781_525_921_21) < 1e-9)
})

test('returns a finite near-sized projection when the camera is on or inside the sphere', () => {
  for (const distance of [64, 32, Number.MIN_VALUE]) {
    const diameter = computeProjectedDiameterPx({
      radius: 64,
      distance,
      verticalFovRadians: Math.PI / 3,
      viewportHeightPx: 180,
    })
    assert.equal(Number.isFinite(diameter), true)
    assert.ok(diameter >= PLANET_LOD_ENTER_PX.near)
    assert.equal(selectPlanetLod({ projectedDiameterPx: diameter, previous: 'atmosphere' }), 'near')
  }
})

test('keeps the projection stable when finite radius and distance would overflow if squared', () => {
  const diameter = computeProjectedDiameterPx({
    radius: 1e307,
    distance: 1e308,
    verticalFovRadians: Math.PI / 2,
    viewportHeightPx: 1_000,
  })

  assert.ok(Math.abs(diameter - 100.503_781_525_921_21) < 1e-9)
})

test('rejects nonfinite, nonpositive, and nonphysical projection inputs', () => {
  const valid = {
    radius: 1,
    distance: 10,
    verticalFovRadians: Math.PI / 3,
    viewportHeightPx: 1_080,
  }

  for (const [field, value] of [
    ['radius', 0],
    ['radius', Number.NaN],
    ['distance', -1],
    ['distance', Number.POSITIVE_INFINITY],
    ['verticalFovRadians', 0],
    ['verticalFovRadians', Math.PI],
    ['viewportHeightPx', 0],
    ['viewportHeightPx', Number.NaN],
  ] as const) {
    assert.throws(
      () => computeProjectedDiameterPx({ ...valid, [field]: value }),
      new RegExp(field),
    )
  }
})

test('creates a deeply frozen presentation with a single visible band', () => {
  const state = createPlanetLodPresentation('sphere')

  assert.deepEqual(state, {
    current: 'sphere',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 0, sphere: 1, atmosphere: 0, near: 0 },
  })
  assert.equal(Object.isFrozen(state), true)
  assert.equal(Object.isFrozen(state.weights), true)
  assert.throws(() => {
    ;(state.weights as { sphere: number }).sphere = 0
  }, TypeError)
})

test('does not begin a transition until the incoming coarse band is resident', () => {
  const state = createPlanetLodPresentation('sphere')
  const waiting = updatePlanetLodPresentation(state, {
    projectedDiameterPx: 500,
    incomingCoarseResident: false,
    deltaMs: 300,
  })

  assert.deepEqual(waiting, state)
  assert.notEqual(waiting, state)
  assert.notEqual(waiting.weights, state.weights)
})

test('blends deterministically at 0, 300, and 600 milliseconds with weights summing to one', () => {
  const initial = createPlanetLodPresentation('sphere')
  const atZero = updatePlanetLodPresentation(initial, {
    projectedDiameterPx: 500,
    incomingCoarseResident: true,
    deltaMs: 0,
  })
  assert.deepEqual(atZero, {
    current: 'sphere',
    incoming: 'atmosphere',
    elapsedMs: 0,
    weights: { point: 0, sphere: 1, atmosphere: 0, near: 0 },
  })

  const at300 = advancePlanetLodPresentation(atZero, 300)
  assert.deepEqual(at300.weights, { point: 0, sphere: 0.5, atmosphere: 0.5, near: 0 })
  assert.equal(Object.values(at300.weights).reduce((sum, weight) => sum + weight, 0), 1)

  const at600 = advancePlanetLodPresentation(at300, 300)
  assert.deepEqual(at600, {
    current: 'atmosphere',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 0, sphere: 0, atmosphere: 1, near: 0 },
  })
})

test('ignores threshold jitter while a transition is active instead of hard-swapping', () => {
  const transitioning = advancePlanetLodPresentation(
    updatePlanetLodPresentation(createPlanetLodPresentation('sphere'), {
      projectedDiameterPx: 500,
      incomingCoarseResident: true,
      deltaMs: 0,
    }),
    200,
  )

  const afterJitter = updatePlanetLodPresentation(transitioning, {
    projectedDiameterPx: 0,
    incomingCoarseResident: true,
    deltaMs: 100,
  })

  assert.equal(afterJitter.current, 'sphere')
  assert.equal(afterJitter.incoming, 'atmosphere')
  assert.equal(afterJitter.elapsedMs, 300)
  assert.deepEqual(afterJitter.weights, { point: 0, sphere: 0.5, atmosphere: 0.5, near: 0 })
})

test('fails closed if the incoming coarse band loses residency mid-transition', () => {
  const transitioning = advancePlanetLodPresentation(
    updatePlanetLodPresentation(createPlanetLodPresentation('sphere'), {
      projectedDiameterPx: 500,
      incomingCoarseResident: true,
      deltaMs: 0,
    }),
    200,
  )

  assert.throws(
    () => updatePlanetLodPresentation(transitioning, {
      projectedDiameterPx: 500,
      incomingCoarseResident: false,
      deltaMs: 100,
    }),
    /lost incoming coarse residency/,
  )
  assert.equal(transitioning.elapsedMs, 200)
  assert.equal(transitioning.incoming, 'atmosphere')
})

test('supports resident-gated adjacent transitions while moving away', () => {
  const near = createPlanetLodPresentation('near')
  const towardAtmosphere = updatePlanetLodPresentation(near, {
    projectedDiameterPx: 900,
    incomingCoarseResident: true,
    deltaMs: 600,
  })
  assert.equal(towardAtmosphere.current, 'atmosphere')

  const towardSphere = updatePlanetLodPresentation(towardAtmosphere, {
    projectedDiameterPx: 300,
    incomingCoarseResident: true,
    deltaMs: 600,
  })
  assert.equal(towardSphere.current, 'sphere')
})

test('presentation updates reject invalid deltas, residency flags, and malformed state', () => {
  const state = createPlanetLodPresentation('point')
  assert.throws(() => advancePlanetLodPresentation(state, -1), /deltaMs/)
  assert.throws(() => advancePlanetLodPresentation(state, Number.NaN), /deltaMs/)
  assert.throws(
    () => updatePlanetLodPresentation(state, {
      projectedDiameterPx: 2,
      incomingCoarseResident: 1 as unknown as boolean,
      deltaMs: 0,
    }),
    /incomingCoarseResident/,
  )
  assert.throws(
    () => advancePlanetLodPresentation({ ...state, current: 'detail' as PlanetLod }, 1),
    /current/,
  )
})

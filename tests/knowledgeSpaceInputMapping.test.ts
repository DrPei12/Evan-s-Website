import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  mapFlightInput,
  type FlightInput,
  type FlightInputMappingState,
} from '../src/lib/knowledge-space/inputMapping.ts'

const ZERO_INPUT = {
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
} satisfies FlightInput

const baseState = {
  pressedKeys: [],
  pointer: {
    locked: false,
    deltaX: 0,
    deltaY: 0,
    sensitivity: 0.01,
  },
  focusOwner: 'none',
  reducedMotion: false,
} satisfies FlightInputMappingState

test('keyboard codes map to mouse-flight translation, roll, brake, and boost', () => {
  const cases: Array<[readonly string[], Partial<FlightInput>]> = [
    [['KeyW'], { thrust: 1 }],
    [['KeyS'], { thrust: -1 }],
    [['KeyA'], { strafeX: -1 }],
    [['KeyD'], { strafeX: 1 }],
    [['Space'], { strafeY: 1 }],
    [['ControlLeft'], { strafeY: -1 }],
    [['ControlRight'], { strafeY: -1 }],
    [['KeyQ'], { roll: -1 }],
    [['KeyE'], { roll: 1 }],
    [['KeyX'], { brake: 1 }],
    [['ShiftLeft'], { boost: 1 }],
    [['ShiftRight'], { boost: 1 }],
  ]

  for (const [pressedKeys, expected] of cases) {
    assert.deepEqual(mapFlightInput({ ...baseState, pressedKeys }), {
      ...ZERO_INPUT,
      ...expected,
    })
  }
})

test('opposite keyboard controls cancel each axis', () => {
  const result = mapFlightInput({
    ...baseState,
    pressedKeys: [
      'KeyW',
      'KeyS',
      'KeyA',
      'KeyD',
      'Space',
      'ControlLeft',
      'KeyQ',
      'KeyE',
    ],
  })

  assert.deepEqual(result, ZERO_INPUT)
})

test('locked pointer delta maps to clamped pitch and yaw', () => {
  assert.deepEqual(
    mapFlightInput({
      ...baseState,
      pointer: {
        locked: true,
        deltaX: 50,
        deltaY: -25,
        sensitivity: 0.02,
      },
    }),
    { ...ZERO_INPUT, pitch: 0.5, yaw: 1 }
  )

  assert.deepEqual(
    mapFlightInput({
      ...baseState,
      pointer: {
        locked: true,
        deltaX: -1000,
        deltaY: 1000,
        sensitivity: 1,
      },
    }),
    { ...ZERO_INPUT, pitch: -1, yaw: -1 }
  )
})

test('reduced motion does not change flight navigation output', () => {
  const state = {
    ...baseState,
    pressedKeys: ['KeyW', 'KeyD', 'Space', 'KeyE', 'ShiftLeft'],
    pointer: {
      locked: true,
      deltaX: 12,
      deltaY: -8,
      sensitivity: 0.05,
    },
  }

  assert.deepEqual(
    mapFlightInput({ ...state, reducedMotion: true }),
    mapFlightInput({ ...state, reducedMotion: false })
  )
})

test('form controls and the star map suppress every flight input', () => {
  const activeState = {
    ...baseState,
    pressedKeys: ['KeyW', 'KeyD', 'Space', 'KeyE', 'ShiftLeft'],
    pointer: {
      locked: true,
      deltaX: 20,
      deltaY: -20,
      sensitivity: 0.05,
    },
  }

  for (const focusOwner of ['form-control', 'star-map'] as const) {
    assert.deepEqual(
      mapFlightInput({ ...activeState, focusOwner }),
      ZERO_INPUT
    )
  }
})

test('losing pointer lock clears rotation but preserves keyboard navigation', () => {
  const result = mapFlightInput({
    ...baseState,
    pressedKeys: ['KeyW', 'KeyD', 'Space', 'KeyE', 'ShiftLeft'],
    pointer: {
      locked: false,
      deltaX: 500,
      deltaY: -500,
      sensitivity: 1,
    },
  })

  assert.deepEqual(result, {
    thrust: 1,
    strafeX: 1,
    strafeY: 1,
    pitch: 0,
    yaw: 0,
    roll: 1,
    brake: 0,
    boost: 1,
  })
})

test('unknown keys have no effect', () => {
  assert.deepEqual(
    mapFlightInput({
      ...baseState,
      pressedKeys: ['Escape', 'Enter', 'ArrowUp', 'UnknownFutureKey'],
    }),
    ZERO_INPUT
  )
})

test('invalid locked pointer data fails closed to zero input', () => {
  const invalidPointers = [
    { locked: true, deltaX: Number.NaN, deltaY: 0, sensitivity: 0.01 },
    {
      locked: true,
      deltaX: 0,
      deltaY: Number.POSITIVE_INFINITY,
      sensitivity: 0.01,
    },
    {
      locked: true,
      deltaX: 0,
      deltaY: 0,
      sensitivity: Number.NEGATIVE_INFINITY,
    },
    { locked: true, deltaX: 0, deltaY: 0, sensitivity: -0.01 },
  ]

  for (const pointer of invalidPointers) {
    assert.deepEqual(
      mapFlightInput({
        ...baseState,
        pressedKeys: ['KeyW', 'KeyD'],
        pointer,
      }),
      ZERO_INPUT
    )
  }
})

test('finite pointer values whose product overflows still fail closed', () => {
  assert.deepEqual(
    mapFlightInput({
      ...baseState,
      pressedKeys: ['KeyW'],
      pointer: {
        locked: true,
        deltaX: Number.MAX_VALUE,
        deltaY: -Number.MAX_VALUE,
        sensitivity: Number.MAX_VALUE,
      },
    }),
    ZERO_INPUT
  )
})

test('zero pointer movement is normalized to positive zero', () => {
  const result = mapFlightInput({
    ...baseState,
    pointer: {
      locked: true,
      deltaX: 0,
      deltaY: 0,
      sensitivity: 0.01,
    },
  })

  assert.equal(Object.is(result.pitch, -0), false)
  assert.equal(Object.is(result.yaw, -0), false)
})

test('unlocked stale pointer data is ignored without disabling keyboard input', () => {
  assert.deepEqual(
    mapFlightInput({
      ...baseState,
      pressedKeys: ['KeyW'],
      pointer: {
        locked: false,
        deltaX: Number.NaN,
        deltaY: Number.POSITIVE_INFINITY,
        sensitivity: Number.NaN,
      },
    }),
    { ...ZERO_INPUT, thrust: 1 }
  )
})

test('returned input does not retain mutable source objects', () => {
  const pressedKeys = ['KeyW', 'KeyA']
  const pointer = {
    locked: true,
    deltaX: 10,
    deltaY: -5,
    sensitivity: 0.1,
  }
  const sourceSnapshot = structuredClone({ pressedKeys, pointer })
  const result = mapFlightInput({ ...baseState, pressedKeys, pointer })
  const snapshot = structuredClone(result)

  assert.deepEqual({ pressedKeys, pointer }, sourceSnapshot)

  pressedKeys.length = 0
  pressedKeys.push('KeyS', 'KeyD')
  pointer.deltaX = -100
  pointer.deltaY = 100
  pointer.sensitivity = 1

  assert.deepEqual(result, snapshot)
})

test('input mapping has no DOM, listener, renderer, or engine dependency', async () => {
  const source = await readFile(
    new URL('../src/lib/knowledge-space/inputMapping.ts', import.meta.url),
    'utf8'
  )

  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /import\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /(?:import\s*\(|require\s*\()[^)]*(?:three|spark|rapier|react)/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:window|document|navigator|HTMLElement|addEventListener|removeEventListener|renderer|THREE|Spark|Rapier|React)\b/
  )
})

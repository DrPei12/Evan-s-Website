import assert from 'node:assert/strict'
import test from 'node:test'

import {
  R1_TIMING_CONTRACT,
  R1_COLOR_PIPELINE,
  inputKeyframeAt,
  validateSparkFrameAccounting,
} from '../src/contracts/r1TimingContract.ts'
import { isValidIso8601 } from '../src/contracts/strictIso8601.ts'

test('Space and Surface routes use wall-clock durations and 60 Hz control keyframes', () => {
  assert.deepEqual(R1_TIMING_CONTRACT.spaceRoute, {
    durationMs: 75_000,
    controlKeyframes: 4_500,
    controlHz: 60,
    fixedPhysicsHz: 60,
    renderedFrameCount: 'device-dependent',
  })
  assert.deepEqual(R1_TIMING_CONTRACT.surfaceRoute, {
    durationMs: 90_000,
    controlKeyframes: 5_400,
    controlHz: 60,
    fixedPhysicsHz: 60,
    renderedFrameCount: 'device-dependent',
  })
})

test('control input is sampled by elapsed monotonic time rather than rendered frame index', () => {
  assert.deepEqual(inputKeyframeAt(0, 60, 4_500), {
    lower: 0,
    upper: 0,
    alpha: 0,
  })
  assert.deepEqual(inputKeyframeAt(1_025, 60, 4_500), {
    lower: 61,
    upper: 62,
    alpha: 0.5,
  })
  assert.deepEqual(inputKeyframeAt(75_000, 60, 4_500), {
    lower: 4_499,
    upper: 4_499,
    alpha: 0,
  })
})

test('one Spark update is required per accepted rendered frame, not per keyframe', () => {
  assert.equal(
    validateSparkFrameAccounting({
      renderedFrames: 2_700,
      sparkUpdateCalls: 2_700,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 1,
    }),
    true,
  )
  assert.equal(
    validateSparkFrameAccounting({
      renderedFrames: 2_700,
      sparkUpdateCalls: 5_400,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 2_700,
      maxSparkUpdatesInOneFrame: 2,
    }),
    false,
  )
})

test('Spark frame accounting accepts only the exact zero-frame and positive-frame shapes', () => {
  assert.equal(
    validateSparkFrameAccounting({
      renderedFrames: 0,
      sparkUpdateCalls: 0,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 0,
    }),
    true,
  )
  assert.equal(
    validateSparkFrameAccounting({
      renderedFrames: 5,
      sparkUpdateCalls: 5,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 1,
    }),
    true,
  )
  assert.equal(
    validateSparkFrameAccounting({
      renderedFrames: 5,
      sparkUpdateCalls: 5,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 0,
    }),
    false,
  )
})

test('Spark frame accounting rejects missed, duplicated, and mismatched updates', () => {
  const invalid = [
    {
      renderedFrames: 5,
      sparkUpdateCalls: 4,
      framesWithZeroSparkUpdates: 1,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 1,
    },
    {
      renderedFrames: 5,
      sparkUpdateCalls: 6,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 1,
      maxSparkUpdatesInOneFrame: 2,
    },
    {
      renderedFrames: 5,
      sparkUpdateCalls: 5,
      framesWithZeroSparkUpdates: 1,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 1,
    },
    {
      renderedFrames: 5,
      sparkUpdateCalls: 5,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 1,
      maxSparkUpdatesInOneFrame: 1,
    },
    {
      renderedFrames: 5,
      sparkUpdateCalls: 5,
      framesWithZeroSparkUpdates: 0,
      framesWithMultipleSparkUpdates: 0,
      maxSparkUpdatesInOneFrame: 2,
    },
  ]
  for (const accounting of invalid) {
    assert.equal(validateSparkFrameAccounting(accounting), false)
  }
})

test('Spark frame accounting rejects non-finite and non-integer counters', () => {
  const valid = {
    renderedFrames: 5,
    sparkUpdateCalls: 5,
    framesWithZeroSparkUpdates: 0,
    framesWithMultipleSparkUpdates: 0,
    maxSparkUpdatesInOneFrame: 1,
  }
  for (const field of Object.keys(valid) as Array<keyof typeof valid>) {
    for (const value of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.equal(
        validateSparkFrameAccounting({ ...valid, [field]: value }),
        false,
        `${field} accepted ${value}`,
      )
    }
  }
})

test('transitions are measured separately from route wall clocks', () => {
  assert.deepEqual(R1_TIMING_CONTRACT.sequence, {
    warmupMs: 180_000,
    spaceRouteMs: 75_000,
    transition: 'measured-not-fixed',
    surfaceRouteMs: 90_000,
    returnTransition: 'measured-not-fixed',
    compoundSoakMs: 1_200_000,
  })
})

test('R1 uses one fixed color pipeline across Space and Surface', () => {
  assert.deepEqual(R1_COLOR_PIPELINE, {
    workingColorSpace: 'linear-srgb',
    outputColorSpace: 'srgb',
    toneMapping: 'neutral',
  })
})

test('strict ISO-8601 validation rejects normalized calendar errors', () => {
  for (const invalid of [
    '2026-02-30T00:00:00Z',
    '2026-13-01T00:00:00Z',
    '2026-01-01T24:00:00Z',
    '',
    '2026-07-19T12:00:00',
    '2026-07-19T12:00:00+25:00',
  ]) {
    assert.equal(isValidIso8601(invalid), false, invalid)
  }
  for (const valid of [
    '2026-07-19T12:00:00Z',
    '2026-07-19T12:00:00.123Z',
    '2026-07-19T20:00:00+08:00',
  ]) {
    assert.equal(isValidIso8601(valid), true, valid)
  }
})

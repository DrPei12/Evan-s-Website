export const R1_TIMING_CONTRACT = {
  spaceRoute: {
    durationMs: 75_000,
    controlKeyframes: 4_500,
    controlHz: 60,
    fixedPhysicsHz: 60,
    renderedFrameCount: 'device-dependent',
  },
  surfaceRoute: {
    durationMs: 90_000,
    controlKeyframes: 5_400,
    controlHz: 60,
    fixedPhysicsHz: 60,
    renderedFrameCount: 'device-dependent',
  },
  sequence: {
    warmupMs: 180_000,
    spaceRouteMs: 75_000,
    transition: 'measured-not-fixed',
    surfaceRouteMs: 90_000,
    returnTransition: 'measured-not-fixed',
    compoundSoakMs: 1_200_000,
  },
} as const

export const R1_COLOR_PIPELINE = {
  workingColorSpace: 'linear-srgb',
  outputColorSpace: 'srgb',
  toneMapping: 'neutral',
} as const

export const R1_HARD_LIMITS = {
  referenceDesktop: {
    minFps: 60,
    maxFrameTimeP95Ms: 20,
    maxDroppedFrameRate: 0.01,
    maxLongFrameRate: 0.01,
  },
  streaming: {
    maxStaleRequestCount: 0,
    maxStaleBytes: 1_048_576,
    maxSpaceRecognizableMs: 2_000,
    maxSurfaceRecognizableMs: 5_000,
    maxRefinementDiscontinuity: 0.12,
  },
  visual: {
    maxTrueBlackContamination: 0.01,
    maxSplatBlackEdgeContamination: 0.02,
    maxTransparentOverdrawRatio: 2,
  },
  spark: {
    maxUpdateLatencyP95Ms: 12,
  },
  lifecycle: {
    maxCpuMemoryGrowthPercent: 5,
    maxGpuMemoryGrowthPercent: 5,
    maxRecoveryMs: 5_000,
    maxCanvasCount: 1,
    maxGpuRuntimeOverlapCount: 0,
  },
  surfacePlayability: {
    maxAlignmentErrorM: 0.1,
    intendedActivationSuccessRate: 1,
    maxInteractionAcknowledgementP95Ms: 100,
    maxFailureCount: 0,
  },
} as const

export type InputKeyframeSample = {
  lower: number
  upper: number
  alpha: number
}

export type SparkFrameAccounting = {
  renderedFrames: number
  sparkUpdateCalls: number
  framesWithZeroSparkUpdates: number
  framesWithMultipleSparkUpdates: number
  maxSparkUpdatesInOneFrame: number
}

export function inputKeyframeAt(
  elapsedMs: number,
  controlHz: number,
  keyframeCount: number,
): InputKeyframeSample {
  if (
    !Number.isFinite(elapsedMs) ||
    elapsedMs < 0 ||
    !Number.isFinite(controlHz) ||
    controlHz <= 0 ||
    !Number.isInteger(keyframeCount) ||
    keyframeCount <= 0
  ) {
    throw new Error('invalid-r1-input-timeline')
  }
  const last = keyframeCount - 1
  const position = Math.min(last, (elapsedMs * controlHz) / 1_000)
  const lower = Math.floor(position)
  const alpha = position - lower
  const upper = alpha === 0 ? lower : Math.min(last, lower + 1)
  return {
    lower,
    upper,
    alpha: upper === lower ? 0 : alpha,
  }
}

export function validateSparkFrameAccounting(
  input: SparkFrameAccounting,
): boolean {
  const counters = [
    input.renderedFrames,
    input.sparkUpdateCalls,
    input.framesWithZeroSparkUpdates,
    input.framesWithMultipleSparkUpdates,
    input.maxSparkUpdatesInOneFrame,
  ]
  return (
    counters.every((value) => Number.isInteger(value) && value >= 0) &&
    input.sparkUpdateCalls === input.renderedFrames &&
    input.framesWithZeroSparkUpdates === 0 &&
    input.framesWithMultipleSparkUpdates === 0 &&
    input.maxSparkUpdatesInOneFrame ===
      (input.renderedFrames === 0 ? 0 : 1)
  )
}

import type {
  GateR1ColorPipelineEvidence,
  GateR1Evidence,
  GateR1Metric,
  GateR1TransitionEvidence,
} from './gateContracts.ts'
import { isSafeEvidenceRelativePath } from './sparkFrameLedger.ts'
import { isValidIso8601 } from './strictIso8601.ts'
import {
  R1_COLOR_PIPELINE,
  R1_HARD_LIMITS,
  validateSparkFrameAccounting,
} from './r1TimingContract.ts'
import { validateReferencePcProfile } from './referencePcProfile.ts'

export { isValidIso8601 } from './strictIso8601.ts'

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const EVIDENCE_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,127}$/
const MAX_CANCELLATION_LATENCY_MS = 1_000

export function isValidSha256(value: unknown): value is string {
  return typeof value === 'string' && SHA256_PATTERN.test(value)
}

function isValidEvidenceId(value: unknown): value is string {
  return (
    typeof value === 'string' && EVIDENCE_ID_PATTERN.test(value)
  )
}

function hasMetricEnvelope(value: unknown): value is GateR1Metric {
  if (!value || typeof value !== 'object') return false
  const metric = value as Partial<GateR1Metric>
  return (
    metric.passed === true &&
    metric.result === 'passed' &&
    isValidSha256(metric.evidenceSha256) &&
    !!metric.threshold &&
    typeof metric.threshold === 'object'
  )
}

function hasThreshold(
  metric: GateR1Metric,
  operator: 'eq' | 'gte' | 'lte',
  value: number | string | boolean,
): boolean {
  return (
    metric.threshold.operator === operator &&
    Object.is(metric.threshold.value, value)
  )
}

function finiteNumberMetric(
  value: unknown,
  options: {
    operator: 'eq' | 'gte' | 'lte'
    threshold: number
    minimum?: number
    maximum?: number
    integer?: boolean
  },
): value is GateR1Metric {
  if (!hasMetricEnvelope(value)) return false
  if (
    typeof value.measured !== 'number' ||
    !Number.isFinite(value.measured) ||
    (options.integer === true && !Number.isInteger(value.measured)) ||
    (options.minimum !== undefined && value.measured < options.minimum) ||
    (options.maximum !== undefined && value.measured > options.maximum) ||
    !hasThreshold(value, options.operator, options.threshold)
  ) {
    return false
  }
  if (options.operator === 'eq') {
    return Object.is(value.measured, options.threshold)
  }
  if (options.operator === 'gte') {
    return value.measured >= options.threshold
  }
  return value.measured <= options.threshold
}

function booleanMetric(value: unknown): value is GateR1Metric {
  return (
    hasMetricEnvelope(value) &&
    value.measured === true &&
    hasThreshold(value, 'eq', true)
  )
}

function countMetric(
  value: unknown,
  operator: 'eq' | 'gte' | 'lte',
  threshold: number,
): value is GateR1Metric {
  return finiteNumberMetric(value, {
    operator,
    threshold,
    minimum: 0,
    integer: true,
  })
}

function timeOrBytesMetric(
  value: unknown,
  operator: 'eq' | 'gte' | 'lte',
  threshold: number,
): value is GateR1Metric {
  return finiteNumberMetric(value, {
    operator,
    threshold,
    minimum: 0,
  })
}

function rateMetric(
  value: unknown,
  threshold: number,
): value is GateR1Metric {
  return finiteNumberMetric(value, {
    operator: 'lte',
    threshold,
    minimum: 0,
    maximum: 1,
  })
}

function memoryGrowthMetric(
  value: unknown,
  threshold: number,
): value is GateR1Metric {
  return finiteNumberMetric(value, {
    operator: 'lte',
    threshold,
  })
}

function colorRendererPasses(
  value: GateR1ColorPipelineEvidence | undefined,
): boolean {
  return (
    value?.workingColorSpace === R1_COLOR_PIPELINE.workingColorSpace &&
    value.outputColorSpace === R1_COLOR_PIPELINE.outputColorSpace &&
    value.toneMapping === R1_COLOR_PIPELINE.toneMapping &&
    isValidSha256(value.evidenceSha256)
  )
}

function transitionPasses(
  value:
    | (GateR1TransitionEvidence & Record<string, unknown>)
    | undefined,
  componentNames: readonly string[],
): boolean {
  if (
    !value ||
    value.readyContentDelayMs !== 0 ||
    value.colorExposureDeltaUnit !== 'stops' ||
    value.maxCanvasCount !== 1 ||
    value.gpuRuntimeOverlapCount !== 0 ||
    !isValidSha256(value.evidenceSha256) ||
    typeof value.colorExposureDelta !== 'number' ||
    !Number.isFinite(value.colorExposureDelta) ||
    value.colorExposureDelta < 0 ||
    typeof value.totalMs !== 'number' ||
    !Number.isFinite(value.totalMs) ||
    value.totalMs < 0
  ) {
    return false
  }
  const components = componentNames.map((name) => value[name])
  if (
    components.some(
      (component) =>
        typeof component !== 'number' ||
        !Number.isFinite(component) ||
        component < 0,
    )
  ) {
    return false
  }
  const expectedTotal = (components as number[]).reduce(
    (total, component) => total + component,
    0,
  )
  return Math.abs(expectedTotal - value.totalMs) <= 0.000_001
}

export function validateGateR1Evidence(evidence: unknown): string[] {
  const failures: string[] = []
  const input = evidence as Partial<GateR1Evidence> | undefined
  if (
    !input ||
    input.version !== 2 ||
    input.status !== 'passed' ||
    input.candidate !==
      'split-webgpu-space-webgl2-spark-surface' ||
    !isValidSha256(input.gateR1ContextSha256) ||
    !isSafeEvidenceRelativePath(input.gateR1EvidenceBundlePath) ||
    !isValidSha256(input.gateR1EvidenceBundleSha256)
  ) {
    failures.push('gate-r1-summary')
  }
  if (validateReferencePcProfile(input?.referencePc).length > 0) {
    failures.push('gate-r1-reference-pc')
  }

  const bindings = input?.evidenceBindings
  if (
    !bindings ||
    !isValidEvidenceId(bindings.desktopPerformance) ||
    !isValidEvidenceId(bindings.spaceStreaming) ||
    !isValidEvidenceId(bindings.surfaceStreaming) ||
    !isValidEvidenceId(bindings.transitions) ||
    !isValidEvidenceId(bindings.soakRecovery) ||
    !isValidEvidenceId(bindings.sparkFrameLedger) ||
    !isValidEvidenceId(bindings.movementLedger) ||
    !isValidEvidenceId(bindings.interactionLedger) ||
    !isValidEvidenceId(bindings.alignmentCheckpoints) ||
    !isValidEvidenceId(bindings.visualMeasurement) ||
    !isValidEvidenceId(bindings.visualReview)
  ) {
    failures.push('gate-r1-evidence-bindings')
  }

  const timing = input?.timing
  if (
    timing?.spaceRoute?.durationMs !== 75_000 ||
    timing.spaceRoute.controlKeyframes !== 4_500 ||
    timing.spaceRoute.controlHz !== 60 ||
    timing.spaceRoute.fixedPhysicsHz !== 60 ||
    timing.spaceRoute.renderedFrameCount !== 'device-dependent' ||
    timing.spaceRoute.transitionExcluded !== true ||
    !isValidSha256(timing.spaceRoute.evidenceSha256) ||
    timing?.surfaceRoute?.durationMs !== 90_000 ||
    timing.surfaceRoute.controlKeyframes !== 5_400 ||
    timing.surfaceRoute.controlHz !== 60 ||
    timing.surfaceRoute.fixedPhysicsHz !== 60 ||
    timing.surfaceRoute.renderedFrameCount !== 'device-dependent' ||
    timing.surfaceRoute.transitionExcluded !== true ||
    !isValidSha256(timing.surfaceRoute.evidenceSha256) ||
    timing.warmupMs !== 180_000 ||
    timing.compoundSoakMs !== 1_200_000 ||
    timing.transitionsMeasuredSeparately !== true ||
    !isValidSha256(timing.evidenceSha256)
  ) {
    failures.push('gate-r1-timing')
  }

  const transitions = input?.transitions
  if (
    !transitionPasses(
      transitions?.spaceToSurface as
        | (GateR1TransitionEvidence & Record<string, unknown>)
        | undefined,
      [
        'spaceDisposeMs',
        'surfaceInitializeMs',
        'surfaceRecognizableMs',
      ],
    ) ||
    !transitionPasses(
      transitions?.surfaceToSpace as
        | (GateR1TransitionEvidence & Record<string, unknown>)
        | undefined,
      [
        'surfaceDisposeMs',
        'spaceInitializeMs',
        'spaceRecognizableMs',
      ],
    )
  ) {
    failures.push('gate-r1-transitions')
  }

  const performance = input?.performance
  if (
    !finiteNumberMetric(performance?.referenceDesktopFps, {
      operator: 'gte',
      threshold: R1_HARD_LIMITS.referenceDesktop.minFps,
      minimum: 0,
    }) ||
    !timeOrBytesMetric(
      performance?.referenceDesktopFrameTimeP95Ms,
      'lte',
      R1_HARD_LIMITS.referenceDesktop.maxFrameTimeP95Ms,
    ) ||
    !rateMetric(
      performance?.referenceDesktopDroppedFrameRate,
      R1_HARD_LIMITS.referenceDesktop.maxDroppedFrameRate,
    ) ||
    !rateMetric(
      performance?.referenceDesktopLongFrameRate,
      R1_HARD_LIMITS.referenceDesktop.maxLongFrameRate,
    ) ||
    !timeOrBytesMetric(
      performance?.sparkUpdateLatencyP95Ms,
      'lte',
      R1_HARD_LIMITS.spark.maxUpdateLatencyP95Ms,
    ) ||
    !finiteNumberMetric(performance?.transparentOverdrawRatio, {
      operator: 'lte',
      threshold: R1_HARD_LIMITS.visual.maxTransparentOverdrawRatio,
      minimum: 0,
    })
  ) {
    failures.push('gate-r1-performance')
  }

  const playability = input?.surfacePlayability
  if (
    !finiteNumberMetric(playability?.proxyToSourceAlignmentErrorMax, {
      operator: 'lte',
      threshold: R1_HARD_LIMITS.surfacePlayability.maxAlignmentErrorM,
      minimum: 0,
    }) ||
    !finiteNumberMetric(playability?.intendedActivationSuccessRate, {
      operator: 'eq',
      threshold:
        R1_HARD_LIMITS.surfacePlayability.intendedActivationSuccessRate,
      minimum: 0,
      maximum: 1,
    }) ||
    !countMetric(playability?.falseActivationCount, 'eq', 0) ||
    !countMetric(playability?.duplicateStateTransitionCount, 'eq', 0) ||
    !timeOrBytesMetric(
      playability?.pcInteractionAcknowledgementP95Ms,
      'lte',
      R1_HARD_LIMITS.surfacePlayability
        .maxInteractionAcknowledgementP95Ms,
    ) ||
    !countMetric(playability?.fallThroughCount, 'eq', 0) ||
    !countMetric(playability?.unintendedBoundaryEscapeCount, 'eq', 0) ||
    !countMetric(playability?.hardStuckIntervalsOver500Ms, 'eq', 0) ||
    !countMetric(playability?.unexplainedPositionJumpsOver075M, 'eq', 0) ||
    !countMetric(playability?.rapidTurnBlankRenderedFrames, 'eq', 0) ||
    !booleanMetric(playability?.proximityCueObserved) ||
    !booleanMetric(playability?.focusAcquired) ||
    !booleanMetric(playability?.routeBlockedBeforeActivation) ||
    !booleanMetric(playability?.routeTraversableAfterActivation) ||
    !booleanMetric(playability?.persistentStateRecovered) ||
    !booleanMetric(playability?.deliberateSurfaceExitReset) ||
    !booleanMetric(playability?.returnBeaconActivated) ||
    !booleanMetric(playability?.spaceSurfaceSpaceLifecycleCompleted)
  ) {
    failures.push('gate-r1-surface-playability')
  }

  const streaming = input?.streaming
  if (
    !booleanMetric(streaming?.currentNetwork) ||
    !booleanMetric(streaming?.slowNetwork) ||
    !booleanMetric(streaming?.midflightCancellation) ||
    !countMetric(
      streaming?.staleRequestCount,
      'lte',
      R1_HARD_LIMITS.streaming.maxStaleRequestCount,
    ) ||
    !timeOrBytesMetric(
      streaming?.staleBytes,
      'lte',
      R1_HARD_LIMITS.streaming.maxStaleBytes,
    ) ||
    !timeOrBytesMetric(
      streaming?.cancellationLatencyMs,
      'lte',
      MAX_CANCELLATION_LATENCY_MS,
    ) ||
    !timeOrBytesMetric(
      streaming?.spaceRecognizableMs,
      'lte',
      R1_HARD_LIMITS.streaming.maxSpaceRecognizableMs,
    ) ||
    !timeOrBytesMetric(
      streaming?.surfaceRecognizableMs,
      'lte',
      R1_HARD_LIMITS.streaming.maxSurfaceRecognizableMs,
    ) ||
    !rateMetric(
      streaming?.refinementDiscontinuity,
      R1_HARD_LIMITS.streaming.maxRefinementDiscontinuity,
    ) ||
    !booleanMetric(streaming?.abruptPoppingAbsent) ||
    !countMetric(streaming?.spaceRequestedPageCount, 'gte', 0) ||
    !countMetric(streaming?.spaceDecodedPageCount, 'gte', 0) ||
    !countMetric(streaming?.spaceResidentPageCount, 'gte', 0) ||
    !countMetric(streaming?.spaceEvictedPageCount, 'gte', 0) ||
    !countMetric(streaming?.surfaceRangeRequestCount, 'gte', 0) ||
    !timeOrBytesMetric(
      streaming?.surfaceRequestedBytes,
      'gte',
      0,
    ) ||
    !countMetric(
      streaming?.surfaceActiveSplatMeshCount,
      'gte',
      0,
    ) ||
    !countMetric(streaming?.surfaceMaxPagedSplats, 'gte', 0) ||
    !streaming?.appOwnedPrefetchReuse ||
    !['confirmed', 'unsupported'].includes(
      streaming.appOwnedPrefetchReuse.result,
    ) ||
    streaming.appOwnedPrefetchReuse.assumedReuse !== false ||
    !isValidSha256(
      streaming.appOwnedPrefetchReuse.evidenceSha256,
    )
  ) {
    failures.push('gate-r1-streaming')
  }

  const visual = input?.visual
  if (
    !rateMetric(
      visual?.trueBlackContamination,
      R1_HARD_LIMITS.visual.maxTrueBlackContamination,
    ) ||
    !rateMetric(
      visual?.splatBlackEdgeContamination,
      R1_HARD_LIMITS.visual.maxSplatBlackEdgeContamination,
    ) ||
    !booleanMetric(visual?.meshSplatOcclusion) ||
    !colorRendererPasses(visual?.colorPipeline?.spaceRenderer) ||
    !colorRendererPasses(visual?.colorPipeline?.surfaceRenderer) ||
    visual?.colorPipeline?.textureMaterialAnnotations?.verified !== true ||
    !isValidSha256(
      visual?.colorPipeline?.textureMaterialAnnotations
        ?.evidenceSha256,
    ) ||
    visual?.colorPipeline?.postProcessingOutput?.verified !== true ||
    !isValidSha256(
      visual?.colorPipeline?.postProcessingOutput?.evidenceSha256,
    ) ||
    !isValidSha256(
      visual?.colorPipeline?.crossRuntimeComparisonEvidenceSha256,
    ) ||
    !booleanMetric(visual?.bloomPostProcessing) ||
    !booleanMetric(visual?.dynamicLightingCompatibility) ||
    visual?.userVisualApproval?.approved !== true ||
    visual.userVisualApproval.reviewedBy !== 'user' ||
    !isValidIso8601(visual.userVisualApproval.reviewedAt) ||
    !isValidEvidenceId(visual.userVisualApproval.evidenceId) ||
    visual.userVisualApproval.evidenceId !== bindings?.visualReview ||
    !isSafeEvidenceRelativePath(
      visual.userVisualApproval.reviewPath,
    ) ||
    !isValidSha256(visual.userVisualApproval.reviewSha256)
  ) {
    failures.push('gate-r1-visual')
  }

  const lifecycle = input?.lifecycle
  if (
    !timeOrBytesMetric(
      lifecycle?.soakDurationMs,
      'eq',
      1_200_000,
    ) ||
    !memoryGrowthMetric(
      lifecycle?.cpuMemoryGrowthPercent,
      R1_HARD_LIMITS.lifecycle.maxCpuMemoryGrowthPercent,
    ) ||
    !memoryGrowthMetric(
      lifecycle?.gpuMemoryGrowthPercent,
      R1_HARD_LIMITS.lifecycle.maxGpuMemoryGrowthPercent,
    ) ||
    !timeOrBytesMetric(
      lifecycle?.webgpuRecoveryMs,
      'lte',
      R1_HARD_LIMITS.lifecycle.maxRecoveryMs,
    ) ||
    !timeOrBytesMetric(
      lifecycle?.webglRecoveryMs,
      'lte',
      R1_HARD_LIMITS.lifecycle.maxRecoveryMs,
    ) ||
    !countMetric(lifecycle?.routeReentryResourceDelta, 'eq', 0) ||
    !booleanMetric(lifecycle?.workersAtBaseline) ||
    !booleanMetric(lifecycle?.requestsAtBaseline) ||
    !booleanMetric(lifecycle?.listenersAtBaseline) ||
    !booleanMetric(lifecycle?.physicsWorldsAtBaseline) ||
    !booleanMetric(lifecycle?.pagesAtBaseline) ||
    !booleanMetric(lifecycle?.canvasesAtBaseline) ||
    !booleanMetric(lifecycle?.gpuRuntimesAtBaseline) ||
    !booleanMetric(lifecycle?.uploadInterruptionRecovered) ||
    !countMetric(
      lifecycle?.maxCanvasCount,
      'eq',
      R1_HARD_LIMITS.lifecycle.maxCanvasCount,
    ) ||
    !countMetric(
      lifecycle?.gpuRuntimeOverlapCount,
      'eq',
      R1_HARD_LIMITS.lifecycle.maxGpuRuntimeOverlapCount,
    )
  ) {
    failures.push('gate-r1-lifecycle')
  }

  const accounting = input?.sparkAccounting
  if (
    accounting?.autoUpdate !== false ||
    accounting.updateBeforeRender !== true ||
    accounting.updateLatencyScope !== 'awaited-spark-update-only' ||
    !isSafeEvidenceRelativePath(accounting.frameLedgerPath) ||
    !accounting.surface ||
    accounting.surface.renderedFrames <= 0 ||
    !isValidEvidenceId(accounting.surface.evidenceId) ||
    accounting.surface.evidenceId !==
      bindings?.sparkFrameLedger ||
    !validateSparkFrameAccounting(accounting.surface) ||
    !isValidSha256(accounting.surface.evidenceSha256) ||
    !isValidSha256(accounting.surface.frameLedgerSha256)
  ) {
    failures.push('gate-r1-spark-accounting')
  }

  return failures
}

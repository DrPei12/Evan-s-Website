import { createHash } from 'node:crypto'

import type {
  ReferencePcProfile,
  SurfaceProductScope,
} from './gateContracts.ts'
import { validateReferencePcProfile } from './referencePcProfile.ts'
import { validateSurfaceProductScope } from './surfaceProductScope.ts'
import { isValidIso8601 } from './strictIso8601.ts'
import { isSafeEvidenceRelativePath } from './sparkFrameLedger.ts'
import {
  validateVisualReview,
} from './r1CaptureEvidence.ts'
import {
  deriveRawFrameRoute,
  deriveRawNetworkTrace,
  deriveRawPageTelemetry,
  deriveRawSoakTrace,
  deriveRawTransitionTrace,
} from './r1RawEvidence.ts'

export const GATE_R1_ARCHITECTURE =
  'split-webgpu-space-webgl2-spark-surface' as const

export const GATE_R1_EVIDENCE_KINDS = [
  'desktop-performance-trace',
  'space-streaming-network-trace',
  'surface-streaming-network-trace',
  'transition-lifecycle-trace',
  'soak-recovery-trace',
  'spark-frame-ledger',
  'surface-movement-ledger',
  'surface-interaction-ledger',
  'surface-alignment-checkpoints',
  'visual-measurement',
] as const

export type GateR1EvidenceKind =
  (typeof GATE_R1_EVIDENCE_KINDS)[number]

export const GATE_R1_SCENARIOS: Record<
  GateR1EvidenceKind,
  string
> = {
  'desktop-performance-trace':
    'candidate-s-reference-desktop-routes',
  'space-streaming-network-trace':
    'candidate-s-space-streaming-network',
  'surface-streaming-network-trace':
    'candidate-s-surface-streaming-network',
  'transition-lifecycle-trace':
    'candidate-s-bidirectional-runtime-transition',
  'soak-recovery-trace': 'candidate-s-compound-soak-recovery',
  'spark-frame-ledger': 'candidate-s-surface-spark-frames',
  'surface-movement-ledger':
    'candidate-s-surface-first-person-movement',
  'surface-interaction-ledger':
    'candidate-s-surface-first-person-interaction',
  'surface-alignment-checkpoints':
    'candidate-s-surface-proxy-source-alignment',
  'visual-measurement': 'candidate-s-cross-runtime-visual',
}

export type GateR1EvidenceDescriptor = {
  evidenceId: string
  kind: GateR1EvidenceKind
  path: string
  sha256: string
  schemaVersion: 1
  candidate: typeof GATE_R1_ARCHITECTURE
  architectureTarget: typeof GATE_R1_ARCHITECTURE
  scenario: string
  capturedAt: string
  gateR1ContextSha256: string
  runSessionId: string
  testDeviceId: string
}

export type GateR1EvidenceBundle = {
  version: 1
  candidate: typeof GATE_R1_ARCHITECTURE
  architectureTarget: typeof GATE_R1_ARCHITECTURE
  context: GateR1Context
  gateR1ContextSha256: string
  files: GateR1EvidenceDescriptor[]
}

export type GateR1Context = {
  version: 1
  createdAt: string
  candidate: typeof GATE_R1_ARCHITECTURE
  architectureTarget: typeof GATE_R1_ARCHITECTURE
  gateR0ReportSha256: string
  assetReadinessDocumentSha256: string
  r1TimingThresholdContractSha256: string
  surfaceProductScope: SurfaceProductScope
  referencePc: ReferencePcProfile
}

export type GateR1EvidenceEnvelope = Omit<
  GateR1EvidenceDescriptor,
  | 'path'
  | 'sha256'
  | 'schemaVersion'
> & {
  version: 1
}

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const EVIDENCE_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,127}$/

function finiteNonnegative(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0
  )
}

function nonnegativeInteger(value: unknown): value is number {
  return finiteNonnegative(value) && Number.isInteger(value)
}

function uniqueFailures(failures: string[]): string[] {
  return [...new Set(failures)]
}

export function computeGateR1ContextSha256(
  context: GateR1Context,
): string {
  const canonical = JSON.stringify({
    architectureTarget: context.architectureTarget,
    assetReadinessDocumentSha256:
      context.assetReadinessDocumentSha256,
    candidate: context.candidate,
    createdAt: context.createdAt,
    gateR0ReportSha256: context.gateR0ReportSha256,
    r1TimingThresholdContractSha256:
      context.r1TimingThresholdContractSha256,
    referencePc: context.referencePc,
    surfaceProductScope: context.surfaceProductScope,
    version: context.version,
  })
  return createHash('sha256').update(canonical).digest('hex')
}

export function validateGateR1EvidenceBundle(
  input: unknown,
  expectedContextSha256: string,
): string[] {
  const bundle = input as Partial<GateR1EvidenceBundle> | undefined
  const failures: string[] = []
  if (
    !bundle ||
    bundle.version !== 1 ||
    bundle.candidate !== GATE_R1_ARCHITECTURE ||
    bundle.architectureTarget !== GATE_R1_ARCHITECTURE ||
    bundle.context?.version !== 1 ||
    bundle.context.candidate !== GATE_R1_ARCHITECTURE ||
    bundle.context.architectureTarget !== GATE_R1_ARCHITECTURE ||
    !isValidIso8601(bundle.context.createdAt) ||
    !SHA256_PATTERN.test(bundle.context.gateR0ReportSha256) ||
    !SHA256_PATTERN.test(
      bundle.context.assetReadinessDocumentSha256,
    ) ||
    !SHA256_PATTERN.test(
      bundle.context.r1TimingThresholdContractSha256,
    ) ||
    validateSurfaceProductScope(
      bundle.context.surfaceProductScope,
    ).length > 0 ||
    validateReferencePcProfile(bundle.context.referencePc).length > 0 ||
    !Array.isArray(bundle.files) ||
    bundle.files.length === 0
  ) {
    failures.push('gate-r1-evidence-bundle-shape')
  }
  if (
    !SHA256_PATTERN.test(expectedContextSha256) ||
    bundle?.gateR1ContextSha256 !== expectedContextSha256 ||
    (bundle?.context &&
      computeGateR1ContextSha256(bundle.context) !==
        expectedContextSha256)
  ) {
    failures.push('gate-r1-evidence-context')
  }

  const ids = new Set<string>()
  const paths = new Set<string>()
  const hashes = new Set<string>()
  const kinds = new Set<GateR1EvidenceKind>()
  for (const descriptor of bundle?.files ?? []) {
    if (!EVIDENCE_ID_PATTERN.test(descriptor?.evidenceId ?? '')) {
      failures.push('gate-r1-evidence-id')
    } else if (ids.has(descriptor.evidenceId)) {
      failures.push('gate-r1-evidence-duplicate-id')
    }
    ids.add(descriptor?.evidenceId ?? '')

    const normalizedPath =
      typeof descriptor?.path === 'string'
        ? descriptor.path.toLowerCase()
        : ''
    if (!isSafeEvidenceRelativePath(descriptor?.path)) {
      failures.push('gate-r1-evidence-path')
    } else if (paths.has(normalizedPath)) {
      failures.push('gate-r1-evidence-duplicate-path')
    }
    paths.add(normalizedPath)

    if (!SHA256_PATTERN.test(descriptor?.sha256 ?? '')) {
      failures.push('gate-r1-evidence-sha256')
    } else if (hashes.has(descriptor.sha256)) {
      failures.push('gate-r1-evidence-duplicate-sha256')
    }
    hashes.add(descriptor?.sha256 ?? '')

    if (
      !GATE_R1_EVIDENCE_KINDS.includes(
        descriptor?.kind as GateR1EvidenceKind,
      )
    ) {
      failures.push('gate-r1-evidence-kind')
    } else {
      kinds.add(descriptor.kind)
      if (
        descriptor.scenario !==
        GATE_R1_SCENARIOS[descriptor.kind]
      ) {
        failures.push('gate-r1-evidence-scenario')
      }
    }
    if (
      descriptor?.schemaVersion !== 1 ||
      descriptor.candidate !== GATE_R1_ARCHITECTURE ||
      descriptor.architectureTarget !== GATE_R1_ARCHITECTURE ||
      !isValidIso8601(descriptor.capturedAt) ||
      !EVIDENCE_ID_PATTERN.test(descriptor.runSessionId) ||
      typeof descriptor.testDeviceId !== 'string' ||
      descriptor.testDeviceId.trim().length === 0
    ) {
      failures.push('gate-r1-evidence-descriptor')
    }
    if (
      descriptor?.gateR1ContextSha256 !== expectedContextSha256
    ) {
      failures.push('gate-r1-evidence-context')
    }
  }

  if (
    GATE_R1_EVIDENCE_KINDS.some((kind) => !kinds.has(kind))
  ) {
    failures.push('gate-r1-evidence-required-kinds')
  }
  for (const kind of GATE_R1_EVIDENCE_KINDS) {
    const count = (bundle?.files ?? []).filter(
      (descriptor) => descriptor.kind === kind,
    ).length
    if (count !== 1) {
      failures.push('gate-r1-evidence-required-kinds')
    }
  }
  return uniqueFailures(failures)
}

export function validateEvidenceContentEnvelope(
  input: unknown,
  descriptor: GateR1EvidenceDescriptor,
  expectedContextSha256: string,
): string[] {
  const content = input as Partial<GateR1EvidenceEnvelope> | undefined
  if (
    !content ||
    content.version !== descriptor.schemaVersion ||
    content.evidenceId !== descriptor.evidenceId ||
    content.kind !== descriptor.kind ||
    content.candidate !== descriptor.candidate ||
    content.architectureTarget !== descriptor.architectureTarget ||
    content.scenario !== descriptor.scenario ||
    content.capturedAt !== descriptor.capturedAt ||
    content.gateR1ContextSha256 !== expectedContextSha256 ||
    content.runSessionId !== descriptor.runSessionId ||
    content.testDeviceId !== descriptor.testDeviceId ||
    descriptor.gateR1ContextSha256 !== expectedContextSha256
  ) {
    return ['gate-r1-evidence-content-envelope']
  }
  return []
}

export type DerivedFrameRoute = {
  durationMs: number
  renderedFrames: number
  fps: number
  frameTimeP95Ms: number
  droppedFrameRate: number
  longFrameRate: number
}

export function deriveDesktopPerformanceTrace(
  input: unknown,
  expectedContextSha256: string,
): {
  failures: string[]
  metrics?: {
    space: DerivedFrameRoute
    surface: DerivedFrameRoute
    minimumFps: number
    maximumFrameTimeP95Ms: number
    maximumDroppedFrameRate: number
    maximumLongFrameRate: number
  }
} {
  const trace = input as
    | (Partial<GateR1EvidenceEnvelope> & {
        environment?: Record<string, unknown>
        routes?: { space?: unknown; surface?: unknown }
      })
    | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'desktop-performance-trace' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !==
      GATE_R1_SCENARIOS['desktop-performance-trace'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('desktop-performance-envelope')
  }
  const environment = trace?.environment
  const browser = environment?.browser as
    | Record<string, unknown>
    | undefined
  const gpu = environment?.gpu as
    | Record<string, unknown>
    | undefined
  const capabilities = environment?.capabilities as
    | Record<string, unknown>
    | undefined
  if (
    typeof environment?.testDeviceId !== 'string' ||
    environment.testDeviceId.length === 0 ||
    environment.deviceIdSource !== 'user-input' ||
    typeof environment.platform !== 'string' ||
    environment.platform.length === 0 ||
    typeof environment.osVersion !== 'string' ||
    environment.osVersion.length === 0 ||
    typeof browser?.name !== 'string' ||
    browser.name.length === 0 ||
    typeof browser.version !== 'string' ||
    browser.version.length === 0 ||
    typeof gpu?.adapter !== 'string' ||
    gpu.adapter.length === 0 ||
    typeof gpu.vendor !== 'string' ||
    gpu.vendor.length === 0 ||
    typeof gpu.device !== 'string' ||
    gpu.device.length === 0 ||
    capabilities?.webgpu !== true ||
    capabilities.webgl2 !== true
  ) {
    failures.push('desktop-performance-environment')
  }
  const space = deriveRawFrameRoute(
    trace?.routes?.space,
    75_000,
    4_500,
    60,
  )
  const surface = deriveRawFrameRoute(
    trace?.routes?.surface,
    90_000,
    5_400,
    60,
  )
  if (space.failures.length > 0 || surface.failures.length > 0) {
    failures.push('desktop-performance-route-timing')
  }
  if (
    failures.length > 0 ||
    !space.metrics ||
    !surface.metrics
  ) {
    return { failures: uniqueFailures(failures) }
  }
  return {
    failures: [],
    metrics: {
      space: space.metrics,
      surface: surface.metrics,
      minimumFps: Math.min(space.metrics.fps, surface.metrics.fps),
      maximumFrameTimeP95Ms: Math.max(
        space.metrics.frameTimeP95Ms,
        surface.metrics.frameTimeP95Ms,
      ),
      maximumDroppedFrameRate: Math.max(
        space.metrics.droppedFrameRate,
        surface.metrics.droppedFrameRate,
      ),
      maximumLongFrameRate: Math.max(
        space.metrics.longFrameRate,
        surface.metrics.longFrameRate,
      ),
    },
  }
}

export function deriveSpaceStreamingTrace(
  input: unknown,
  expectedContextSha256: string,
) {
  const trace = input as
    | (Partial<GateR1EvidenceEnvelope> & {
        network?: {
          current?: unknown
          slow?: unknown
          cancellation?: unknown
        }
        pageTelemetry?: unknown
      })
    | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'space-streaming-network-trace' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !==
      GATE_R1_SCENARIOS['space-streaming-network-trace'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('space-streaming-envelope')
  }
  const current = deriveRawNetworkTrace(trace?.network?.current)
  const slow = deriveRawNetworkTrace(trace?.network?.slow)
  const cancellation = deriveRawNetworkTrace(
    trace?.network?.cancellation,
  )
  if (
    current.failures.length > 0 ||
    slow.failures.length > 0 ||
    cancellation.failures.length > 0
  ) {
    failures.push('space-streaming-network')
  }
  const telemetry = deriveRawPageTelemetry(trace?.pageTelemetry)
  if (telemetry.failures.length > 0) {
    failures.push('space-streaming-page-telemetry')
  }
  if (failures.length > 0) {
    return { failures: uniqueFailures(failures) }
  }
  return {
    failures: [],
    metrics: {
      current: {
        completed: true,
        recognizableMs: current.metrics!.recognizableMs,
        refinementDiscontinuity:
          current.metrics!.refinementDiscontinuity,
        abruptPoppingAbsent:
          current.metrics!.abruptPoppingAbsent,
      },
      slow: {
        completed: true,
        recognizableMs: slow.metrics!.recognizableMs,
        refinementDiscontinuity:
          slow.metrics!.refinementDiscontinuity,
        abruptPoppingAbsent: slow.metrics!.abruptPoppingAbsent,
      },
      cancellation: {
        completed: true,
        abortControllerUsed:
          cancellation.metrics!.abortControllerUsed,
        latencyMs: cancellation.metrics!.cancellationLatencyMs,
        staleRequestCount:
          cancellation.metrics!.staleRequestCount,
        staleBytes: cancellation.metrics!.staleBytes,
      },
      requestedPages: telemetry.metrics!.requestedPages,
      decodedPages: telemetry.metrics!.decodedPages,
      residentPages: telemetry.metrics!.residentPages,
      evictedPages: telemetry.metrics!.evictedPages,
    },
  }
}

export function deriveSurfaceStreamingTrace(
  input: unknown,
  expectedContextSha256: string,
) {
  const trace = input as
    | (Partial<GateR1EvidenceEnvelope> & {
        network?: {
          current?: unknown
          slow?: unknown
          cancellation?: unknown
        }
        sparkInternalCapabilities?: Record<string, unknown>
        observableSamples?: {
          activeSplatMeshCounts?: unknown
          configuredMaxPagedSplats?: unknown
          appOwnedPrefetchReuse?: unknown
          assumedPrefetchReuse?: unknown
        }
      })
    | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'surface-streaming-network-trace' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !==
      GATE_R1_SCENARIOS['surface-streaming-network-trace'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('surface-streaming-envelope')
  }
  const current = deriveRawNetworkTrace(trace?.network?.current)
  const slow = deriveRawNetworkTrace(trace?.network?.slow)
  const cancellation = deriveRawNetworkTrace(
    trace?.network?.cancellation,
  )
  if (
    current.failures.length > 0 ||
    slow.failures.length > 0 ||
    cancellation.failures.length > 0
  ) {
    failures.push('surface-streaming-network')
  }
  const unsupported = trace?.sparkInternalCapabilities
  if (
    unsupported?.requestedPages !== 'unsupported' ||
    unsupported?.decodedPages !== 'unsupported' ||
    unsupported?.residentPages !== 'unsupported' ||
    unsupported?.evictedPages !== 'unsupported' ||
    unsupported?.requestReprioritization !== 'unsupported' ||
    unsupported?.staleRequestCancellation !== 'unsupported'
  ) {
    failures.push('surface-streaming-unsupported-contract')
  }
  const substitute = trace?.observableSamples
  if (
    !Array.isArray(substitute?.activeSplatMeshCounts) ||
    substitute.activeSplatMeshCounts.length === 0 ||
    substitute.activeSplatMeshCounts.some(
      (value) => !nonnegativeInteger(value),
    ) ||
    !nonnegativeInteger(substitute?.configuredMaxPagedSplats) ||
    substitute.configuredMaxPagedSplats === 0 ||
    !['confirmed', 'unsupported'].includes(
      String(substitute?.appOwnedPrefetchReuse),
    ) ||
    substitute?.assumedPrefetchReuse !== false
  ) {
    failures.push('surface-streaming-substitute')
  }
  if (failures.length > 0) {
    return { failures: uniqueFailures(failures) }
  }
  const validSubstitute = substitute!
  return {
    failures: [],
    metrics: {
      current: {
        completed: true,
        recognizableMs: current.metrics!.recognizableMs,
        refinementDiscontinuity:
          current.metrics!.refinementDiscontinuity,
        abruptPoppingAbsent:
          current.metrics!.abruptPoppingAbsent,
      },
      slow: {
        completed: true,
        recognizableMs: slow.metrics!.recognizableMs,
        refinementDiscontinuity:
          slow.metrics!.refinementDiscontinuity,
        abruptPoppingAbsent: slow.metrics!.abruptPoppingAbsent,
      },
      cancellation: {
        completed: true,
        abortControllerUsed:
          cancellation.metrics!.abortControllerUsed,
        latencyMs: cancellation.metrics!.cancellationLatencyMs,
        staleRequestCount:
          cancellation.metrics!.staleRequestCount,
        staleBytes: cancellation.metrics!.staleBytes,
      },
      httpRangeRequestCount: Math.max(
        current.metrics!.rangeRequestCount,
        slow.metrics!.rangeRequestCount,
        cancellation.metrics!.rangeRequestCount,
      ),
      requestedBytes: Math.max(
        current.metrics!.requestedBytes,
        slow.metrics!.requestedBytes,
        cancellation.metrics!.requestedBytes,
      ),
      activeSplatMeshCount: Math.max(
        ...(validSubstitute.activeSplatMeshCounts as number[]),
      ),
      maxPagedSplats:
        validSubstitute.configuredMaxPagedSplats as number,
      appOwnedPrefetchReuse: validSubstitute.appOwnedPrefetchReuse,
    },
  }
}

type TransitionRecord = Record<string, unknown> & {
  totalMs?: unknown
  readyContentDelayMs?: unknown
  maxCanvasCount?: unknown
  gpuRuntimeOverlapCount?: unknown
  colorExposureDelta?: unknown
  colorExposureDeltaUnit?: unknown
}

type TransitionLifecycleTrace = Partial<GateR1EvidenceEnvelope> & {
  spaceToSurface?: TransitionRecord
  surfaceToSpace?: TransitionRecord
}

export function deriveTransitionLifecycleTrace(
  input: unknown,
  expectedContextSha256: string,
) {
  const trace = input as TransitionLifecycleTrace | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'transition-lifecycle-trace' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !==
      GATE_R1_SCENARIOS['transition-lifecycle-trace'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('transition-lifecycle-envelope')
  }
  const forward = deriveRawTransitionTrace(trace?.spaceToSurface)
  const reverse = deriveRawTransitionTrace(trace?.surfaceToSpace)
  if (
    forward.failures.length > 0 ||
    reverse.failures.length > 0
  ) {
    failures.push('transition-lifecycle-content')
  }
  return {
    failures: uniqueFailures(failures),
    ...(failures.length === 0
      ? {
          metrics: {
            spaceToSurface: {
              spaceDisposeMs: forward.metrics!.disposeMs,
              surfaceInitializeMs:
                forward.metrics!.initializeMs,
              surfaceRecognizableMs:
                forward.metrics!.recognizableMs,
              totalMs: forward.metrics!.totalMs,
              readyContentDelayMs:
                forward.metrics!.readyContentDelayMs,
              maxCanvasCount: forward.metrics!.maxCanvasCount,
              gpuRuntimeOverlapCount:
                forward.metrics!.gpuRuntimeOverlapCount,
              colorExposureDelta:
                forward.metrics!.colorExposureDelta,
              colorExposureDeltaUnit: 'stops',
            },
            surfaceToSpace: {
              surfaceDisposeMs: reverse.metrics!.disposeMs,
              spaceInitializeMs: reverse.metrics!.initializeMs,
              spaceRecognizableMs:
                reverse.metrics!.recognizableMs,
              totalMs: reverse.metrics!.totalMs,
              readyContentDelayMs:
                reverse.metrics!.readyContentDelayMs,
              maxCanvasCount: reverse.metrics!.maxCanvasCount,
              gpuRuntimeOverlapCount:
                reverse.metrics!.gpuRuntimeOverlapCount,
              colorExposureDelta:
                reverse.metrics!.colorExposureDelta,
              colorExposureDeltaUnit: 'stops',
            },
          },
        }
      : {}),
  }
}

type RecoveryRecord = {
  triggered?: unknown
  recovered?: unknown
  durationMs?: unknown
}

type SoakRecoveryTrace = Partial<GateR1EvidenceEnvelope> & {
  durationMs?: unknown
  lateWindowMemory?: {
    cpuBaselineBytes?: unknown
    cpuEndBytes?: unknown
    gpuBaselineBytes?: unknown
    gpuEndBytes?: unknown
  }
  recoveries?: {
    webgpuDeviceLoss?: RecoveryRecord
    webglContextLoss?: RecoveryRecord
    routeExitReentry?: {
      completed?: unknown
      resourceDelta?: unknown
    }
    uploadInterruption?: {
      interrupted?: unknown
      resumed?: unknown
      resumeLatencyMs?: unknown
    }
  }
  cleanup?: {
    workersAtBaseline?: unknown
    requestsAtBaseline?: unknown
    listenersAtBaseline?: unknown
    physicsWorldsAtBaseline?: unknown
    pagesAtBaseline?: unknown
    canvasesAtBaseline?: unknown
    gpuRuntimesAtBaseline?: unknown
    maxCanvasCount?: unknown
    gpuRuntimeOverlapCount?: unknown
  }
}

export function deriveSoakRecoveryTrace(
  input: unknown,
  expectedContextSha256: string,
) {
  const trace = input as SoakRecoveryTrace | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'soak-recovery-trace' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !== GATE_R1_SCENARIOS['soak-recovery-trace'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('soak-recovery-envelope')
  }
  const raw = deriveRawSoakTrace(trace)
  if (raw.failures.length > 0) failures.push('soak-recovery-content')
  if (failures.length > 0) {
    return { failures: uniqueFailures(failures) }
  }
  return {
    failures: [],
    metrics: {
      durationMs: raw.metrics!.durationMs,
      cpuMemoryGrowthPercent:
        raw.metrics!.cpuMemoryGrowthPercent,
      gpuMemoryGrowthPercent:
        raw.metrics!.gpuMemoryGrowthPercent,
      webgpuRecoveryMs: raw.metrics!.webgpuRecoveryMs,
      webglRecoveryMs: raw.metrics!.webglRecoveryMs,
      routeReentryResourceDelta:
        raw.metrics!.cleanupAtBaseline ? 0 : 1,
      uploadInterruptionRecovered:
        raw.metrics!.uploadResumeLatencyMs !== undefined,
      cleanup: {
        workersAtBaseline: raw.metrics!.cleanupAtBaseline,
        requestsAtBaseline: raw.metrics!.cleanupAtBaseline,
        listenersAtBaseline: raw.metrics!.cleanupAtBaseline,
        physicsWorldsAtBaseline: raw.metrics!.cleanupAtBaseline,
        pagesAtBaseline: raw.metrics!.cleanupAtBaseline,
        canvasesAtBaseline: raw.metrics!.cleanupAtBaseline,
        gpuRuntimesAtBaseline: raw.metrics!.cleanupAtBaseline,
        maxCanvasCount: raw.metrics!.maxCanvasCount,
        gpuRuntimeOverlapCount:
          raw.metrics!.gpuRuntimeOverlapCount,
      },
    },
  }
}

export function deriveVisualMeasurementTrace(
  input: unknown,
  expectedContextSha256: string,
) {
  const trace = input as
    | (Partial<GateR1EvidenceEnvelope> & {
        rawMeasurements?: {
          trueBlackSamples?: unknown
          splatBlackEdgeSamples?: unknown
          transparentOverdrawSamples?: unknown
          meshSplatOcclusionSamples?: unknown
          bloomSamples?: unknown
          dynamicLightingSamples?: unknown
        }
        colorPipeline?: {
          spaceRenderer?: Record<string, unknown>
          surfaceRenderer?: Record<string, unknown>
          textureMaterialAnnotations?: unknown
          postProcessingOutput?: unknown
        }
        captureSetPath?: unknown
        captureSetSha256?: unknown
      })
    | undefined
  const failures: string[] = []
  if (
    !trace ||
    trace.version !== 1 ||
    trace.kind !== 'visual-measurement' ||
    trace.candidate !== GATE_R1_ARCHITECTURE ||
    trace.architectureTarget !== GATE_R1_ARCHITECTURE ||
    trace.scenario !== GATE_R1_SCENARIOS['visual-measurement'] ||
    !isValidIso8601(trace.capturedAt) ||
    trace.gateR1ContextSha256 !== expectedContextSha256 ||
    !EVIDENCE_ID_PATTERN.test(trace.runSessionId ?? '')
  ) {
    failures.push('visual-measurement-envelope')
  }
  const raw = trace?.rawMeasurements
  const rateSamples = [
    raw?.trueBlackSamples,
    raw?.splatBlackEdgeSamples,
  ]
  const overdrawSamples = raw?.transparentOverdrawSamples
  const occlusionSamples = raw?.meshSplatOcclusionSamples as
    | Array<{
        expectedOccluded?: unknown
        observedOccluded?: unknown
      }>
    | undefined
  const bloomSamples = raw?.bloomSamples as
    | Array<{
        disabledLuminance?: unknown
        enabledLuminance?: unknown
      }>
    | undefined
  const dynamicSamples = raw?.dynamicLightingSamples as
    | Array<{
        lightIntensity?: unknown
        measuredLuminance?: unknown
      }>
    | undefined
  if (
    rateSamples.some(
      (samples) =>
        !Array.isArray(samples) ||
        samples.length === 0 ||
        samples.some(
          (value) =>
            !finiteNonnegative(value) ||
            (value as number) > 1,
        ),
    ) ||
    !Array.isArray(overdrawSamples) ||
    overdrawSamples.length === 0 ||
    overdrawSamples.some((value) => !finiteNonnegative(value)) ||
    !Array.isArray(occlusionSamples) ||
    occlusionSamples.length === 0 ||
    occlusionSamples.some(
      (sample) =>
        typeof sample?.expectedOccluded !== 'boolean' ||
        typeof sample?.observedOccluded !== 'boolean',
    ) ||
    !Array.isArray(bloomSamples) ||
    bloomSamples.length === 0 ||
    bloomSamples.some(
      (sample) =>
        !finiteNonnegative(sample?.disabledLuminance) ||
        !finiteNonnegative(sample?.enabledLuminance),
    ) ||
    !Array.isArray(dynamicSamples) ||
    dynamicSamples.length < 2 ||
    dynamicSamples.some(
      (sample) =>
        !finiteNonnegative(sample?.lightIntensity) ||
        !finiteNonnegative(sample?.measuredLuminance),
    )
  ) {
    failures.push('visual-measurement-content')
  }
  const colors = trace?.colorPipeline
  for (const backend of [
    'spaceRenderer',
    'surfaceRenderer',
  ] as const) {
    if (
      colors?.[backend]?.workingColorSpace !== 'linear-srgb' ||
      colors?.[backend]?.outputColorSpace !== 'srgb' ||
      colors?.[backend]?.toneMapping !== 'neutral'
    ) {
      failures.push('visual-measurement-color')
    }
  }
  if (
    colors?.textureMaterialAnnotations !== true ||
    colors?.postProcessingOutput !== true ||
    !isSafeEvidenceRelativePath(trace?.captureSetPath) ||
    !SHA256_PATTERN.test(String(trace?.captureSetSha256 ?? ''))
  ) {
    failures.push('visual-measurement-content')
  }
  if (failures.length > 0) {
    return { failures: uniqueFailures(failures) }
  }
  const validRates = rateSamples as number[][]
  const validOverdraw = overdrawSamples as number[]
  const validOcclusion = occlusionSamples!
  const validBloom = bloomSamples!
  const validDynamic = [...dynamicSamples!].sort(
    (left, right) =>
      (left.lightIntensity as number) -
      (right.lightIntensity as number),
  )
  const meshSplatOcclusion = validOcclusion.every(
    (sample) =>
      sample.expectedOccluded === sample.observedOccluded,
  )
  const bloomPostProcessing = validBloom.every(
    (sample) =>
      (sample.enabledLuminance as number) >
      (sample.disabledLuminance as number),
  )
  const dynamicLightingCompatibility =
    (validDynamic[0].lightIntensity as number) <
      (validDynamic.at(-1)!.lightIntensity as number) &&
    validDynamic.every(
      (sample, index) =>
        index === 0 ||
        (sample.measuredLuminance as number) >=
          (validDynamic[index - 1].measuredLuminance as number),
    ) &&
    (validDynamic[0].measuredLuminance as number) <
      (validDynamic.at(-1)!.measuredLuminance as number)
  return {
    failures: [],
    metrics: {
      trueBlackContamination: Math.max(...validRates[0]),
      splatBlackEdgeContamination: Math.max(...validRates[1]),
      transparentOverdrawRatio: Math.max(...validOverdraw),
      meshSplatOcclusion,
      bloomPostProcessing,
      dynamicLightingCompatibility,
      colorPipeline: colors,
    },
  }
}

export function validateVisualHumanReview(
  input: unknown,
  expectedCaptureSetSha256 = '',
  supportedDeviceIds: string[] = [],
  requiredScenarios: string[] = [],
  captureDeviceIds: string[] = [],
  captureScenarios: string[] = [],
): string[] {
  return validateVisualReview(input, {
    captureSetSha256: expectedCaptureSetSha256,
    supportedDeviceIds,
    requiredScenarios,
    captureDeviceIds,
    captureScenarios,
  })
}

import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import type {
  GateR1Evidence,
  RendererDecisionInput,
} from '../src/contracts/gateContracts.ts'
import {
  computeGateR1ContextSha256,
  GATE_R1_ARCHITECTURE,
  GATE_R1_SCENARIOS,
  type GateR1EvidenceDescriptor,
} from '../src/contracts/r1EvidenceBundle.ts'

export const SPLIT =
  'split-webgpu-space-webgl2-spark-surface' as const
export const UNIFIED = 'unified-webgl2-spark' as const

const sha = (character: string) => character.repeat(64)

export const referencePc = {
  deviceId: 'atlas-reference-desktop-1',
  os: { name: 'Windows', version: '11 24H2' },
  cpu: 'Reference CPU',
  gpu: { adapter: 'Reference GPU', driver: '32.0.0.1' },
  ramGiB: 32,
  display: { widthPx: 2560, heightPx: 1440, devicePixelRatio: 1 },
  powerMode: 'best-performance',
  browser: { name: 'Chromium', version: '140.0.0.0' },
  capabilities: { webgpu: 'passed' as const, webgl2: 'passed' as const },
  inputProfile: 'keyboard-mouse-pointer-lock' as const,
  runTimestamp: '2026-07-19T11:30:00.000Z',
  scenario: 'candidate-s-reference-pc-full-route' as const,
  sessionId: 'atlas-r1-session-1',
}

export const surfaceProductScope = {
  scopeVersion: 'ai-research-landing-basin-first-person-v2' as const,
  status: 'accepted' as const,
  movement: 'first-person-walk-run' as const,
  boundary: 'authored-visible-capture-complete-region' as const,
  interactionAuthority: 'independent-gameplay-proxy' as const,
  worldStateMechanism: 'persistent-mesh-mechanism' as const,
  routeState: 'blocked-before-activation-open-after-activation' as const,
  lifecycle: 'space-surface-space' as const,
  requirements: {
    boundedFreeWalking: true as const,
    running: true as const,
    authoredVisibleBoundary: true as const,
    gameplayMesh: true as const,
    collider: true as const,
    navmesh: true as const,
    interactionProxy: true as const,
    proximityCue: true as const,
    focus: true as const,
    explicitActivate: true as const,
    persistentMeshWorldState: true as const,
    routeBlockedBeforeActivation: true as const,
    routeTraversableAfterActivation: true as const,
    returnBeacon: true as const,
    alignmentCheckpoints: true as const,
    movementLedger: true as const,
    interactionLedger: true as const,
    activatedStateRecovery: true as const,
    deliberateSurfaceExitReset: true as const,
    spaceSurfaceSpaceLifecycle: true as const,
  },
  exclusions: ['shooting', 'projectiles', 'explosions', 'terrain-destruction', 'splat-native-rigid-body-physics', 'frame-critical-splat-raycasts', 'vehicles', 'npcs', 'missions', 'knowledge-presentation'],
  constraints: ['bounded landing basin'],
  retestTriggers: ['vehicle traversal'],
  publicApiConfirmed: ['camera-foveation-priority', 'global-max-paged-splats-budget', 'disposal', 'reinitialization'],
  publicApiUnsupported: ['target-header-prefetch', 'target-root-prefetch', 'velocity-corridor-prefetch', 'request-reprioritization', 'stale-request-cancellation', 'exact-requested-page-telemetry', 'exact-decoded-page-telemetry', 'exact-resident-page-telemetry', 'exact-evicted-page-telemetry'],
  substituteEvidence: ['http-range-ledger'],
}

const metric = (
  measured: number | string | boolean,
  operator: 'eq' | 'gte' | 'lte',
  value: number | string | boolean,
  character = '8',
) => ({
  passed: true,
  result: 'passed' as const,
  measured,
  threshold: { operator, value },
  evidenceSha256: sha(character),
})

export function passingGateR1Evidence(): GateR1Evidence {
  return {
    version: 2,
    status: 'passed',
    gateR1ContextSha256: sha('c'),
    gateR1EvidenceBundlePath: 'gate-r1/evidence-bundle.json',
    gateR1EvidenceBundleSha256: sha('e'),
    candidate: SPLIT,
    referencePc,
    evidenceBindings: {
      desktopPerformance: 'desktop-reference',
      spaceStreaming: 'space-streaming',
      surfaceStreaming: 'surface-streaming',
      transitions: 'runtime-transitions',
      soakRecovery: 'compound-soak',
      sparkFrameLedger: 'surface-spark-ledger',
      movementLedger: 'surface-movement-ledger',
      interactionLedger: 'surface-interaction-ledger',
      alignmentCheckpoints: 'surface-alignment-checkpoints',
      visualMeasurement: 'cross-runtime-visual',
      visualReview: 'visual-review',
    },
    timing: {
      spaceRoute: {
        durationMs: 75_000,
        controlKeyframes: 4_500,
        controlHz: 60,
        fixedPhysicsHz: 60,
        renderedFrameCount: 'device-dependent',
        transitionExcluded: true,
        evidenceSha256: sha('1'),
      },
      surfaceRoute: {
        durationMs: 90_000,
        controlKeyframes: 5_400,
        controlHz: 60,
        fixedPhysicsHz: 60,
        renderedFrameCount: 'device-dependent',
        transitionExcluded: true,
        evidenceSha256: sha('2'),
      },
      warmupMs: 180_000,
      compoundSoakMs: 1_200_000,
      transitionsMeasuredSeparately: true,
      evidenceSha256: sha('3'),
    },
    performance: {
      referenceDesktopFps: metric(60.4, 'gte', 60),
      referenceDesktopFrameTimeP95Ms: metric(16.4, 'lte', 20),
      referenceDesktopDroppedFrameRate: metric(0.004, 'lte', 0.01),
      referenceDesktopLongFrameRate: metric(0.004, 'lte', 0.01),
      sparkUpdateLatencyP95Ms: metric(8, 'lte', 12),
      transparentOverdrawRatio: metric(1.7, 'lte', 2),
    },
    surfacePlayability: {
      proxyToSourceAlignmentErrorMax: metric(0.08, 'lte', 0.1),
      intendedActivationSuccessRate: metric(1, 'eq', 1),
      falseActivationCount: metric(0, 'eq', 0),
      duplicateStateTransitionCount: metric(0, 'eq', 0),
      pcInteractionAcknowledgementP95Ms: metric(80, 'lte', 100),
      fallThroughCount: metric(0, 'eq', 0),
      unintendedBoundaryEscapeCount: metric(0, 'eq', 0),
      hardStuckIntervalsOver500Ms: metric(0, 'eq', 0),
      unexplainedPositionJumpsOver075M: metric(0, 'eq', 0),
      rapidTurnBlankRenderedFrames: metric(0, 'eq', 0),
      proximityCueObserved: metric(true, 'eq', true),
      focusAcquired: metric(true, 'eq', true),
      routeBlockedBeforeActivation: metric(true, 'eq', true),
      routeTraversableAfterActivation: metric(true, 'eq', true),
      persistentStateRecovered: metric(true, 'eq', true),
      deliberateSurfaceExitReset: metric(true, 'eq', true),
      returnBeaconActivated: metric(true, 'eq', true),
      spaceSurfaceSpaceLifecycleCompleted: metric(true, 'eq', true),
    },
    transitions: {
      spaceToSurface: {
        spaceDisposeMs: 320,
        surfaceInitializeMs: 640,
        surfaceRecognizableMs: 1_200,
        totalMs: 2_160,
        readyContentDelayMs: 0,
        maxCanvasCount: 1,
        gpuRuntimeOverlapCount: 0,
        colorExposureDelta: 0.08,
        colorExposureDeltaUnit: 'stops',
        evidenceSha256: sha('7'),
      },
      surfaceToSpace: {
        surfaceDisposeMs: 280,
        spaceInitializeMs: 510,
        spaceRecognizableMs: 900,
        totalMs: 1_690,
        readyContentDelayMs: 0,
        maxCanvasCount: 1,
        gpuRuntimeOverlapCount: 0,
        colorExposureDelta: 0.06,
        colorExposureDeltaUnit: 'stops',
        evidenceSha256: sha('7'),
      },
    },
    streaming: {
      currentNetwork: metric(true, 'eq', true),
      slowNetwork: metric(true, 'eq', true),
      midflightCancellation: metric(true, 'eq', true),
      staleRequestCount: metric(0, 'lte', 0),
      staleBytes: metric(512_000, 'lte', 1_048_576),
      cancellationLatencyMs: metric(240, 'lte', 1_000),
      spaceRecognizableMs: metric(1_500, 'lte', 2_000),
      surfaceRecognizableMs: metric(4_200, 'lte', 5_000),
      refinementDiscontinuity: metric(0.08, 'lte', 0.12),
      abruptPoppingAbsent: metric(true, 'eq', true),
      spaceRequestedPageCount: metric(18, 'gte', 0),
      spaceDecodedPageCount: metric(16, 'gte', 0),
      spaceResidentPageCount: metric(12, 'gte', 0),
      spaceEvictedPageCount: metric(4, 'gte', 0),
      surfaceRangeRequestCount: metric(24, 'gte', 0),
      surfaceRequestedBytes: metric(8_388_608, 'gte', 0),
      surfaceActiveSplatMeshCount: metric(1, 'gte', 0),
      surfaceMaxPagedSplats: metric(2_000_000, 'gte', 0),
      appOwnedPrefetchReuse: {
        result: 'unsupported',
        assumedReuse: false,
        evidenceSha256: sha('4'),
      },
    },
    visual: {
      trueBlackContamination: metric(0.002, 'lte', 0.01),
      splatBlackEdgeContamination: metric(0.008, 'lte', 0.02),
      meshSplatOcclusion: metric(true, 'eq', true),
      colorPipeline: {
        spaceRenderer: {
          workingColorSpace: 'linear-srgb',
          outputColorSpace: 'srgb',
          toneMapping: 'neutral',
          evidenceSha256: sha('7'),
        },
        surfaceRenderer: {
          workingColorSpace: 'linear-srgb',
          outputColorSpace: 'srgb',
          toneMapping: 'neutral',
          evidenceSha256: sha('7'),
        },
        textureMaterialAnnotations: {
          verified: true,
          evidenceSha256: sha('7'),
        },
        postProcessingOutput: {
          verified: true,
          evidenceSha256: sha('7'),
        },
        crossRuntimeComparisonEvidenceSha256: sha('7'),
      },
      bloomPostProcessing: metric(true, 'eq', true),
      dynamicLightingCompatibility: metric(true, 'eq', true),
      userVisualApproval: {
        approved: true,
        reviewedBy: 'user',
        reviewedAt: '2026-07-19T12:00:00.000Z',
        evidenceId: 'visual-review',
        reviewPath: 'gate-r1/visual-review.json',
        reviewSha256: sha('5'),
      },
    },
    lifecycle: {
      soakDurationMs: metric(1_200_000, 'eq', 1_200_000),
      cpuMemoryGrowthPercent: metric(3.1, 'lte', 5),
      gpuMemoryGrowthPercent: metric(3.4, 'lte', 5),
      webgpuRecoveryMs: metric(3_000, 'lte', 5_000),
      webglRecoveryMs: metric(3_500, 'lte', 5_000),
      routeReentryResourceDelta: metric(0, 'eq', 0),
      workersAtBaseline: metric(true, 'eq', true),
      requestsAtBaseline: metric(true, 'eq', true),
      listenersAtBaseline: metric(true, 'eq', true),
      physicsWorldsAtBaseline: metric(true, 'eq', true),
      pagesAtBaseline: metric(true, 'eq', true),
      canvasesAtBaseline: metric(true, 'eq', true),
      gpuRuntimesAtBaseline: metric(true, 'eq', true),
      uploadInterruptionRecovered: metric(true, 'eq', true),
      maxCanvasCount: metric(1, 'eq', 1),
      gpuRuntimeOverlapCount: metric(0, 'eq', 0),
    },
    sparkAccounting: {
      autoUpdate: false,
      updateBeforeRender: true,
      updateLatencyScope: 'awaited-spark-update-only',
      frameLedgerPath: 'gate-r1/spark-frame-ledger.json',
      surface: {
        renderedFrames: 2_700,
        sparkUpdateCalls: 2_700,
        framesWithZeroSparkUpdates: 0,
        framesWithMultipleSparkUpdates: 0,
        maxSparkUpdatesInOneFrame: 1,
        evidenceId: 'surface-spark-ledger',
        evidenceSha256: sha('6'),
        frameLedgerSha256: sha('a'),
      },
    },
  }
}

export function passingSplitInput(): RendererDecisionInput {
  return {
    r0: {
      status: 'evaluated',
      reportSha256: sha('a'),
      allRequiredCapabilitiesConfirmed: false,
    },
    assets: {
      version: 2,
      status: 'passed',
      architectureTarget: SPLIT,
      gateR0ReportSha256: sha('a'),
      space: {
        automatedStatus: 'passed',
        humanApproval: true,
        assetSetSha256: sha('b'),
      },
      surface: {
        automatedStatus: 'passed',
        humanApproval: true,
        assetSetSha256: sha('c'),
      },
      surfaceProductScope,
    },
    assetReadinessDocumentSha256: sha('0'),
    r1: passingGateR1Evidence(),
    gateR1SummarySha256: sha('7'),
    userDecision: {
      environmentLanguage: 'primary',
      decidedBy: 'user',
      decidedAt: '2026-07-19T12:00:00.000Z',
      rationale:
        'Use WebGPU mesh rendering in Space and bounded Spark rendering on Surface.',
      acceptedSurfaceScopeVersion:
        'ai-research-landing-basin-first-person-v2',
      acceptedConstraints: ['bounded landing basin'],
    },
    candidates: {
      [SPLIT]: { passedHardGates: true },
      [UNIFIED]: { passedHardGates: false },
    },
  }
}

function writeJsonFixture(path: string, value: unknown): string {
  mkdirSync(dirname(path), { recursive: true })
  const bytes = `${JSON.stringify(value, null, 2)}\n`
  writeFileSync(path, bytes)
  return createHash('sha256').update(bytes).digest('hex')
}

function frameTimes(
  durationMs: number,
  framesPerSecond: number,
): number[] {
  const frameCount = Math.round(
    (durationMs / 1_000) * framesPerSecond,
  )
  return Array.from({ length: frameCount }, () =>
    durationMs / frameCount,
  )
}

function evidenceEnvelope(
  kind: keyof typeof GATE_R1_SCENARIOS,
  evidenceId: string,
  contextSha256: string,
) {
  return {
    version: 1 as const,
    kind,
    evidenceId,
    candidate: GATE_R1_ARCHITECTURE,
    architectureTarget: GATE_R1_ARCHITECTURE,
    scenario: GATE_R1_SCENARIOS[kind],
    capturedAt: '2026-07-19T12:00:00.000Z',
    gateR1ContextSha256: contextSha256,
  }
}

function bindMetric(
  metricValue: GateR1Evidence['performance']['referenceDesktopFps'],
  evidenceSha256: string,
): void {
  metricValue.evidenceSha256 = evidenceSha256
}

function rawRoute(
  durationMs: number,
  framesPerSecond: number,
  controlKeyframes: number,
) {
  const frameCount = Math.round(
    (durationMs / 1_000) * framesPerSecond,
  )
  const frameDurationMs = durationMs / frameCount
  const controlsPerFrame = Math.floor(
    controlKeyframes / frameCount,
  )
  const remainder = controlKeyframes % frameCount
  return {
    expectedDurationMs: durationMs,
    expectedControlKeyframes: controlKeyframes,
    fixedPhysicsHz: 60,
    transitionExcluded: true,
    frames: Array.from({ length: frameCount }, (_, index) => {
      const frameStartMs = index * frameDurationMs
      const samples =
        controlsPerFrame + (index < remainder ? 1 : 0)
      return {
        acceptedFrameIndex: index,
        frameStartMs,
        frameEndMs: frameStartMs + frameDurationMs,
        frameDurationMs,
        routeElapsedMs: frameStartMs,
        visibilityState: 'visible',
        controlSampleCount: samples,
        physicsStepCount: samples,
      }
    }),
  }
}

function rawNetworkRun(
  id: string,
  recognizableMs: number,
  stale = false,
) {
  return {
    startedAtMs: 0,
    recognizableAtMs: recognizableMs,
    completedAtMs: recognizableMs + 500,
    abruptPoppingEvents: 0,
    refinementSamples: [
      { atMs: recognizableMs, discontinuity: 0.04 },
      { atMs: recognizableMs + 500, discontinuity: 0.08 },
    ],
    requests: [
      {
        requestId: `${id}-request`,
        resourceId: `${id}-resource`,
        url: `/${id}.bin`,
        range: 'bytes=0-511999',
        generationId: stale ? 'generation-old' : 'generation-current',
        targetId: stale ? 'old-target' : 'rag',
        priority: stale ? 1 : 10,
        requestedAtMs: 10,
        firstByteAtMs: stale ? null : 20,
        completedAtMs: stale ? null : 100,
        abortedAtMs: stale ? 250 : null,
        bytesReceived: 512_000,
        abortSignalAborted: stale,
        cancellationReason: stale ? 'target-changed' : null,
        classification: stale ? 'stale' : 'active',
        reprioritizationEvents: stale
          ? []
          : [{ atMs: 15, priority: 20 }],
      },
    ],
    cancellationRequestedAtMs: stale ? 10 : null,
  }
}

function rawTransition(direction: 'space-to-surface' | 'surface-to-space') {
  const forward = direction === 'space-to-surface'
  const source = forward ? 'space' : 'surface'
  const destination = forward ? 'surface' : 'space'
  return {
    direction,
    events: [
      { type: `${source}-dispose-start`, atMs: 0 },
      { type: `${source}-dispose-end`, atMs: 100 },
      { type: `${source}-canvas-destroyed`, atMs: 100 },
      { type: `${source}-gpu-released`, atMs: 110 },
      {
        type: `${destination}-runtime-create-start`,
        atMs: 110,
      },
      { type: `${destination}-runtime-created`, atMs: 210 },
      { type: `${destination}-recognizable`, atMs: 410 },
      { type: `${destination}-ready-content`, atMs: 410 },
      { type: `${destination}-revealed`, atMs: 410 },
    ],
    lifecycleSamples: [
      { atMs: 0, canvasCount: 1, activeGpuRuntimeCount: 1 },
      { atMs: 105, canvasCount: 0, activeGpuRuntimeCount: 0 },
      { atMs: 210, canvasCount: 1, activeGpuRuntimeCount: 1 },
    ],
    colorExposureDeltaStops: forward ? 0.08 : 0.06,
  }
}

function rawSoak() {
  const baseline = {
    workerCount: 1,
    requestCount: 0,
    listenerCount: 2,
    physicsWorldCount: 1,
    residentPageCount: 4,
    canvasCount: 1,
    gpuRuntimeCount: 1,
  }
  return {
    samples: [
      {
        atMs: 0,
        cpuMemoryBytes: 100_000_000,
        gpuMemoryBytes: 200_000_000,
        ...baseline,
      },
      {
        atMs: 900_000,
        cpuMemoryBytes: 100_000_000,
        gpuMemoryBytes: 200_000_000,
        ...baseline,
      },
      {
        atMs: 1_200_000,
        cpuMemoryBytes: 103_000_000,
        gpuMemoryBytes: 208_000_000,
        ...baseline,
      },
    ],
    events: [
      { type: 'webgpu-device-loss-start', atMs: 10 },
      { type: 'webgpu-device-loss-recovered', atMs: 3_010 },
      { type: 'webgl-context-loss-start', atMs: 4_000 },
      { type: 'webgl-context-loss-recovered', atMs: 7_500 },
      { type: 'route-exit', atMs: 8_000 },
      { type: 'route-reentry-complete', atMs: 9_000 },
      { type: 'upload-interrupted', atMs: 10_000 },
      { type: 'upload-resumed', atMs: 11_200 },
    ],
    baseline,
  }
}

export function writePassingGateR1Fixture(options: {
  evidenceRoot: string
  summaryPath?: string
  contextBindings?: {
    gateR0ReportSha256: string
    assetReadinessDocumentSha256: string
    r1TimingThresholdContractSha256: string
  }
}): {
  summary: GateR1Evidence
  summaryPath: string
  evidenceBundlePath: string
  gateR1ContextSha256: string
} {
  const gateR1Context = {
    version: 1 as const,
    createdAt: '2026-07-19T11:30:00.000Z',
    candidate: GATE_R1_ARCHITECTURE,
    architectureTarget: GATE_R1_ARCHITECTURE,
    gateR0ReportSha256:
      options.contextBindings?.gateR0ReportSha256 ?? sha('a'),
    assetReadinessDocumentSha256:
      options.contextBindings?.assetReadinessDocumentSha256 ??
      sha('0'),
    r1TimingThresholdContractSha256:
      options.contextBindings?.r1TimingThresholdContractSha256 ??
      sha('f'),
    surfaceProductScope,
    referencePc,
  }
  const contextSha256 =
    computeGateR1ContextSha256(gateR1Context)
  const relativeRoot = 'gate-r1'
  const absoluteRoot = join(options.evidenceRoot, relativeRoot)
  mkdirSync(absoluteRoot, { recursive: true })
  const capturePath = `${relativeRoot}/captures/reference.png`
  const captureBytes = Buffer.from('atlas-r1-reference-capture')
  mkdirSync(dirname(join(options.evidenceRoot, capturePath)), {
    recursive: true,
  })
  writeFileSync(join(options.evidenceRoot, capturePath), captureBytes)
  const captureSha256 = createHash('sha256')
    .update(captureBytes)
    .digest('hex')

  const desktop = {
    ...evidenceEnvelope(
      'desktop-performance-trace',
      'desktop-reference',
      contextSha256,
    ),
    surfaceSparkFrameLedgerEvidenceId: 'surface-spark-ledger',
    referencePc,
    environment: {
      testDeviceId: 'atlas-reference-desktop-1',
      deviceIdSource: 'user-input',
      platform: 'windows',
      osVersion: '11',
      browser: { name: 'Chrome', version: '140.0.0.0' },
      gpu: {
        adapter: 'Reference desktop adapter',
        vendor: 'Reference vendor',
        device: 'Reference device',
      },
      capabilities: { webgpu: true, webgl2: true },
    },
    routes: {
      space: {
        durationMs: 75_000,
        controlKeyframes: 4_500,
        fixedPhysicsHz: 60,
        transitionExcluded: true,
        frameTimesMs: frameTimes(75_000, 60),
      },
      surface: {
        durationMs: 90_000,
        controlKeyframes: 5_400,
        fixedPhysicsHz: 60,
        transitionExcluded: true,
        frameTimesMs: frameTimes(90_000, 60),
      },
    },
  }
  const spaceStreaming = {
    ...evidenceEnvelope(
      'space-streaming-network-trace',
      'space-streaming',
      contextSha256,
    ),
    network: {
      current: {
        completed: true,
        recognizableMs: 1_500,
        refinementDiscontinuity: 0.04,
        abruptPoppingAbsent: true,
      },
      slow: {
        completed: true,
        recognizableMs: 1_900,
        refinementDiscontinuity: 0.08,
        abruptPoppingAbsent: true,
      },
      cancellation: {
        completed: true,
        abortControllerUsed: true,
        latencyMs: 220,
        staleRequestCount: 0,
        staleBytes: 256_000,
      },
    },
    pageTelemetry: {
      owner: 'atlas',
      requested: 18,
      decoded: 16,
      resident: 12,
      evicted: 4,
    },
  }
  const surfaceStreaming = {
    ...evidenceEnvelope(
      'surface-streaming-network-trace',
      'surface-streaming',
      contextSha256,
    ),
    network: {
      current: {
        completed: true,
        recognizableMs: 4_000,
        refinementDiscontinuity: 0.05,
        abruptPoppingAbsent: true,
      },
      slow: {
        completed: true,
        recognizableMs: 4_200,
        refinementDiscontinuity: 0.08,
        abruptPoppingAbsent: true,
      },
      cancellation: {
        completed: true,
        abortControllerUsed: true,
        latencyMs: 240,
        staleRequestCount: 0,
        staleBytes: 512_000,
      },
    },
    sparkInternalCapabilities: {
      requestedPages: 'unsupported',
      decodedPages: 'unsupported',
      residentPages: 'unsupported',
      evictedPages: 'unsupported',
      requestReprioritization: 'unsupported',
      staleRequestCancellation: 'unsupported',
    },
    observableSubstitutes: {
      httpRangeRequestCount: 24,
      requestedBytes: 8_388_608,
      activeSplatMeshCount: 1,
      maxPagedSplats: 2_000_000,
      appOwnedPrefetchReuse: 'unsupported',
      assumedPrefetchReuse: false,
    },
  }
  const transitions = {
    ...evidenceEnvelope(
      'transition-lifecycle-trace',
      'runtime-transitions',
      contextSha256,
    ),
    spaceToSurface: {
      spaceDisposeMs: 320,
      surfaceInitializeMs: 640,
      surfaceRecognizableMs: 1_200,
      totalMs: 2_160,
      readyContentDelayMs: 0,
      maxCanvasCount: 1,
      gpuRuntimeOverlapCount: 0,
      colorExposureDelta: 0.08,
      colorExposureDeltaUnit: 'stops',
    },
    surfaceToSpace: {
      surfaceDisposeMs: 280,
      spaceInitializeMs: 510,
      spaceRecognizableMs: 900,
      totalMs: 1_690,
      readyContentDelayMs: 0,
      maxCanvasCount: 1,
      gpuRuntimeOverlapCount: 0,
      colorExposureDelta: 0.06,
      colorExposureDeltaUnit: 'stops',
    },
  }
  const soak = {
    ...evidenceEnvelope(
      'soak-recovery-trace',
      'compound-soak',
      contextSha256,
    ),
    durationMs: 1_200_000,
    lateWindowMemory: {
      cpuBaselineBytes: 100_000_000,
      cpuEndBytes: 103_000_000,
      gpuBaselineBytes: 200_000_000,
      gpuEndBytes: 208_000_000,
    },
    recoveries: {
      webgpuDeviceLoss: {
        triggered: true,
        recovered: true,
        durationMs: 3_000,
      },
      webglContextLoss: {
        triggered: true,
        recovered: true,
        durationMs: 3_500,
      },
      routeExitReentry: { completed: true, resourceDelta: 0 },
      uploadInterruption: {
        interrupted: true,
        resumed: true,
        resumeLatencyMs: 1_200,
      },
    },
    cleanup: {
      workersAtBaseline: true,
      requestsAtBaseline: true,
      listenersAtBaseline: true,
      physicsWorldsAtBaseline: true,
      pagesAtBaseline: true,
      canvasesAtBaseline: true,
      gpuRuntimesAtBaseline: true,
      maxCanvasCount: 1,
      gpuRuntimeOverlapCount: 0,
    },
  }
  const visual = {
    ...evidenceEnvelope(
      'visual-measurement',
      'cross-runtime-visual',
      contextSha256,
    ),
    rawMeasurements: {
      trueBlackSamples: [0.001, 0.002],
      splatBlackEdgeSamples: [0.004, 0.008],
      transparentOverdrawSamples: [1.2, 1.7],
      meshSplatOcclusionSamples: [
        { expectedOccluded: true, observedOccluded: true },
        { expectedOccluded: false, observedOccluded: false },
      ],
      bloomSamples: [
        { disabledLuminance: 0.2, enabledLuminance: 0.35 },
      ],
      dynamicLightingSamples: [
        { lightIntensity: 0.25, measuredLuminance: 0.18 },
        { lightIntensity: 1, measuredLuminance: 0.62 },
      ],
    },
    colorPipeline: {
      spaceRenderer: {
        workingColorSpace: 'linear-srgb',
        outputColorSpace: 'srgb',
        toneMapping: 'neutral',
      },
      surfaceRenderer: {
        workingColorSpace: 'linear-srgb',
        outputColorSpace: 'srgb',
        toneMapping: 'neutral',
      },
      textureMaterialAnnotations: true,
      postProcessingOutput: true,
    },
    captures: [{ path: capturePath, sha256: captureSha256 }],
  }
  const ledgerFrames = frameTimes(90_000, 60).map(
    (frameTime, acceptedFrameIndex) => {
      const routeElapsedMs = acceptedFrameIndex * frameTime
      return {
        acceptedFrameIndex,
        routeElapsedMs,
        sparkUpdateCalls: 1,
        updateStartedMs: routeElapsedMs + 0.1,
        updateCompletedMs: routeElapsedMs + 0.6,
        renderStartedMs: routeElapsedMs + 0.7,
      }
    },
  )
  const ledger = {
    ...evidenceEnvelope(
      'spark-frame-ledger',
      'surface-spark-ledger',
      contextSha256,
    ),
    frames: ledgerFrames,
  }
  const movementLedger = {
    ...evidenceEnvelope(
      'surface-movement-ledger',
      'surface-movement-ledger',
      contextSha256,
    ),
    expectedDurationMs: 90_000,
    samples: [0, 90_000].map((atMs, sampleIndex) => ({
      sampleIndex,
      atMs,
      position: { x: sampleIndex, y: 1.7, z: 0 },
      grounded: true,
      fallThrough: false,
      boundaryEscape: false,
      hardStuckDurationMs: 0,
      positionJumpM: 0,
      positionJumpClassification: 'none',
      rapidTurnBlankFrame: false,
    })),
  }
  const interactionLedger = {
    ...evidenceEnvelope(
      'surface-interaction-ledger',
      'surface-interaction-ledger',
      contextSha256,
    ),
    activationAttempts: [{ attemptId: 'activate-1', intended: true, activated: true, explicitActivateInput: true, inputAtMs: 40_000, acknowledgementAtMs: 40_080 }],
    stateTransitions: [{ transitionId: 'gate-open-1', from: 'blocked', to: 'open', atMs: 40_080 }],
    acceptance: {
      proximityCueObserved: true,
      focusAcquired: true,
      routeBlockedBeforeActivation: true,
      routeTraversableAfterActivation: true,
      persistentStateRecovered: true,
      deliberateSurfaceExitReset: true,
      returnBeaconActivated: true,
      spaceSurfaceSpaceLifecycleCompleted: true,
    },
  }
  const alignmentCheckpoints = {
    ...evidenceEnvelope(
      'surface-alignment-checkpoints',
      'surface-alignment-checkpoints',
      contextSha256,
    ),
    coordinateFrame: 'planet-local-meters',
    checkpoints: ['ground', 'slope', 'step', 'wall', 'research-beacon', 'return-beacon', 'interaction-proxy', 'world-state-mechanism'].map((kind, index) => ({ id: `alignment-${index + 1}`, kind, source: { x: index, y: 0, z: 0 }, proxy: { x: index + 0.08, y: 0, z: 0 }, errorM: 0.08 })),
  }

  Object.assign(desktop, {
    routes: {
      space: rawRoute(75_000, 60, 4_500),
      surface: rawRoute(90_000, 60, 5_400),
    },
  })
  Object.assign(spaceStreaming, {
    network: {
      current: rawNetworkRun('space-current', 1_500),
      slow: rawNetworkRun('space-slow', 1_900),
      cancellation: rawNetworkRun(
        'space-cancellation',
        1_700,
        true,
      ),
    },
    pageTelemetry: {
      owner: 'atlas',
      poolCapacityBytes: 12_000_000,
      events: [
        {
          pageId: 'page-1',
          assetId: 'navigation-relic',
          eventType: 'requested',
          atMs: 1,
          residentBytes: 0,
          poolOccupancyBytes: 0,
          evictionReason: null,
          priority: 10,
          generationId: 'generation-1',
        },
        {
          pageId: 'page-1',
          assetId: 'navigation-relic',
          eventType: 'decoded',
          atMs: 2,
          residentBytes: 0,
          poolOccupancyBytes: 0,
          evictionReason: null,
          priority: 10,
          generationId: 'generation-1',
        },
        {
          pageId: 'page-1',
          assetId: 'navigation-relic',
          eventType: 'resident',
          atMs: 3,
          residentBytes: 8_000_000,
          poolOccupancyBytes: 8_000_000,
          evictionReason: null,
          priority: 10,
          generationId: 'generation-1',
        },
        {
          pageId: 'page-1',
          assetId: 'navigation-relic',
          eventType: 'evicted',
          atMs: 4,
          residentBytes: 0,
          poolOccupancyBytes: 0,
          evictionReason: 'lru',
          priority: 10,
          generationId: 'generation-1',
        },
      ],
    },
  })
  Object.assign(surfaceStreaming, {
    network: {
      current: rawNetworkRun('surface-current', 4_000),
      slow: rawNetworkRun('surface-slow', 4_200),
      cancellation: rawNetworkRun(
        'surface-cancellation',
        4_100,
        true,
      ),
    },
    observableSamples: {
      activeSplatMeshCounts: [1, 1, 1],
      configuredMaxPagedSplats: 2_000_000,
      appOwnedPrefetchReuse: 'unsupported',
      assumedPrefetchReuse: false,
    },
  })
  delete (
    surfaceStreaming as unknown as Record<string, unknown>
  ).observableSubstitutes
  Object.assign(transitions, {
    spaceToSurface: rawTransition('space-to-surface'),
    surfaceToSpace: rawTransition('surface-to-space'),
  })
  Object.assign(soak, rawSoak())
  for (const key of [
    'durationMs',
    'lateWindowMemory',
    'recoveries',
    'cleanup',
  ]) {
    delete (soak as unknown as Record<string, unknown>)[key]
  }

  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEUlEQVR4nGNgYGD4zwAl/gMAD/4C/iEqNnEAAAAASUVORK5CYII=',
    'base64',
  )
  writeFileSync(join(options.evidenceRoot, capturePath), pngBytes)
  const actualCaptureSha256 = createHash('sha256')
    .update(pngBytes)
    .digest('hex')
  const captureSetPath = `${relativeRoot}/capture-set.json`
  const visualRunSessionId = 'atlas-r1-session-visual'
  const captureSet = {
    version: 1,
    captureSetId: 'candidate-s-review-captures',
    runSessionId: visualRunSessionId,
    gateR1ContextSha256: contextSha256,
    captures: [
      {
        captureId: 'cross-runtime-reference',
        path: capturePath,
        sha256: actualCaptureSha256,
        width: 2,
        height: 2,
        scenario: 'candidate-s-cross-runtime-visual',
        testDeviceId: 'atlas-reference-desktop-1',
        sourceEvidenceId: 'cross-runtime-visual',
        runSessionId: visualRunSessionId,
        gateR1ContextSha256: contextSha256,
        frameIndex: 42,
        routeElapsedMs: 700,
      },
    ],
  }
  const captureSetSha256 = writeJsonFixture(
    join(options.evidenceRoot, captureSetPath),
    captureSet,
  )
  Object.assign(visual, {
    captureSetPath,
    captureSetSha256,
  })
  delete (visual as unknown as Record<string, unknown>).captures
  const reviewPath = `${relativeRoot}/visual-review.json`
  const reviewConfirmation = {
    version: 1 as const,
    status: 'approved' as const,
    reviewedBy: 'user' as const,
    reviewedAt: '2026-07-19T12:00:00.000Z',
    captureSetSha256,
    qualityTarget: 'bruno-level' as const,
    reviewedDeviceIds: ['atlas-reference-desktop-1'],
    reviewedScenarios: ['candidate-s-cross-runtime-visual'],
    notes: 'Visual quality accepted for the renderer decision sample.',
  }
  const reviewHash = writeJsonFixture(
    join(options.evidenceRoot, reviewPath),
    reviewConfirmation,
  )

  const records = [
    ['desktop-performance-trace', 'desktop-reference', desktop],
    ['space-streaming-network-trace', 'space-streaming', spaceStreaming],
    [
      'surface-streaming-network-trace',
      'surface-streaming',
      surfaceStreaming,
    ],
    ['transition-lifecycle-trace', 'runtime-transitions', transitions],
    ['soak-recovery-trace', 'compound-soak', soak],
    ['spark-frame-ledger', 'surface-spark-ledger', ledger],
    ['surface-movement-ledger', 'surface-movement-ledger', movementLedger],
    ['surface-interaction-ledger', 'surface-interaction-ledger', interactionLedger],
    ['surface-alignment-checkpoints', 'surface-alignment-checkpoints', alignmentCheckpoints],
    ['visual-measurement', 'cross-runtime-visual', visual],
  ] as const
  const descriptors: GateR1EvidenceDescriptor[] = records.map(
    ([kind, evidenceId, content], index) => {
      const path = `${relativeRoot}/${evidenceId}.json`
      const runSessionId =
        kind === 'visual-measurement'
          ? visualRunSessionId
          : `atlas-r1-session-${index + 1}`
      const testDeviceId = 'atlas-reference-desktop-1'
      Object.assign(content, { runSessionId, testDeviceId })
      const contentSha256 = writeJsonFixture(
        join(options.evidenceRoot, path),
        content,
      )
      return {
        evidenceId,
        kind,
        path,
        sha256: contentSha256,
        schemaVersion: 1,
        candidate: GATE_R1_ARCHITECTURE,
        architectureTarget: GATE_R1_ARCHITECTURE,
        scenario: GATE_R1_SCENARIOS[kind],
        capturedAt: '2026-07-19T12:00:00.000Z',
        gateR1ContextSha256: contextSha256,
        runSessionId,
        testDeviceId,
      }
    },
  )
  const descriptor = (id: string) =>
    descriptors.find((entry) => entry.evidenceId === id)!
  const bundle = {
    version: 1 as const,
    candidate: GATE_R1_ARCHITECTURE,
    architectureTarget: GATE_R1_ARCHITECTURE,
    context: gateR1Context,
    gateR1ContextSha256: contextSha256,
    files: descriptors,
  }
  const evidenceBundlePath = join(
    absoluteRoot,
    'evidence-bundle.json',
  )
  const evidenceBundleSha256 = writeJsonFixture(
    evidenceBundlePath,
    bundle,
  )

  const summary = passingGateR1Evidence()
  summary.gateR1ContextSha256 = contextSha256
  summary.gateR1EvidenceBundleSha256 = evidenceBundleSha256
  summary.evidenceBindings.visualReview = 'visual-review'
  const desktopHash = descriptor('desktop-reference').sha256
  const spaceHash = descriptor('space-streaming').sha256
  const surfaceHash = descriptor('surface-streaming').sha256
  const transitionHash = descriptor('runtime-transitions').sha256
  const soakHash = descriptor('compound-soak').sha256
  const ledgerHash = descriptor('surface-spark-ledger').sha256
  const movementHash = descriptor('surface-movement-ledger').sha256
  const interactionHash = descriptor('surface-interaction-ledger').sha256
  const alignmentHash = descriptor('surface-alignment-checkpoints').sha256
  const visualHash = descriptor('cross-runtime-visual').sha256

  summary.timing.spaceRoute.evidenceSha256 = desktopHash
  summary.timing.surfaceRoute.evidenceSha256 = desktopHash
  summary.timing.evidenceSha256 = desktopHash
  for (const transition of [
    summary.transitions.spaceToSurface,
    summary.transitions.surfaceToSpace,
  ]) {
    transition.evidenceSha256 = transitionHash
  }
  Object.assign(summary.transitions.spaceToSurface, {
    spaceDisposeMs: 110,
    surfaceInitializeMs: 100,
    surfaceRecognizableMs: 200,
    totalMs: 410,
    readyContentDelayMs: 0,
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
    colorExposureDelta: 0.08,
    colorExposureDeltaUnit: 'stops',
  })
  Object.assign(summary.transitions.surfaceToSpace, {
    surfaceDisposeMs: 110,
    spaceInitializeMs: 100,
    spaceRecognizableMs: 200,
    totalMs: 410,
    readyContentDelayMs: 0,
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
    colorExposureDelta: 0.06,
    colorExposureDeltaUnit: 'stops',
  })
  for (const metricValue of [
    summary.performance.referenceDesktopFps,
    summary.performance.referenceDesktopFrameTimeP95Ms,
    summary.performance.referenceDesktopDroppedFrameRate,
    summary.performance.referenceDesktopLongFrameRate,
  ]) {
    bindMetric(metricValue, desktopHash)
  }
  summary.performance.referenceDesktopFps.measured = 60
  summary.performance.referenceDesktopFrameTimeP95Ms.measured =
    90_000 / 5_400
  summary.performance.referenceDesktopDroppedFrameRate.measured = 0
  summary.performance.referenceDesktopLongFrameRate.measured = 0
  bindMetric(summary.performance.sparkUpdateLatencyP95Ms, ledgerHash)
  summary.performance.sparkUpdateLatencyP95Ms.measured = 0.5
  bindMetric(summary.performance.transparentOverdrawRatio, visualHash)

  bindMetric(
    summary.surfacePlayability.proxyToSourceAlignmentErrorMax,
    alignmentHash,
  )
  for (const metricValue of [
    summary.surfacePlayability.intendedActivationSuccessRate,
    summary.surfacePlayability.falseActivationCount,
    summary.surfacePlayability.duplicateStateTransitionCount,
    summary.surfacePlayability.pcInteractionAcknowledgementP95Ms,
    summary.surfacePlayability.proximityCueObserved,
    summary.surfacePlayability.focusAcquired,
    summary.surfacePlayability.routeBlockedBeforeActivation,
    summary.surfacePlayability.routeTraversableAfterActivation,
    summary.surfacePlayability.persistentStateRecovered,
    summary.surfacePlayability.deliberateSurfaceExitReset,
    summary.surfacePlayability.returnBeaconActivated,
    summary.surfacePlayability.spaceSurfaceSpaceLifecycleCompleted,
  ]) {
    bindMetric(metricValue, interactionHash)
  }
  for (const metricValue of [
    summary.surfacePlayability.fallThroughCount,
    summary.surfacePlayability.unintendedBoundaryEscapeCount,
    summary.surfacePlayability.hardStuckIntervalsOver500Ms,
    summary.surfacePlayability.unexplainedPositionJumpsOver075M,
    summary.surfacePlayability.rapidTurnBlankRenderedFrames,
  ]) {
    bindMetric(metricValue, movementHash)
  }

  for (const metricValue of [
    summary.streaming.currentNetwork,
    summary.streaming.slowNetwork,
    summary.streaming.midflightCancellation,
    summary.streaming.staleRequestCount,
    summary.streaming.staleBytes,
    summary.streaming.cancellationLatencyMs,
    summary.streaming.refinementDiscontinuity,
    summary.streaming.abruptPoppingAbsent,
    summary.streaming.spaceRecognizableMs,
    summary.streaming.spaceRequestedPageCount,
    summary.streaming.spaceDecodedPageCount,
    summary.streaming.spaceResidentPageCount,
    summary.streaming.spaceEvictedPageCount,
  ]) {
    bindMetric(metricValue, spaceHash)
  }
  summary.streaming.staleBytes.measured = 512_000
  summary.streaming.staleBytes.evidenceSha256 = spaceHash
  summary.streaming.cancellationLatencyMs.measured = 240
  summary.streaming.cancellationLatencyMs.evidenceSha256 =
    spaceHash
  summary.streaming.spaceRecognizableMs.measured = 1_500
  summary.streaming.staleRequestCount.measured = 0
  summary.streaming.spaceRequestedPageCount.measured = 1
  summary.streaming.spaceDecodedPageCount.measured = 1
  summary.streaming.spaceResidentPageCount.measured = 1
  summary.streaming.spaceEvictedPageCount.measured = 1
  for (const metricValue of [
    summary.streaming.surfaceRecognizableMs,
    summary.streaming.surfaceRangeRequestCount,
    summary.streaming.surfaceRequestedBytes,
    summary.streaming.surfaceActiveSplatMeshCount,
    summary.streaming.surfaceMaxPagedSplats,
  ]) {
    bindMetric(metricValue, surfaceHash)
  }
  summary.streaming.surfaceRecognizableMs.measured = 4_000
  summary.streaming.surfaceRangeRequestCount.measured = 1
  summary.streaming.surfaceRequestedBytes.measured = 512_000
  summary.streaming.surfaceActiveSplatMeshCount.measured = 1
  summary.streaming.surfaceMaxPagedSplats.measured = 2_000_000
  summary.streaming.appOwnedPrefetchReuse.evidenceSha256 =
    surfaceHash

  for (const metricValue of [
    summary.visual.trueBlackContamination,
    summary.visual.splatBlackEdgeContamination,
    summary.visual.meshSplatOcclusion,
    summary.visual.bloomPostProcessing,
    summary.visual.dynamicLightingCompatibility,
  ]) {
    bindMetric(metricValue, visualHash)
  }
  summary.visual.colorPipeline.spaceRenderer.evidenceSha256 =
    visualHash
  summary.visual.colorPipeline.surfaceRenderer.evidenceSha256 =
    visualHash
  summary.visual.colorPipeline.textureMaterialAnnotations.evidenceSha256 =
    visualHash
  summary.visual.colorPipeline.postProcessingOutput.evidenceSha256 =
    visualHash
  summary.visual.colorPipeline.crossRuntimeComparisonEvidenceSha256 =
    visualHash
  summary.visual.userVisualApproval.evidenceId = 'visual-review'
  summary.visual.userVisualApproval.reviewPath = reviewPath
  summary.visual.userVisualApproval.reviewSha256 = reviewHash

  for (const metricValue of Object.values(summary.lifecycle)) {
    bindMetric(metricValue, soakHash)
  }
  summary.lifecycle.cpuMemoryGrowthPercent.measured = 3
  summary.lifecycle.gpuMemoryGrowthPercent.measured = 4
  summary.lifecycle.webgpuRecoveryMs.measured = 3_000
  summary.lifecycle.webglRecoveryMs.measured = 3_500

  summary.sparkAccounting.frameLedgerPath =
    descriptor('surface-spark-ledger').path
  summary.sparkAccounting.surface = {
    renderedFrames: 5_400,
    sparkUpdateCalls: 5_400,
    framesWithZeroSparkUpdates: 0,
    framesWithMultipleSparkUpdates: 0,
    maxSparkUpdatesInOneFrame: 1,
    evidenceId: 'surface-spark-ledger',
    evidenceSha256: ledgerHash,
    frameLedgerSha256: ledgerHash,
  }

  const summaryPath =
    options.summaryPath ??
    join(options.evidenceRoot, 'gate-r1-summary.json')
  writeJsonFixture(summaryPath, summary)
  return {
    summary,
    summaryPath,
    evidenceBundlePath,
    gateR1ContextSha256: contextSha256,
  }
}

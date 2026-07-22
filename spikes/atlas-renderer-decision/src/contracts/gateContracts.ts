import type { SparkFrameAccounting } from './r1TimingContract.ts'

export const SPLIT_RENDERER_ARCHITECTURE =
  'split-webgpu-space-webgl2-spark-surface' as const
export const UNIFIED_RENDERER_REFERENCE = 'unified-webgl2-spark' as const

export type RendererCandidate =
  | typeof UNIFIED_RENDERER_REFERENCE
  | typeof SPLIT_RENDERER_ARCHITECTURE

export type GateR0Evidence = {
  status: 'evaluated' | 'blocked'
  reportSha256: string
  allRequiredCapabilitiesConfirmed: boolean
}

export type SurfaceProductScope = {
  scopeVersion: 'ai-research-landing-basin-first-person-v2'
  status: 'accepted'
  movement: 'first-person-walk-run'
  boundary: 'authored-visible-capture-complete-region'
  interactionAuthority: 'independent-gameplay-proxy'
  worldStateMechanism: 'persistent-mesh-mechanism'
  routeState: 'blocked-before-activation-open-after-activation'
  lifecycle: 'space-surface-space'
  requirements: {
    boundedFreeWalking: true
    running: true
    authoredVisibleBoundary: true
    gameplayMesh: true
    collider: true
    navmesh: true
    interactionProxy: true
    proximityCue: true
    focus: true
    explicitActivate: true
    persistentMeshWorldState: true
    routeBlockedBeforeActivation: true
    routeTraversableAfterActivation: true
    returnBeacon: true
    alignmentCheckpoints: true
    movementLedger: true
    interactionLedger: true
    activatedStateRecovery: true
    deliberateSurfaceExitReset: true
    spaceSurfaceSpaceLifecycle: true
  }
  exclusions: string[]
  constraints: string[]
  retestTriggers: string[]
  publicApiConfirmed: string[]
  publicApiUnsupported: string[]
  substituteEvidence: string[]
}

export type ReferencePcProfile = {
  deviceId: string
  os: { name: string; version: string }
  cpu: string
  gpu: { adapter: string; driver: string }
  ramGiB: number
  display: {
    widthPx: number
    heightPx: number
    devicePixelRatio: number
  }
  powerMode: string
  browser: { name: string; version: string }
  capabilities: { webgpu: 'passed'; webgl2: 'passed' }
  inputProfile: 'keyboard-mouse-pointer-lock'
  runTimestamp: string
  scenario: 'candidate-s-reference-pc-full-route'
  sessionId: string
}

export type AssetReadinessEvidence = {
  version: 2
  status: 'passed' | 'blocked'
  architectureTarget: typeof SPLIT_RENDERER_ARCHITECTURE
  gateR0ReportSha256: string
  space: {
    automatedStatus: 'passed' | 'blocked'
    humanApproval: boolean
    assetSetSha256: string
  }
  surface: {
    automatedStatus: 'passed' | 'blocked'
    humanApproval: boolean
    assetSetSha256: string
  }
  surfaceProductScope: SurfaceProductScope
}

export type EvidenceThreshold = {
  operator: 'eq' | 'gte' | 'lte'
  value: number | string | boolean
}

export type GateR1Metric = {
  passed: boolean
  result: 'passed' | 'failed'
  measured: number | string | boolean
  threshold: EvidenceThreshold
  evidenceSha256: string
}

export type GateR1ColorPipelineEvidence = {
  workingColorSpace: 'linear-srgb'
  outputColorSpace: 'srgb'
  toneMapping: 'neutral'
  evidenceSha256: string
}

export type GateR1TransitionEvidence = {
  totalMs: number
  readyContentDelayMs: 0
  maxCanvasCount: 1
  gpuRuntimeOverlapCount: 0
  colorExposureDelta: number
  colorExposureDeltaUnit: 'stops'
  evidenceSha256: string
}

export type GateR1Evidence = {
  version: 2
  status: 'passed' | 'blocked'
  gateR1ContextSha256: string
  gateR1EvidenceBundlePath: string
  gateR1EvidenceBundleSha256: string
  candidate: typeof SPLIT_RENDERER_ARCHITECTURE
  referencePc: ReferencePcProfile
  evidenceBindings: {
    desktopPerformance: string
    spaceStreaming: string
    surfaceStreaming: string
    transitions: string
    soakRecovery: string
    sparkFrameLedger: string
    movementLedger: string
    interactionLedger: string
    alignmentCheckpoints: string
    visualMeasurement: string
    visualReview: string
  }
  timing: {
    spaceRoute: {
      durationMs: 75_000
      controlKeyframes: 4_500
      controlHz: 60
      fixedPhysicsHz: 60
      renderedFrameCount: 'device-dependent'
      transitionExcluded: true
      evidenceSha256: string
    }
    surfaceRoute: {
      durationMs: 90_000
      controlKeyframes: 5_400
      controlHz: 60
      fixedPhysicsHz: 60
      renderedFrameCount: 'device-dependent'
      transitionExcluded: true
      evidenceSha256: string
    }
    warmupMs: 180_000
    compoundSoakMs: 1_200_000
    transitionsMeasuredSeparately: true
    evidenceSha256: string
  }
  transitions: {
    spaceToSurface: GateR1TransitionEvidence & {
      spaceDisposeMs: number
      surfaceInitializeMs: number
      surfaceRecognizableMs: number
    }
    surfaceToSpace: GateR1TransitionEvidence & {
      surfaceDisposeMs: number
      spaceInitializeMs: number
      spaceRecognizableMs: number
    }
  }
  performance: {
    referenceDesktopFps: GateR1Metric
    referenceDesktopFrameTimeP95Ms: GateR1Metric
    referenceDesktopDroppedFrameRate: GateR1Metric
    referenceDesktopLongFrameRate: GateR1Metric
    sparkUpdateLatencyP95Ms: GateR1Metric
    transparentOverdrawRatio: GateR1Metric
  }
  surfacePlayability: {
    proxyToSourceAlignmentErrorMax: GateR1Metric
    intendedActivationSuccessRate: GateR1Metric
    falseActivationCount: GateR1Metric
    duplicateStateTransitionCount: GateR1Metric
    pcInteractionAcknowledgementP95Ms: GateR1Metric
    fallThroughCount: GateR1Metric
    unintendedBoundaryEscapeCount: GateR1Metric
    hardStuckIntervalsOver500Ms: GateR1Metric
    unexplainedPositionJumpsOver075M: GateR1Metric
    rapidTurnBlankRenderedFrames: GateR1Metric
    proximityCueObserved: GateR1Metric
    focusAcquired: GateR1Metric
    routeBlockedBeforeActivation: GateR1Metric
    routeTraversableAfterActivation: GateR1Metric
    persistentStateRecovered: GateR1Metric
    deliberateSurfaceExitReset: GateR1Metric
    returnBeaconActivated: GateR1Metric
    spaceSurfaceSpaceLifecycleCompleted: GateR1Metric
  }
  streaming: {
    currentNetwork: GateR1Metric
    slowNetwork: GateR1Metric
    midflightCancellation: GateR1Metric
    staleRequestCount: GateR1Metric
    staleBytes: GateR1Metric
    cancellationLatencyMs: GateR1Metric
    spaceRecognizableMs: GateR1Metric
    surfaceRecognizableMs: GateR1Metric
    refinementDiscontinuity: GateR1Metric
    abruptPoppingAbsent: GateR1Metric
    spaceRequestedPageCount: GateR1Metric
    spaceDecodedPageCount: GateR1Metric
    spaceResidentPageCount: GateR1Metric
    spaceEvictedPageCount: GateR1Metric
    surfaceRangeRequestCount: GateR1Metric
    surfaceRequestedBytes: GateR1Metric
    surfaceActiveSplatMeshCount: GateR1Metric
    surfaceMaxPagedSplats: GateR1Metric
    appOwnedPrefetchReuse: {
      result: 'confirmed' | 'unsupported'
      assumedReuse: false
      evidenceSha256: string
    }
  }
  visual: {
    trueBlackContamination: GateR1Metric
    splatBlackEdgeContamination: GateR1Metric
    meshSplatOcclusion: GateR1Metric
    colorPipeline: {
      spaceRenderer: GateR1ColorPipelineEvidence
      surfaceRenderer: GateR1ColorPipelineEvidence
      textureMaterialAnnotations: {
        verified: true
        evidenceSha256: string
      }
      postProcessingOutput: {
        verified: true
        evidenceSha256: string
      }
      crossRuntimeComparisonEvidenceSha256: string
    }
    bloomPostProcessing: GateR1Metric
    dynamicLightingCompatibility: GateR1Metric
    userVisualApproval: {
      approved: boolean
      reviewedBy: '' | 'user'
      reviewedAt: string
      evidenceId: string
      reviewPath: string
      reviewSha256: string
    }
  }
  lifecycle: {
    soakDurationMs: GateR1Metric
    cpuMemoryGrowthPercent: GateR1Metric
    gpuMemoryGrowthPercent: GateR1Metric
    webgpuRecoveryMs: GateR1Metric
    webglRecoveryMs: GateR1Metric
    routeReentryResourceDelta: GateR1Metric
    workersAtBaseline: GateR1Metric
    requestsAtBaseline: GateR1Metric
    listenersAtBaseline: GateR1Metric
    physicsWorldsAtBaseline: GateR1Metric
    pagesAtBaseline: GateR1Metric
    canvasesAtBaseline: GateR1Metric
    gpuRuntimesAtBaseline: GateR1Metric
    uploadInterruptionRecovered: GateR1Metric
    maxCanvasCount: GateR1Metric
    gpuRuntimeOverlapCount: GateR1Metric
  }
  sparkAccounting: {
    autoUpdate: false
    updateBeforeRender: true
    updateLatencyScope: 'awaited-spark-update-only'
    frameLedgerPath: string
    surface: SparkFrameAccounting & {
      evidenceId: string
      evidenceSha256: string
      frameLedgerSha256: string
    }
  }
}

export type RendererDecisionInput = {
  r0: GateR0Evidence
  assets: AssetReadinessEvidence
  assetReadinessDocumentSha256: string
  r1: GateR1Evidence
  gateR1SummarySha256: string
  userDecision: {
    environmentLanguage: 'primary'
    decidedBy: 'user'
    decidedAt: string
    rationale: string
    acceptedSurfaceScopeVersion: SurfaceProductScope['scopeVersion']
    acceptedConstraints: string[]
  }
  requestedCandidate?: RendererCandidate
  candidates: Partial<
    Record<RendererCandidate, { passedHardGates: boolean }>
  >
}

export type SelectedRendererDecision = {
  status: 'selected'
  selectedArchitecture: typeof SPLIT_RENDERER_ARCHITECTURE
  spaceBackend: 'webgpu-mesh'
  surfaceBackend: 'webgl2-spark'
  environmentLanguage: 'primary'
  maxCanvasCount: 1
  gpuRuntimeOverlapCount: 0
  decidedBy: 'user'
  decidedAt: string
  rationale: string
  acceptedSurfaceScopeVersion: SurfaceProductScope['scopeVersion']
  acceptedConstraints: string[]
  gateR0ReportSha256: string
  assetReadinessDocumentSha256: string
  spaceAssetSetSha256: string
  surfaceAssetSetSha256: string
  gateR1SummarySha256: string
  failures: []
}

export type RendererDecisionResult =
  | SelectedRendererDecision
  | {
      status: 'blocked'
      failures: string[]
    }

const FRAME_EPSILON_MS = 0.001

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

function unique(failures: string[]): string[] {
  return [...new Set(failures)]
}

function p95(values: number[]): number {
  const sorted = [...values].sort((left, right) => left - right)
  return sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)]
}

export type RawFrameEvent = {
  acceptedFrameIndex: number
  frameStartMs: number
  frameEndMs: number
  frameDurationMs: number
  routeElapsedMs: number
  visibilityState: 'visible'
  controlSampleCount: number
  physicsStepCount: number
}

export function deriveRawFrameRoute(
  input: unknown,
  expectedDurationMs: number,
  expectedControlKeyframes: number,
  targetFps: number,
) {
  const route = input as
    | {
        expectedDurationMs?: unknown
        expectedControlKeyframes?: unknown
        fixedPhysicsHz?: unknown
        transitionExcluded?: unknown
        frames?: RawFrameEvent[]
      }
    | undefined
  if (!Array.isArray(route?.frames) || route.frames.length === 0) {
    return { failures: ['raw-frame-events-required'] }
  }
  const failures: string[] = []
  if (
    route.expectedDurationMs !== expectedDurationMs ||
    route.expectedControlKeyframes !== expectedControlKeyframes ||
    route.fixedPhysicsHz !== 60 ||
    route.transitionExcluded !== true
  ) {
    failures.push('raw-frame-route-contract')
  }
  let expectedStart = 0
  let controls = 0
  let physicsSteps = 0
  const durations: number[] = []
  route.frames.forEach((frame, index) => {
    if (
      frame.acceptedFrameIndex !== index ||
      !finiteNonnegative(frame.frameStartMs) ||
      !finiteNonnegative(frame.frameEndMs) ||
      !finiteNonnegative(frame.frameDurationMs) ||
      frame.frameDurationMs === 0 ||
      !finiteNonnegative(frame.routeElapsedMs) ||
      frame.visibilityState !== 'visible' ||
      !nonnegativeInteger(frame.controlSampleCount) ||
      !nonnegativeInteger(frame.physicsStepCount) ||
      Math.abs(frame.frameStartMs - expectedStart) >
        FRAME_EPSILON_MS ||
      Math.abs(frame.routeElapsedMs - frame.frameStartMs) >
        FRAME_EPSILON_MS ||
      Math.abs(
        frame.frameEndMs -
          frame.frameStartMs -
          frame.frameDurationMs,
      ) > FRAME_EPSILON_MS
    ) {
      failures.push('raw-frame-event-order')
    }
    expectedStart = frame.frameEndMs
    controls += frame.controlSampleCount
    physicsSteps += frame.physicsStepCount
    durations.push(frame.frameDurationMs)
  })
  if (
    Math.abs(expectedStart - expectedDurationMs) >
      FRAME_EPSILON_MS ||
    controls !== expectedControlKeyframes ||
    physicsSteps !== expectedControlKeyframes
  ) {
    failures.push('raw-frame-route-derived-contract')
  }
  if (failures.length > 0) return { failures: unique(failures) }
  const targetFrameMs = 1_000 / targetFps
  const droppedFrames = durations.reduce(
    (total, duration) =>
      total + Math.max(0, Math.floor(duration / targetFrameMs) - 1),
    0,
  )
  const longFrames = durations.filter(
    (duration) => duration > targetFrameMs * 2,
  ).length
  return {
    failures: [],
    metrics: {
      durationMs: expectedDurationMs,
      renderedFrames: route.frames.length,
      fps: route.frames.length / (expectedDurationMs / 1_000),
      frameTimeP95Ms: p95(durations),
      droppedFrameRate:
        droppedFrames /
        Math.max(1, route.frames.length + droppedFrames),
      longFrameRate: longFrames / route.frames.length,
      controlKeyframes: controls,
      physicsSteps,
      fixedPhysicsHz: 60,
    },
  }
}

type NetworkRequestEvent = {
  requestId: string
  resourceId: string
  url: string
  range: string | null
  generationId: string
  targetId: string
  priority: number
  requestedAtMs: number
  firstByteAtMs: number | null
  completedAtMs: number | null
  abortedAtMs: number | null
  bytesReceived: number
  abortSignalAborted: boolean
  cancellationReason: string | null
  classification: 'active' | 'stale'
  reprioritizationEvents: Array<{
    atMs: number
    priority: number
  }>
}

export function deriveRawNetworkTrace(input: unknown) {
  const trace = input as
    | {
        startedAtMs?: unknown
        recognizableAtMs?: unknown
        completedAtMs?: unknown
        abruptPoppingEvents?: unknown
        refinementSamples?: Array<{
          atMs: number
          discontinuity: number
        }>
        requests?: NetworkRequestEvent[]
        cancellationRequestedAtMs?: unknown
      }
    | undefined
  if (
    !Array.isArray(trace?.requests) ||
    trace.requests.length === 0
  ) {
    return { failures: ['raw-network-events-required'] }
  }
  const failures: string[] = []
  if (
    !finiteNonnegative(trace.startedAtMs) ||
    !finiteNonnegative(trace.recognizableAtMs) ||
    !finiteNonnegative(trace.completedAtMs) ||
    trace.recognizableAtMs < trace.startedAtMs ||
    trace.completedAtMs < trace.recognizableAtMs ||
    trace.abruptPoppingEvents !== 0 ||
    !Array.isArray(trace.refinementSamples) ||
    trace.refinementSamples.length === 0 ||
    trace.refinementSamples.some(
      (sample) =>
        !finiteNonnegative(sample.atMs) ||
        !finiteNonnegative(sample.discontinuity) ||
        sample.discontinuity > 1,
    )
  ) {
    failures.push('raw-network-trace-shape')
  }
  const requestIds = new Set<string>()
  let requestedBytes = 0
  let rangeRequestCount = 0
  let staleRequestCount = 0
  let cancellationEventCount = 0
  let staleBytes = 0
  let cancellationLatencyMs = 0
  for (const request of trace.requests) {
    if (
      typeof request.requestId !== 'string' ||
      request.requestId.length === 0 ||
      requestIds.has(request.requestId) ||
      typeof request.resourceId !== 'string' ||
      request.resourceId.length === 0 ||
      typeof request.url !== 'string' ||
      request.url.length === 0 ||
      !finiteNonnegative(request.priority) ||
      !finiteNonnegative(request.requestedAtMs) ||
      !finiteNonnegative(request.bytesReceived) ||
      !['active', 'stale'].includes(request.classification) ||
      !Array.isArray(request.reprioritizationEvents) ||
      request.reprioritizationEvents.some(
        (event) =>
          !finiteNonnegative(event.atMs) ||
          !finiteNonnegative(event.priority),
      )
    ) {
      failures.push('raw-network-request-event')
      continue
    }
    requestIds.add(request.requestId)
    requestedBytes += request.bytesReceived
    if (
      typeof request.range === 'string' &&
      /^bytes=\d+-\d*$/.test(request.range)
    ) {
      rangeRequestCount += 1
    }
    if (request.classification === 'stale') {
      staleBytes += request.bytesReceived
      if (
        !finiteNonnegative(request.abortedAtMs) ||
        request.abortSignalAborted !== true ||
        typeof request.cancellationReason !== 'string' ||
        request.cancellationReason.length === 0 ||
        !finiteNonnegative(trace.cancellationRequestedAtMs) ||
        request.abortedAtMs < trace.cancellationRequestedAtMs
      ) {
        staleRequestCount += 1
        failures.push('raw-network-cancellation-event')
      } else {
        cancellationEventCount += 1
        cancellationLatencyMs = Math.max(
          cancellationLatencyMs,
          request.abortedAtMs - trace.cancellationRequestedAtMs,
        )
      }
    } else if (
      !finiteNonnegative(request.firstByteAtMs) ||
      !finiteNonnegative(request.completedAtMs) ||
      request.completedAtMs < request.firstByteAtMs ||
      request.firstByteAtMs < request.requestedAtMs
    ) {
      failures.push('raw-network-completion-event')
    }
  }
  if (failures.length > 0) return { failures: unique(failures) }
  return {
    failures: [],
    metrics: {
      recognizableMs:
        (trace.recognizableAtMs as number) -
        (trace.startedAtMs as number),
      refinementDiscontinuity: Math.max(
        ...(trace.refinementSamples ?? []).map(
          (sample) => sample.discontinuity,
        ),
      ),
      abruptPoppingAbsent: true,
      requestedBytes,
      requestCount: trace.requests.length,
      rangeRequestCount,
      staleRequestCount,
      cancellationEventCount,
      staleBytes,
      cancellationLatencyMs,
      abortControllerUsed:
        cancellationEventCount > 0 &&
        trace.requests
          .filter((request) => request.classification === 'stale')
          .every((request) => request.abortSignalAborted),
      reprioritizationEventCount: trace.requests.reduce(
        (total, request) =>
          total + request.reprioritizationEvents.length,
        0,
      ),
    },
  }
}

type PageLifecycleEvent = {
  pageId: string
  assetId: string
  eventType: 'requested' | 'decoded' | 'resident' | 'evicted'
  atMs: number
  residentBytes: number
  poolOccupancyBytes: number
  evictionReason: string | null
  priority: number
  generationId: string
}

export function deriveRawPageTelemetry(input: unknown) {
  const telemetry = input as
    | {
        owner?: unknown
        poolCapacityBytes?: unknown
        events?: PageLifecycleEvent[]
      }
    | undefined
  if (
    telemetry?.owner !== 'atlas' ||
    !finiteNonnegative(telemetry.poolCapacityBytes) ||
    telemetry.poolCapacityBytes === 0 ||
    !Array.isArray(telemetry.events) ||
    telemetry.events.length === 0
  ) {
    return { failures: ['raw-page-events-required'] }
  }
  const failures: string[] = []
  const counts = {
    requested: new Set<string>(),
    decoded: new Set<string>(),
    resident: new Set<string>(),
    evicted: new Set<string>(),
  }
  let previousAtMs = -1
  let peakResidentBytes = 0
  let peakPoolOccupancyBytes = 0
  for (const event of telemetry.events) {
    if (
      typeof event.pageId !== 'string' ||
      event.pageId.length === 0 ||
      typeof event.assetId !== 'string' ||
      event.assetId.length === 0 ||
      !['requested', 'decoded', 'resident', 'evicted'].includes(
        event.eventType,
      ) ||
      !finiteNonnegative(event.atMs) ||
      event.atMs < previousAtMs ||
      !finiteNonnegative(event.residentBytes) ||
      !finiteNonnegative(event.poolOccupancyBytes) ||
      event.poolOccupancyBytes > telemetry.poolCapacityBytes ||
      !finiteNonnegative(event.priority) ||
      typeof event.generationId !== 'string' ||
      event.generationId.length === 0 ||
      (event.eventType === 'evicted' &&
        (typeof event.evictionReason !== 'string' ||
          event.evictionReason.length === 0))
    ) {
      failures.push('raw-page-event')
      continue
    }
    previousAtMs = event.atMs
    counts[event.eventType].add(event.pageId)
    peakResidentBytes = Math.max(
      peakResidentBytes,
      event.residentBytes,
    )
    peakPoolOccupancyBytes = Math.max(
      peakPoolOccupancyBytes,
      event.poolOccupancyBytes,
    )
  }
  if (failures.length > 0) return { failures: unique(failures) }
  return {
    failures: [],
    metrics: {
      requestedPages: counts.requested.size,
      decodedPages: counts.decoded.size,
      residentPages: counts.resident.size,
      evictedPages: counts.evicted.size,
      peakResidentBytes,
      peakPoolOccupancyBytes,
      fixedPoolCompliant:
        peakPoolOccupancyBytes <= telemetry.poolCapacityBytes,
    },
  }
}

type TransitionDirection =
  | 'space-to-surface'
  | 'surface-to-space'

export function deriveRawTransitionTrace(input: unknown) {
  const trace = input as
    | {
        direction?: TransitionDirection
        events?: Array<{ type: string; atMs: number }>
        lifecycleSamples?: Array<{
          atMs: number
          canvasCount: number
          activeGpuRuntimeCount: number
        }>
        colorExposureDeltaStops?: unknown
      }
    | undefined
  if (
    !trace ||
    !['space-to-surface', 'surface-to-space'].includes(
      String(trace.direction),
    ) ||
    !Array.isArray(trace.events) ||
    trace.events.length === 0 ||
    !Array.isArray(trace.lifecycleSamples) ||
    trace.lifecycleSamples.length === 0
  ) {
    return { failures: ['raw-transition-events-required'] }
  }
  const failures: string[] = []
  const eventTimes = new Map<string, number>()
  let priorEventTime = -1
  for (const event of trace.events) {
    if (
      typeof event.type !== 'string' ||
      eventTimes.has(event.type) ||
      !finiteNonnegative(event.atMs) ||
      event.atMs < priorEventTime
    ) {
      failures.push('raw-transition-event-order')
      continue
    }
    eventTimes.set(event.type, event.atMs)
    priorEventTime = event.atMs
  }
  const forward = trace.direction === 'space-to-surface'
  const startType = forward
    ? 'space-dispose-start'
    : 'surface-dispose-start'
  const disposeEndType = forward
    ? 'space-dispose-end'
    : 'surface-dispose-end'
  const canvasDestroyedType = forward
    ? 'space-canvas-destroyed'
    : 'surface-canvas-destroyed'
  const releasedType = forward
    ? 'space-gpu-released'
    : 'surface-gpu-released'
  const createStartType = forward
    ? 'surface-runtime-create-start'
    : 'space-runtime-create-start'
  const createdType = forward
    ? 'surface-runtime-created'
    : 'space-runtime-created'
  const recognizableType = forward
    ? 'surface-recognizable'
    : 'space-recognizable'
  const readyType = forward
    ? 'surface-ready-content'
    : 'space-ready-content'
  const revealedType = forward
    ? 'surface-revealed'
    : 'space-revealed'
  const required = [
    startType,
    disposeEndType,
    canvasDestroyedType,
    releasedType,
    createStartType,
    createdType,
    recognizableType,
    readyType,
    revealedType,
  ]
  if (required.some((type) => !eventTimes.has(type))) {
    failures.push('raw-transition-events-required')
  }
  let maxCanvasCount = 0
  let gpuRuntimeOverlapCount = 0
  let previousSampleTime = -1
  for (const sample of trace.lifecycleSamples) {
    if (
      !finiteNonnegative(sample.atMs) ||
      sample.atMs < previousSampleTime ||
      !nonnegativeInteger(sample.canvasCount) ||
      !nonnegativeInteger(sample.activeGpuRuntimeCount)
    ) {
      failures.push('raw-transition-lifecycle-sample')
      continue
    }
    previousSampleTime = sample.atMs
    maxCanvasCount = Math.max(maxCanvasCount, sample.canvasCount)
    if (sample.activeGpuRuntimeCount > 1) {
      gpuRuntimeOverlapCount += 1
    }
  }
  if (
    maxCanvasCount !== 1 ||
    gpuRuntimeOverlapCount !== 0 ||
    !finiteNonnegative(trace.colorExposureDeltaStops)
  ) {
    failures.push('raw-transition-lifecycle-contract')
  }
  if (failures.length > 0) return { failures: unique(failures) }
  const start = eventTimes.get(startType)!
  const disposeEnd = eventTimes.get(disposeEndType)!
  const canvasDestroyed = eventTimes.get(canvasDestroyedType)!
  const released = eventTimes.get(releasedType)!
  const createStart = eventTimes.get(createStartType)!
  const created = eventTimes.get(createdType)!
  const recognizable = eventTimes.get(recognizableType)!
  const ready = eventTimes.get(readyType)!
  const revealed = eventTimes.get(revealedType)!
  if (
    disposeEnd < start ||
    canvasDestroyed < disposeEnd ||
    released < canvasDestroyed ||
    createStart < released ||
    created < createStart ||
    recognizable < created ||
    revealed < ready
  ) {
    return { failures: ['raw-transition-event-order'] }
  }
  return {
    failures: [],
    metrics: {
      disposeMs: released - start,
      initializeMs: created - createStart,
      recognizableMs: recognizable - created,
      totalMs: recognizable - start,
      readyContentDelayMs: revealed - ready,
      maxCanvasCount,
      gpuRuntimeOverlapCount,
      colorExposureDelta: trace.colorExposureDeltaStops as number,
      colorExposureDeltaUnit: 'stops' as const,
    },
  }
}

type SoakSample = {
  atMs: number
  cpuMemoryBytes: number
  gpuMemoryBytes: number
  workerCount: number
  requestCount: number
  listenerCount: number
  physicsWorldCount: number
  residentPageCount: number
  canvasCount: number
  gpuRuntimeCount: number
}

type ResourceCounts = Omit<
  SoakSample,
  'atMs' | 'cpuMemoryBytes' | 'gpuMemoryBytes'
>

export function deriveRawSoakTrace(input: unknown) {
  const trace = input as
    | {
        samples?: SoakSample[]
        events?: Array<{ type: string; atMs: number }>
        baseline?: ResourceCounts
      }
    | undefined
  if (
    !Array.isArray(trace?.samples) ||
    trace.samples.length < 3 ||
    !Array.isArray(trace.events) ||
    trace.events.length < 8 ||
    !trace.baseline
  ) {
    return { failures: ['raw-soak-samples-required'] }
  }
  const samples = trace.samples
  const failures: string[] = []
  let priorSampleTime = -1
  for (const sample of samples) {
    if (
      !finiteNonnegative(sample.atMs) ||
      sample.atMs <= priorSampleTime ||
      !finiteNonnegative(sample.cpuMemoryBytes) ||
      sample.cpuMemoryBytes === 0 ||
      !finiteNonnegative(sample.gpuMemoryBytes) ||
      sample.gpuMemoryBytes === 0 ||
      [
        sample.workerCount,
        sample.requestCount,
        sample.listenerCount,
        sample.physicsWorldCount,
        sample.residentPageCount,
        sample.canvasCount,
        sample.gpuRuntimeCount,
      ].some((value) => !nonnegativeInteger(value))
    ) {
      failures.push('raw-soak-sample')
    }
    priorSampleTime = sample.atMs
  }
  const durationMs =
    samples.at(-1)!.atMs - samples[0].atMs
  if (durationMs !== 1_200_000) {
    failures.push('raw-soak-duration')
  }
  const lateWindow = samples.filter(
    (sample) =>
      sample.atMs >= samples[0].atMs + durationMs * 0.75,
  )
  if (lateWindow.length < 2) {
    failures.push('raw-soak-late-window')
  }
  const eventTimes = new Map(
    trace.events.map((event) => [event.type, event.atMs]),
  )
  const eventTypes = new Set<string>()
  let priorEventTime = -1
  for (const event of trace.events) {
    if (
      typeof event.type !== 'string' ||
      event.type.length === 0 ||
      eventTypes.has(event.type) ||
      !finiteNonnegative(event.atMs) ||
      event.atMs < priorEventTime
    ) {
      failures.push('raw-soak-event-order')
    }
    eventTypes.add(event.type)
    if (finiteNonnegative(event.atMs)) {
      priorEventTime = event.atMs
    }
  }
  const duration = (start: string, end: string) => {
    const startMs = eventTimes.get(start)
    const endMs = eventTimes.get(end)
    return finiteNonnegative(startMs) &&
      finiteNonnegative(endMs) &&
      endMs >= startMs
      ? endMs - startMs
      : undefined
  }
  const webgpuRecoveryMs = duration(
    'webgpu-device-loss-start',
    'webgpu-device-loss-recovered',
  )
  const webglRecoveryMs = duration(
    'webgl-context-loss-start',
    'webgl-context-loss-recovered',
  )
  const routeReentryMs = duration(
    'route-exit',
    'route-reentry-complete',
  )
  const uploadResumeLatencyMs = duration(
    'upload-interrupted',
    'upload-resumed',
  )
  if (
    webgpuRecoveryMs === undefined ||
    webglRecoveryMs === undefined ||
    routeReentryMs === undefined ||
    uploadResumeLatencyMs === undefined
  ) {
    failures.push('raw-soak-recovery-events')
  }
  const end = samples.at(-1)!
  const baseline = trace.baseline
  const resourceKeys: Array<keyof ResourceCounts> = [
    'workerCount',
    'requestCount',
    'listenerCount',
    'physicsWorldCount',
    'residentPageCount',
    'canvasCount',
    'gpuRuntimeCount',
  ]
  const cleanupAtBaseline = resourceKeys.every(
    (key) => end[key] === baseline[key],
  )
  if (!cleanupAtBaseline) {
    failures.push('raw-soak-cleanup')
  }
  if (failures.length > 0) return { failures: unique(failures) }
  const lateStart = lateWindow[0]
  const lateEnd = lateWindow.at(-1)!
  return {
    failures: [],
    metrics: {
      durationMs,
      cpuMemoryGrowthPercent:
        ((lateEnd.cpuMemoryBytes - lateStart.cpuMemoryBytes) /
          lateStart.cpuMemoryBytes) *
        100,
      gpuMemoryGrowthPercent:
        ((lateEnd.gpuMemoryBytes - lateStart.gpuMemoryBytes) /
          lateStart.gpuMemoryBytes) *
        100,
      webgpuRecoveryMs,
      webglRecoveryMs,
      routeReentryMs,
      uploadResumeLatencyMs,
      cleanupAtBaseline,
      maxCanvasCount: Math.max(
        ...samples.map((sample) => sample.canvasCount),
      ),
      gpuRuntimeOverlapCount: samples.filter(
        (sample) => sample.gpuRuntimeCount > 1,
      ).length,
    },
  }
}

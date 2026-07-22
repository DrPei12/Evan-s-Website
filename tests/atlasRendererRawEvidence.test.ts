import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  mkdtempSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import sharp from 'sharp'

import {
  deriveVisualMeasurementTrace,
} from '../spikes/atlas-renderer-decision/src/contracts/r1EvidenceBundle.ts'
import {
  deriveRawFrameRoute,
  deriveRawNetworkTrace,
  deriveRawPageTelemetry,
  deriveRawSoakTrace,
  deriveRawTransitionTrace,
} from '../spikes/atlas-renderer-decision/src/contracts/r1RawEvidence.ts'
import {
  validateVisualReview,
  verifyCaptureSetFiles,
} from '../spikes/atlas-renderer-decision/src/contracts/r1CaptureEvidence.ts'

const contextSha256 = 'c'.repeat(64)

test('raw frame, network, page, transition, and soak records derive measurements', () => {
  const frameRoute = deriveRawFrameRoute(
    {
      expectedDurationMs: 75_000,
      expectedControlKeyframes: 4_500,
      fixedPhysicsHz: 60,
      transitionExcluded: true,
      frames: [
        {
          acceptedFrameIndex: 0,
          frameStartMs: 0,
          frameEndMs: 37_500,
          frameDurationMs: 37_500,
          routeElapsedMs: 0,
          visibilityState: 'visible',
          controlSampleCount: 2_250,
          physicsStepCount: 2_250,
        },
        {
          acceptedFrameIndex: 1,
          frameStartMs: 37_500,
          frameEndMs: 75_000,
          frameDurationMs: 37_500,
          routeElapsedMs: 37_500,
          visibilityState: 'visible',
          controlSampleCount: 2_250,
          physicsStepCount: 2_250,
        },
      ],
    },
    75_000,
    4_500,
    60,
  )
  assert.deepEqual(frameRoute.failures, [])
  assert.equal(frameRoute.metrics?.durationMs, 75_000)
  assert.equal(frameRoute.metrics?.controlKeyframes, 4_500)

  const network = deriveRawNetworkTrace({
    startedAtMs: 0,
    recognizableAtMs: 800,
    completedAtMs: 1_000,
    abruptPoppingEvents: 0,
    refinementSamples: [
      { atMs: 800, discontinuity: 0.03 },
      { atMs: 1_000, discontinuity: 0.04 },
    ],
    requests: [
      {
        requestId: 'request-active',
        resourceId: 'page-1',
        url: '/page-1.glb',
        range: 'bytes=0-1023',
        generationId: 'generation-1',
        targetId: 'current',
        priority: 10,
        requestedAtMs: 10,
        firstByteAtMs: 20,
        completedAtMs: 40,
        abortedAtMs: null,
        bytesReceived: 1_024,
        abortSignalAborted: false,
        cancellationReason: null,
        classification: 'active',
        reprioritizationEvents: [{ atMs: 15, priority: 20 }],
      },
      {
        requestId: 'request-stale',
        resourceId: 'page-2',
        url: '/page-2.glb',
        range: 'bytes=0-511',
        generationId: 'generation-0',
        targetId: 'old',
        priority: 1,
        requestedAtMs: 50,
        firstByteAtMs: 60,
        completedAtMs: null,
        abortedAtMs: 80,
        bytesReceived: 512,
        abortSignalAborted: true,
        cancellationReason: 'target-changed',
        classification: 'stale',
        reprioritizationEvents: [],
      },
    ],
    cancellationRequestedAtMs: 70,
  })
  assert.deepEqual(network.failures, [])
  assert.equal(network.metrics?.requestedBytes, 1_536)
  assert.equal(network.metrics?.staleBytes, 512)
  assert.equal(network.metrics?.cancellationEventCount, 1)

  const pageTelemetry = deriveRawPageTelemetry({
    owner: 'atlas',
    poolCapacityBytes: 2_048,
    events: [
      {
        pageId: 'page-1',
        assetId: 'asset-1',
        eventType: 'requested',
        atMs: 1,
        residentBytes: 0,
        poolOccupancyBytes: 0,
        evictionReason: null,
        priority: 1,
        generationId: 'generation-1',
      },
      {
        pageId: 'page-1',
        assetId: 'asset-1',
        eventType: 'decoded',
        atMs: 2,
        residentBytes: 0,
        poolOccupancyBytes: 0,
        evictionReason: null,
        priority: 1,
        generationId: 'generation-1',
      },
      {
        pageId: 'page-1',
        assetId: 'asset-1',
        eventType: 'resident',
        atMs: 3,
        residentBytes: 1_024,
        poolOccupancyBytes: 1_024,
        evictionReason: null,
        priority: 1,
        generationId: 'generation-1',
      },
      {
        pageId: 'page-1',
        assetId: 'asset-1',
        eventType: 'evicted',
        atMs: 4,
        residentBytes: 0,
        poolOccupancyBytes: 0,
        evictionReason: 'lru',
        priority: 1,
        generationId: 'generation-1',
      },
    ],
  })
  assert.deepEqual(pageTelemetry.failures, [])
  assert.equal(pageTelemetry.metrics?.requestedPages, 1)
  assert.equal(pageTelemetry.metrics?.evictedPages, 1)

  const transition = deriveRawTransitionTrace({
    direction: 'space-to-surface',
    events: [
      { type: 'space-dispose-start', atMs: 0 },
      { type: 'space-dispose-end', atMs: 10 },
      { type: 'space-canvas-destroyed', atMs: 20 },
      { type: 'space-gpu-released', atMs: 30 },
      { type: 'surface-runtime-create-start', atMs: 40 },
      { type: 'surface-runtime-created', atMs: 50 },
      { type: 'surface-recognizable', atMs: 60 },
      { type: 'surface-ready-content', atMs: 70 },
      { type: 'surface-revealed', atMs: 80 },
    ],
    lifecycleSamples: [
      { atMs: 0, canvasCount: 1, activeGpuRuntimeCount: 1 },
      { atMs: 35, canvasCount: 0, activeGpuRuntimeCount: 0 },
      { atMs: 50, canvasCount: 1, activeGpuRuntimeCount: 1 },
    ],
    colorExposureDeltaStops: 0.05,
  })
  assert.deepEqual(transition.failures, [])
  assert.equal(transition.metrics?.gpuRuntimeOverlapCount, 0)

  const resourceCounts = {
    workerCount: 1,
    requestCount: 0,
    listenerCount: 2,
    physicsWorldCount: 1,
    residentPageCount: 1,
    canvasCount: 1,
    gpuRuntimeCount: 1,
  }
  const soak = deriveRawSoakTrace({
    samples: [
      {
        atMs: 0,
        cpuMemoryBytes: 1_000,
        gpuMemoryBytes: 1_000,
        ...resourceCounts,
      },
      {
        atMs: 900_000,
        cpuMemoryBytes: 1_010,
        gpuMemoryBytes: 1_010,
        ...resourceCounts,
      },
      {
        atMs: 1_200_000,
        cpuMemoryBytes: 1_020,
        gpuMemoryBytes: 1_020,
        ...resourceCounts,
      },
    ],
    events: [
      { type: 'webgpu-device-loss-start', atMs: 100 },
      { type: 'webgpu-device-loss-recovered', atMs: 200 },
      { type: 'webgl-context-loss-start', atMs: 300 },
      { type: 'webgl-context-loss-recovered', atMs: 400 },
      { type: 'route-exit', atMs: 500 },
      { type: 'route-reentry-complete', atMs: 600 },
      { type: 'upload-interrupted', atMs: 700 },
      { type: 'upload-resumed', atMs: 800 },
    ],
    baseline: resourceCounts,
  })
  assert.deepEqual(soak.failures, [])
  assert.equal(soak.metrics?.durationMs, 1_200_000)
  assert.equal(soak.metrics?.cleanupAtBaseline, true)
})

test('visual metrics are derived directly from raw samples', () => {
  const result = deriveVisualMeasurementTrace(
    {
      version: 1,
      kind: 'visual-measurement',
      evidenceId: 'cross-runtime-visual',
      candidate: 'split-webgpu-space-webgl2-spark-surface',
      architectureTarget: 'split-webgpu-space-webgl2-spark-surface',
      scenario: 'candidate-s-cross-runtime-visual',
      capturedAt: '2026-07-20T10:00:00.000Z',
      gateR1ContextSha256: contextSha256,
      runSessionId: 'atlas-r1-session-visual',
      testDeviceId: 'atlas-user-device-1',
      rawMeasurements: {
        trueBlackSamples: [0.002, 0.004],
        splatBlackEdgeSamples: [0.006, 0.01],
        transparentOverdrawSamples: [1.2, 1.7],
        meshSplatOcclusionSamples: [
          { expectedOccluded: true, observedOccluded: true },
        ],
        bloomSamples: [
          { disabledLuminance: 0.1, enabledLuminance: 0.4 },
        ],
        dynamicLightingSamples: [
          { lightIntensity: 0.5, measuredLuminance: 0.2 },
          { lightIntensity: 1, measuredLuminance: 0.5 },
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
      captureSetPath: 'gate-r1/capture-set.json',
      captureSetSha256: 'a'.repeat(64),
    },
    contextSha256,
  )
  assert.deepEqual(result.failures, [])
  assert.equal(result.metrics?.trueBlackContamination, 0.004)
  assert.equal(result.metrics?.transparentOverdrawRatio, 1.7)
  assert.equal(result.metrics?.meshSplatOcclusion, true)
})

test('capture verification decodes real PNG bytes and visual review binds coverage', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-visual-review-'))
  const pngPath = join(evidenceRoot, 'capture.png')
  await sharp(
    Buffer.from([
      255, 0, 0, 255,
      0, 255, 0, 255,
      0, 0, 255, 255,
      255, 255, 255, 255,
    ]),
    { raw: { width: 2, height: 2, channels: 4 } },
  )
    .png()
    .toFile(pngPath)
  const pngBytes = await sharp(pngPath).toBuffer()
  const pngSha256 = createHash('sha256').update(pngBytes).digest('hex')
  const manifest = {
    version: 1,
    captureSetId: 'candidate-s-review-captures',
    runSessionId: 'atlas-r1-session-visual',
    gateR1ContextSha256: contextSha256,
    captures: [
      {
        captureId: 'cross-runtime-reference',
        path: 'capture.png',
        sha256: pngSha256,
        width: 2,
        height: 2,
        scenario: 'candidate-s-cross-runtime-visual',
        testDeviceId: 'atlas-user-device-1',
        sourceEvidenceId: 'cross-runtime-visual',
        runSessionId: 'atlas-r1-session-visual',
        gateR1ContextSha256: contextSha256,
        frameIndex: 42,
        routeElapsedMs: 700,
      },
    ],
  }
  const sourceEvidenceBindings = [
    {
      evidenceId: 'cross-runtime-visual',
      runSessionId: 'atlas-r1-session-visual',
      testDeviceId: 'atlas-user-device-1',
      scenario: 'candidate-s-cross-runtime-visual',
    },
  ]
  assert.deepEqual(
    (
      await verifyCaptureSetFiles({
        manifest,
        evidenceRoot,
        expectedRunSessionId: 'atlas-r1-session-visual',
        expectedGateR1ContextSha256: contextSha256,
        sourceEvidenceBindings,
      })
    ).failures,
    [],
  )

  const review = {
    version: 1,
    status: 'approved',
    reviewedBy: 'user',
    reviewedAt: '2026-07-20T10:15:00.000Z',
    qualityTarget: 'bruno-level',
    captureSetSha256: 'a'.repeat(64),
    reviewedDeviceIds: ['atlas-user-device-1'],
    reviewedScenarios: ['candidate-s-cross-runtime-visual'],
    notes: 'Reviewed against the visual quality target.',
  }
  const expectedReview = {
    captureSetSha256: 'a'.repeat(64),
    supportedDeviceIds: ['atlas-user-device-1'],
    requiredScenarios: ['candidate-s-cross-runtime-visual'],
    captureDeviceIds: ['atlas-user-device-1'],
    captureScenarios: ['candidate-s-cross-runtime-visual'],
  }
  assert.deepEqual(validateVisualReview(review, expectedReview), [])
  assert.ok(
    validateVisualReview(
      {
        ...review,
        reviewedScenarios: ['unrelated-scenario'],
      },
      expectedReview,
    ).includes('visual-review-coverage'),
  )

  writeFileSync(join(evidenceRoot, 'fake.png'), 'not a png')
  const fakeBytes = Buffer.from('not a png')
  const fakeManifest = {
    ...manifest,
    captures: [
      {
        ...manifest.captures[0],
        path: 'fake.png',
        sha256: createHash('sha256').update(fakeBytes).digest('hex'),
      },
    ],
  }
  assert.ok(
    (
      await verifyCaptureSetFiles({
        manifest: fakeManifest,
        evidenceRoot,
        expectedRunSessionId: 'atlas-r1-session-visual',
        expectedGateR1ContextSha256: contextSha256,
        sourceEvidenceBindings,
      })
    ).failures.includes('capture-image-decode'),
  )
})

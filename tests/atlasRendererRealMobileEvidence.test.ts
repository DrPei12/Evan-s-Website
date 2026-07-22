import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

import {
  computeRealMobileIntegritySha256,
  deriveRealMobileEvidence,
  validateRealMobileEvidence,
} from '../spikes/atlas-renderer-decision/src/contracts/realMobileEvidence.ts'
import {
  verifyAtlasRealMobileEvidence,
  verifyAtlasRealMobileEvidenceSet,
} from '../scripts/verify-atlas-real-mobile-evidence.mjs'

const context = 'c'.repeat(64)

function rawRoute(
  durationMs: number,
  fps: number,
  controlKeyframes: number,
) {
  const frameCount = Math.round((durationMs / 1_000) * fps)
  const frameDurationMs = durationMs / frameCount
  const baseSamples = Math.floor(controlKeyframes / frameCount)
  const remainder = controlKeyframes % frameCount
  return {
    expectedDurationMs: durationMs,
    expectedControlKeyframes: controlKeyframes,
    fixedPhysicsHz: 60,
    transitionExcluded: true,
    frames: Array.from({ length: frameCount }, (_, index) => {
      const frameStartMs = index * frameDurationMs
      const samples = baseSamples + (index < remainder ? 1 : 0)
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

function transition(direction: 'space-to-surface' | 'surface-to-space') {
  const source =
    direction === 'space-to-surface' ? 'space' : 'surface'
  const destination =
    direction === 'space-to-surface' ? 'surface' : 'space'
  return {
    direction,
    events: [
      { type: `${source}-dispose-start`, atMs: 0 },
      { type: `${source}-dispose-end`, atMs: 100 },
      { type: `${source}-canvas-destroyed`, atMs: 100 },
      { type: `${source}-gpu-released`, atMs: 110 },
      { type: `${destination}-runtime-create-start`, atMs: 110 },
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
    colorExposureDeltaStops: 0.05,
  }
}

function soak() {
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
        cpuMemoryBytes: 100,
        gpuMemoryBytes: 200,
        ...baseline,
      },
      {
        atMs: 900_000,
        cpuMemoryBytes: 100,
        gpuMemoryBytes: 200,
        ...baseline,
      },
      {
        atMs: 1_200_000,
        cpuMemoryBytes: 103,
        gpuMemoryBytes: 208,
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

function validMobileEvidence() {
  const evidence = {
    version: 1 as const,
    kind: 'real-mobile-device-run' as const,
    evidenceId: 'mobile-reference-android-1',
    candidate:
      'split-webgpu-space-webgl2-spark-surface' as const,
    architectureTarget:
      'split-webgpu-space-webgl2-spark-surface' as const,
    scenario: 'candidate-s-real-mobile-full-route' as const,
    capturedAt: '2026-07-20T12:00:00.000Z',
    gateR1ContextSha256: context,
    runSessionId: 'atlas-r1-mobile-session-1',
    testDeviceId: 'atlas-user-device-1',
    device: {
      testDeviceId: 'atlas-user-device-1',
      deviceIdSource: 'user-input' as const,
      platform: 'android',
      osVersion: '16',
      browser: { name: 'Chrome', version: '140.0.0.0' },
      gpu: {
        adapter: 'Adreno reference adapter',
        vendor: 'Qualcomm',
        device: 'Adreno reference device',
      },
      capabilities: { webgpu: true as const, webgl2: true as const },
    },
    foreground: {
      visibilityEvents: [
        { atMs: 0, state: 'visible' as const },
        { atMs: 1_200_000, state: 'visible' as const },
      ],
    },
    power: {
      samples: [
        {
          atMs: 0,
          batteryApiAvailable: true,
          charging: true,
          batteryLevel: 0.82,
        },
      ],
    },
    warmup: { startedAtMs: 0, completedAtMs: 180_000 },
    routes: {
      space: rawRoute(75_000, 31, 4_500),
      surface: rawRoute(90_000, 31, 5_400),
    },
    transitions: {
      spaceToSurface: transition('space-to-surface'),
      surfaceToSpace: transition('surface-to-space'),
    },
    soak: soak(),
    integrity: {
      algorithm: 'sha256' as const,
      canonicalPayloadSha256: '',
    },
  }
  evidence.integrity.canonicalPayloadSha256 =
    computeRealMobileIntegritySha256(evidence)
  return evidence
}

test('real-mobile raw evidence re-derives route, soak, recovery, and cleanup metrics', () => {
  const evidence = validMobileEvidence()
  assert.deepEqual(
    validateRealMobileEvidence(evidence, context),
    [],
  )
  const derived = deriveRealMobileEvidence(
    evidence,
    context,
  )
  assert.deepEqual(derived.failures, [])
  assert.equal(derived.metrics?.space.durationMs, 75_000)
  assert.equal(derived.metrics?.surface.durationMs, 90_000)
  assert.equal(derived.metrics?.minimumFps, 31)
  assert.equal(derived.metrics?.compoundSoakMs, 1_200_000)
  assert.equal(derived.metrics?.uploadInterruptionRecovered, true)
  assert.equal(derived.metrics?.cleanupAtBaseline, true)
})

test('real-mobile rejects self-reported scalar routes, hidden frames, fingerprint IDs, and short soak samples', () => {
  const evidence = validMobileEvidence()
  ;(evidence.device as { deviceIdSource: string }).deviceIdSource =
    'fingerprint'
  evidence.routes.space = {
    durationMs: 75_000,
    frameTimesMs: [75_000],
  } as unknown as typeof evidence.routes.space
  evidence.foreground.visibilityEvents[1].state =
    'hidden' as 'visible'
  evidence.soak.samples.at(-1)!.atMs = 1_199_999
  evidence.integrity.canonicalPayloadSha256 =
    computeRealMobileIntegritySha256(evidence)
  const failures = validateRealMobileEvidence(
    evidence,
    context,
  )
  assert.ok(failures.includes('real-mobile-device-id-source'))
  assert.ok(failures.includes('real-mobile-foreground'))
  assert.ok(failures.includes('real-mobile-route-timing'))
  assert.ok(failures.includes('real-mobile-soak-recovery'))
})

test('real-mobile integrity rejects payload mutation', () => {
  const evidence = validMobileEvidence()
  evidence.device.browser.version = '141.0.0.0'
  assert.ok(
    validateRealMobileEvidence(
      evidence,
      context,
    ).includes('real-mobile-integrity'),
  )
})

test('real-mobile file verifier parses typed raw content rather than trusting the file hash', () => {
  const evidenceRoot = mkdtempSync(
    join(tmpdir(), 'atlas-real-mobile-file-'),
  )
  const evidencePath = join(evidenceRoot, 'mobile.json')
  const evidence = validMobileEvidence()
  writeFileSync(
    evidencePath,
    `${JSON.stringify(evidence, null, 2)}\n`,
  )
  const options = {
    evidencePath,
    expectedGateR1ContextSha256: context,
    schemaPath: resolve(
      import.meta.dirname,
      '../docs/atlas-deep-space/evidence/renderer-decision/real-mobile-device-evidence.schema.json',
    ),
  }
  assert.equal(verifyAtlasRealMobileEvidence(options).ok, true)
  evidence.soak.samples = []
  writeFileSync(
    evidencePath,
    `${JSON.stringify(evidence, null, 2)}\n`,
  )
  const replay = verifyAtlasRealMobileEvidence(options)
  assert.equal(replay.ok, false)
  assert.ok(replay.failures.includes('real-mobile-integrity'))
  assert.ok(replay.failures.includes('real-mobile-soak-recovery'))
})

test('future mobile tool is dormant and consumes only a future re-entry manifest', () => {
  const missingRoot = mkdtempSync(
    join(tmpdir(), 'atlas-real-mobile-missing-'),
  )
  assert.deepEqual(
    verifyAtlasRealMobileEvidenceSet({
      evidenceRoot: missingRoot,
      manifestPath: join(missingRoot, 'missing-manifest.json'),
    }).failures,
    ['future-mobile-evidence-manifest-missing'],
  )

  const evidenceRoot = mkdtempSync(
    join(tmpdir(), 'atlas-real-mobile-set-'),
  )
  try {
    const evidence = validMobileEvidence()
    const evidenceBytes = `${JSON.stringify(evidence, null, 2)}\n`
    writeFileSync(join(evidenceRoot, 'mobile.json'), evidenceBytes)
    const manifestPath = join(evidenceRoot, 'future-mobile-manifest.json')
    writeFileSync(
      manifestPath,
      `${JSON.stringify({
        version: 1,
        status: 'future-mobile-reentry',
        gateR1ContextSha256: context,
        files: [{
          path: 'mobile.json',
          sha256: createHash('sha256').update(evidenceBytes).digest('hex'),
        }],
      }, null, 2)}\n`,
    )
    const result = verifyAtlasRealMobileEvidenceSet({
      evidenceRoot,
      manifestPath,
    })
    assert.equal(result.ok, true, result.failures.join(','))
    assert.equal(result.dormant, true)
    assert.equal(result.results.length, 1)
  } finally {
    rmSync(evidenceRoot, { recursive: true, force: true })
  }
})

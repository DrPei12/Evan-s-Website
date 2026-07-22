import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

import {
  deriveSparkFrameLedger,
  verifySparkFrameLedgerFile,
} from '../spikes/atlas-renderer-decision/src/contracts/sparkFrameLedger.ts'
import {
  computeGateR1ContextSha256,
  deriveDesktopPerformanceTrace,
  validateGateR1EvidenceBundle,
} from '../spikes/atlas-renderer-decision/src/contracts/r1EvidenceBundle.ts'
import {
  passingGateR1Evidence,
  referencePc,
  surfaceProductScope,
  writePassingGateR1Fixture,
} from '../spikes/atlas-renderer-decision/tests/decisionFixture.ts'
import { verifyAtlasRendererR1 } from '../scripts/verify-atlas-renderer-r1.mjs'

const root = resolve(import.meta.dirname, '..')
const sha256 = (bytes: string | Buffer) =>
  createHash('sha256').update(bytes).digest('hex')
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
      const samples = baseSamples + (index < remainder ? 1 : 0)
      const frameStartMs = index * frameDurationMs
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

function writeJson(path: string, value: unknown): string {
  mkdirSync(dirname(path), { recursive: true })
  const bytes = `${JSON.stringify(value, null, 2)}\n`
  writeFileSync(path, bytes)
  return sha256(bytes)
}

test('typed R1 bundle rejects unknown kinds, duplicate identity, and stale context', () => {
  const gateR1Context = {
    version: 1 as const,
    createdAt: '2026-07-19T11:30:00.000Z',
    candidate:
      'split-webgpu-space-webgl2-spark-surface' as const,
    architectureTarget:
      'split-webgpu-space-webgl2-spark-surface' as const,
    gateR0ReportSha256: '1'.repeat(64),
    assetReadinessDocumentSha256: '2'.repeat(64),
    r1TimingThresholdContractSha256: '5'.repeat(64),
    surfaceProductScope,
    referencePc,
  }
  const boundContext = computeGateR1ContextSha256(gateR1Context)
  const descriptor = {
    evidenceId: 'desktop-reference',
    kind: 'desktop-performance-trace',
    path: 'gate-r1/desktop.json',
    sha256: 'a'.repeat(64),
    schemaVersion: 1,
    candidate: 'split-webgpu-space-webgl2-spark-surface',
    architectureTarget:
      'split-webgpu-space-webgl2-spark-surface',
    scenario: 'candidate-s-reference-desktop-routes',
    capturedAt: '2026-07-19T12:00:00.000Z',
    gateR1ContextSha256: boundContext,
    runSessionId: 'atlas-r1-session-desktop',
    testDeviceId: 'atlas-reference-desktop-1',
  }
  assert.deepEqual(
    validateGateR1EvidenceBundle(
      {
        version: 1,
        candidate:
          'split-webgpu-space-webgl2-spark-surface',
        architectureTarget:
          'split-webgpu-space-webgl2-spark-surface',
        context: gateR1Context,
        gateR1ContextSha256: boundContext,
        files: [
          descriptor,
          {
            ...descriptor,
            kind: 'arbitrary-json',
            path: 'GATE-R1/DESKTOP.JSON',
            gateR1ContextSha256: 'd'.repeat(64),
          },
        ],
      },
      boundContext,
    ).sort(),
    [
      'gate-r1-evidence-context',
      'gate-r1-evidence-duplicate-id',
      'gate-r1-evidence-duplicate-path',
      'gate-r1-evidence-duplicate-sha256',
      'gate-r1-evidence-kind',
      'gate-r1-evidence-required-kinds',
    ].sort(),
  )
})

test('desktop trace metrics are derived from actual frame samples', () => {
  const trace = {
    version: 1,
    kind: 'desktop-performance-trace',
    evidenceId: 'desktop-reference',
    candidate: 'split-webgpu-space-webgl2-spark-surface',
    architectureTarget:
      'split-webgpu-space-webgl2-spark-surface',
    scenario: 'candidate-s-reference-desktop-routes',
    capturedAt: '2026-07-19T12:00:00.000Z',
    gateR1ContextSha256: context,
    runSessionId: 'atlas-r1-session-desktop',
    testDeviceId: 'atlas-reference-desktop-1',
    surfaceSparkFrameLedgerEvidenceId: 'surface-spark-ledger',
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
      space: rawRoute(75_000, 60, 4_500),
      surface: rawRoute(90_000, 60, 5_400),
    },
  }
  const derived = deriveDesktopPerformanceTrace(
    trace,
    context,
  )
  assert.deepEqual(derived.failures, [])
  assert.equal(derived.metrics?.minimumFps, 60)
  assert.equal(
    derived.metrics?.maximumFrameTimeP95Ms,
    90_000 / 5_400,
  )

  trace.routes.surface.expectedDurationMs = 89_999
  assert.ok(
    deriveDesktopPerformanceTrace(
      trace,
      context,
    ).failures.includes(
      'desktop-performance-route-timing',
    ),
  )
})

function bindEvidenceHashes(
  value: unknown,
  evidenceSha256: string,
  depth = 0,
): void {
  if (!value || typeof value !== 'object') return
  for (const [key, child] of Object.entries(value)) {
    if (
      typeof child === 'string' &&
      (key.endsWith('evidenceSha256') ||
        key.endsWith('EvidenceSha256') ||
        key === 'reviewSha256' ||
        key === 'gateR1ReviewSha256') &&
      !(depth === 0 && key === 'gateR1EvidenceBundleSha256')
    ) {
      ;(value as Record<string, unknown>)[key] = evidenceSha256
    } else {
      bindEvidenceHashes(child, evidenceSha256, depth + 1)
    }
  }
}

test('R1 verifier reports the exact missing-summary blocker without writing files', () => {
  const result = spawnSync(
    process.execPath,
    ['scripts/verify-atlas-renderer-r1.mjs'],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(result.status, 1)
  assert.equal(result.stderr.trim(), 'gate-r1-summary-missing')
})

test('Spark frame ledger derives exact accounting and update p95 from real entries', () => {
  const derived = deriveSparkFrameLedger({
    version: 1,
    frames: [
      {
        acceptedFrameIndex: 0,
        routeElapsedMs: 0,
        sparkUpdateCalls: 1,
        updateStartedMs: 10,
        updateCompletedMs: 14,
        renderStartedMs: 15,
      },
      {
        acceptedFrameIndex: 1,
        routeElapsedMs: 16.7,
        sparkUpdateCalls: 1,
        updateStartedMs: 16,
        updateCompletedMs: 24,
        renderStartedMs: 25,
      },
    ],
  })
  assert.deepEqual(derived.failures, [])
  assert.deepEqual(derived.accounting, {
    renderedFrames: 2,
    sparkUpdateCalls: 2,
    framesWithZeroSparkUpdates: 0,
    framesWithMultipleSparkUpdates: 0,
    maxSparkUpdatesInOneFrame: 1,
  })
  assert.equal(derived.updateLatencyP95Ms, 8)
})

test('Spark frame ledger rejects unsafe paths, missing hashes, mutations, gaps, and render-before-update', () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-ledger-'))
  const ledgerPath = 'gate-r1/spark-frame-ledger.json'
  const absoluteLedger = join(evidenceRoot, ledgerPath)
  const validLedger = {
    version: 1,
    frames: [
      {
        acceptedFrameIndex: 0,
        routeElapsedMs: 0,
        sparkUpdateCalls: 1,
        updateStartedMs: 10,
        updateCompletedMs: 14,
        renderStartedMs: 15,
      },
    ],
  }
  const hash = writeJson(absoluteLedger, validLedger)
  assert.deepEqual(
    verifySparkFrameLedgerFile({
      evidenceRoot,
      ledgerPath,
      expectedSha256: hash,
    }).failures,
    [],
  )

  assert.ok(
    verifySparkFrameLedgerFile({
      evidenceRoot,
      ledgerPath: '../outside.json',
      expectedSha256: hash,
    }).failures.includes('spark-frame-ledger-path'),
  )
  assert.ok(
    verifySparkFrameLedgerFile({
      evidenceRoot,
      ledgerPath: 'gate-r1/missing.json',
      expectedSha256: hash,
    }).failures.includes('spark-frame-ledger-missing'),
  )

  writeJson(absoluteLedger, {
    ...validLedger,
    frames: [
      validLedger.frames[0],
      {
        ...validLedger.frames[0],
        acceptedFrameIndex: 2,
        routeElapsedMs: 20,
        updateStartedMs: 20,
        updateCompletedMs: 25,
        renderStartedMs: 24,
      },
    ],
  })
  const mutation = verifySparkFrameLedgerFile({
    evidenceRoot,
    ledgerPath,
    expectedSha256: hash,
  })
  assert.ok(mutation.failures.includes('spark-frame-ledger-hash'))

  const frameGap = deriveSparkFrameLedger({
    version: 1,
    frames: [
      validLedger.frames[0],
      {
        ...validLedger.frames[0],
        acceptedFrameIndex: 2,
        routeElapsedMs: 20,
        updateStartedMs: 20,
        updateCompletedMs: 25,
        renderStartedMs: 26,
      },
    ],
  })
  assert.ok(frameGap.failures.includes('spark-frame-ledger-entry'))

  const invalidOrder = deriveSparkFrameLedger({
    version: 1,
    frames: [
      validLedger.frames[0],
      {
        ...validLedger.frames[0],
        acceptedFrameIndex: 1,
        routeElapsedMs: 20,
        updateStartedMs: 20,
        updateCompletedMs: 25,
        renderStartedMs: 24,
      },
    ],
  })
  assert.ok(invalidOrder.failures.includes('spark-frame-ledger-order'))
})

test('R1 file verifier recomputes ledger accounting and rejects a nonexistent formatted ledger hash', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-verifier-'))
  const fixture = writePassingGateR1Fixture({ evidenceRoot })
  const summary = fixture.summary
  unlinkSync(
    join(evidenceRoot, summary.sparkAccounting.frameLedgerPath),
  )
  summary.sparkAccounting.frameLedgerPath =
    'gate-r1/missing-spark-frame-ledger.json'
  summary.sparkAccounting.surface.frameLedgerSha256 = 'a'.repeat(64)
  const summaryPath = join(evidenceRoot, 'gate-r1-summary.json')
  writeJson(summaryPath, summary)

  const result = await verifyAtlasRendererR1({
    summaryPath,
    evidenceRoot,
    schemaPath: join(
      root,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    ),
  })
  assert.equal(result.ok, false)
  assert.ok(result.failures.includes('spark-frame-ledger-missing'))

  assert.equal(readFileSync(summaryPath, 'utf8').includes('passed'), true)
})

test('R1 file verifier rejects a generic JSON reused for every evidence kind', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-complete-'))
  const sharedPath = 'gate-r1/shared-evidence.json'
  const ledgerPath = 'gate-r1/spark-frame-ledger.json'
  const bundlePath = 'gate-r1/evidence-bundle.json'
  const sharedHash = writeJson(join(evidenceRoot, sharedPath), {
    source: 'focused-r1-verifier-test',
  })
  const ledgerHash = writeJson(join(evidenceRoot, ledgerPath), {
    version: 1,
    frames: [
      {
        acceptedFrameIndex: 0,
        routeElapsedMs: 0,
        sparkUpdateCalls: 1,
        updateStartedMs: 10,
        updateCompletedMs: 14,
        renderStartedMs: 15,
      },
      {
        acceptedFrameIndex: 1,
        routeElapsedMs: 16.7,
        sparkUpdateCalls: 1,
        updateStartedMs: 16,
        updateCompletedMs: 24,
        renderStartedMs: 25,
      },
    ],
  })
  const summary = passingGateR1Evidence()
  bindEvidenceHashes(summary, sharedHash)
  summary.sparkAccounting.surface = {
    renderedFrames: 2,
    sparkUpdateCalls: 2,
    framesWithZeroSparkUpdates: 0,
    framesWithMultipleSparkUpdates: 0,
    maxSparkUpdatesInOneFrame: 1,
    evidenceId: 'surface-spark-ledger',
    evidenceSha256: sharedHash,
    frameLedgerSha256: ledgerHash,
  }
  summary.sparkAccounting.frameLedgerPath = ledgerPath
  summary.performance.sparkUpdateLatencyP95Ms.measured = 8
  summary.visual.userVisualApproval.reviewPath = sharedPath
  summary.gateR1EvidenceBundlePath = bundlePath
  summary.gateR1EvidenceBundleSha256 = writeJson(
    join(evidenceRoot, bundlePath),
    {
    version: 1,
    files: [
      {
        path: sharedPath,
        sha256: sharedHash,
        kind: 'combined-focused-evidence',
      },
      {
        path: ledgerPath,
        sha256: ledgerHash,
        kind: 'spark-frame-ledger',
      },
    ],
    },
  )
  const summaryPath = join(evidenceRoot, 'gate-r1-summary.json')
  writeJson(summaryPath, summary)
  const options = {
    summaryPath,
    evidenceRoot,
    schemaPath: join(
      root,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    ),
  }

  const passed = await verifyAtlasRendererR1(options)
  assert.equal(passed.ok, false)
  assert.ok(
    passed.failures.includes('gate-r1-evidence-bundle-schema'),
  )
})

test('R1 verifier accepts the reusable typed fixture and rejects summary metric replay', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-typed-'))
  const fixture = writePassingGateR1Fixture({ evidenceRoot })
  const options = {
    summaryPath: fixture.summaryPath,
    evidenceRoot,
    schemaPath: join(
      root,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    ),
  }
  const passed = await verifyAtlasRendererR1(options)
  assert.deepEqual(passed.failures, [])
  assert.equal(passed.ok, true)

  const bundle = JSON.parse(
    readFileSync(fixture.evidenceBundlePath, 'utf8'),
  )
  const staleGateContext = await verifyAtlasRendererR1({
    ...options,
    expectedContextBindings: {
      ...bundle.context,
      assetReadinessDocumentSha256: 'f'.repeat(64),
    },
  })
  assert.ok(
    staleGateContext.failures.includes('gate-r1-context-binding'),
  )

  fixture.summary.performance.referenceDesktopFps.measured = 65
  writeJson(fixture.summaryPath, fixture.summary)
  const replay = await verifyAtlasRendererR1(options)
  assert.ok(
    replay.failures.includes('gate-r1-desktop-derived-mismatch'),
  )

  const rebuilt = writePassingGateR1Fixture({ evidenceRoot })
  rebuilt.summary.surfacePlayability.pcInteractionAcknowledgementP95Ms.measured = 0
  rebuilt.summary.streaming.staleBytes.measured = 0
  rebuilt.summary.lifecycle.cpuMemoryGrowthPercent.measured = 0
  writeJson(rebuilt.summaryPath, rebuilt.summary)
  const crossGroupReplay = await verifyAtlasRendererR1({
    ...options,
    summaryPath: rebuilt.summaryPath,
  })
  assert.ok(
    crossGroupReplay.failures.includes(
      'gate-r1-surface-playability-derived-mismatch',
    ),
  )
  assert.ok(
    crossGroupReplay.failures.includes(
      'gate-r1-combined-streaming-derived-mismatch',
    ),
  )
  assert.ok(
    crossGroupReplay.failures.includes(
      'gate-r1-lifecycle-derived-mismatch',
    ),
  )
})

test('PC R1 bundle and verifier have no current mobile evidence dependency', () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-pc-only-'))
  const fixture = writePassingGateR1Fixture({ evidenceRoot })
  const bundle = JSON.parse(
    readFileSync(fixture.evidenceBundlePath, 'utf8'),
  )
  assert.equal('supportedRealMobileDeviceIds' in bundle.context, false)
  assert.equal(
    bundle.files.some(
      (entry: { kind: string }) => entry.kind === 'real-mobile-device-run',
    ),
    false,
  )
  const verifier = readFileSync(
    join(root, 'scripts/verify-atlas-renderer-r1.mjs'),
    'utf8',
  )
  assert.doesNotMatch(verifier, /verifyAtlasRealMobileEvidence|real-mobile/)
})

test('R1 verifier rejects modified trace bytes, stale context, and a Surface ledger detached from the performance timeline', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-mutation-'))
  const fixture = writePassingGateR1Fixture({ evidenceRoot })
  const options = {
    summaryPath: fixture.summaryPath,
    evidenceRoot,
    schemaPath: join(
      root,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    ),
  }
  const bundle = JSON.parse(
    readFileSync(fixture.evidenceBundlePath, 'utf8'),
  )
  const desktopDescriptor = bundle.files.find(
    (entry: { evidenceId: string }) =>
      entry.evidenceId === 'desktop-reference',
  )
  const desktopPath = join(evidenceRoot, desktopDescriptor.path)
  const desktop = JSON.parse(readFileSync(desktopPath, 'utf8'))
  desktop.gateR1ContextSha256 = 'd'.repeat(64)
  writeJson(desktopPath, desktop)

  const stale = await verifyAtlasRendererR1(options)
  assert.ok(stale.failures.includes('gate-r1-evidence-file-hash'))

  writePassingGateR1Fixture({ evidenceRoot })
  const rebuiltBundle = JSON.parse(
    readFileSync(fixture.evidenceBundlePath, 'utf8'),
  )
  const ledgerDescriptor = rebuiltBundle.files.find(
    (entry: { evidenceId: string }) =>
      entry.evidenceId === 'surface-spark-ledger',
  )
  const ledgerPath = join(evidenceRoot, ledgerDescriptor.path)
  const ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'))
  ledger.frames[100].routeElapsedMs += 1
  ledgerDescriptor.sha256 = writeJson(ledgerPath, ledger)
  fixture.summary.sparkAccounting.surface.evidenceSha256 =
    ledgerDescriptor.sha256
  fixture.summary.sparkAccounting.surface.frameLedgerSha256 =
    ledgerDescriptor.sha256
  fixture.summary.gateR1EvidenceBundleSha256 = writeJson(
    fixture.evidenceBundlePath,
    rebuiltBundle,
  )
  writeJson(fixture.summaryPath, fixture.summary)

  const detached = await verifyAtlasRendererR1(options)
  assert.ok(
    detached.failures.includes(
      'spark-frame-ledger-surface-trace-binding',
    ),
  )
})

test('ordinary file hashes detect stale raw evidence bytes', async () => {
  const evidenceRoot = mkdtempSync(join(tmpdir(), 'atlas-r1-hash-'))
  const fixture = writePassingGateR1Fixture({ evidenceRoot })
  const options = {
    summaryPath: fixture.summaryPath,
    evidenceRoot,
    schemaPath: join(
      root,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    ),
  }
  const bundle = JSON.parse(
    readFileSync(fixture.evidenceBundlePath, 'utf8'),
  )
  const desktopDescriptor = bundle.files.find(
    (entry: { evidenceId: string }) =>
      entry.evidenceId === 'desktop-reference',
  )
  const desktopPath = join(evidenceRoot, desktopDescriptor.path)
  const desktop = JSON.parse(readFileSync(desktopPath, 'utf8'))
  desktop.routes.space.frames[0].frameDurationMs += 0.25
  writeJson(desktopPath, desktop)
  const result = await verifyAtlasRendererR1(options)
  assert.ok(result.failures.includes('gate-r1-evidence-file-hash'))
})

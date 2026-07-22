import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'

import {
  validateGateR1Evidence,
} from '../src/contracts/r1EvidenceRules.ts'
import { passingGateR1Evidence } from './decisionFixture.ts'

test('complete Candidate S Gate R1 evidence satisfies every explicit hard metric', () => {
  const evidence = passingGateR1Evidence()
  assert.deepEqual(validateGateR1Evidence(evidence), [])
  const schema = JSON.parse(
    readFileSync(
      new URL(
        '../../../docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
        import.meta.url,
      ),
      'utf8',
    ),
  )
  const validate = new Ajv2020({
    strict: true,
    formats: { 'date-time': true },
  }).compile(schema)
  assert.equal(validate(evidence), true, JSON.stringify(validate.errors))
})

test('a missing Gate R1 hard metric blocks the relevant evidence group', () => {
  const evidence = passingGateR1Evidence() as unknown as {
    performance: Record<string, unknown>
  }
  delete evidence.performance.referenceDesktopFps
  assert.equal(
    validateGateR1Evidence(evidence).includes('gate-r1-performance'),
    true,
  )
})

test('false reference-PC, Surface, visual, lifecycle, and Spark evidence is blocked', () => {
  const evidence = passingGateR1Evidence()
  evidence.performance.referenceDesktopFps.passed = false
  evidence.surfacePlayability.routeTraversableAfterActivation.passed = false
  evidence.visual.userVisualApproval.approved = false
  evidence.lifecycle.maxCanvasCount.measured = 2
  evidence.sparkAccounting.surface.framesWithZeroSparkUpdates = 1
  assert.deepEqual(validateGateR1Evidence(evidence), [
    'gate-r1-performance',
    'gate-r1-surface-playability',
    'gate-r1-visual',
    'gate-r1-lifecycle',
    'gate-r1-spark-accounting',
  ])
})

test('unsupported prefetch reuse is recorded without being inferred or promoted', () => {
  const evidence = passingGateR1Evidence()
  evidence.streaming.appOwnedPrefetchReuse.result = 'unsupported'
  evidence.streaming.appOwnedPrefetchReuse.assumedReuse = false
  assert.equal(validateGateR1Evidence(evidence).length, 0)

  ;(
    evidence.streaming.appOwnedPrefetchReuse as {
      assumedReuse: boolean
    }
  ).assumedReuse = true
  assert.equal(
    validateGateR1Evidence(evidence).includes('gate-r1-streaming'),
    true,
  )
})

test('Gate R1 evidence cannot relax a hard threshold carried by the contract', () => {
  const evidence = passingGateR1Evidence()
  evidence.streaming.staleBytes.threshold.value = 10_000_000
  evidence.visual.trueBlackContamination.threshold.value = 1
  evidence.lifecycle.webglRecoveryMs.threshold.value = 60_000
  assert.deepEqual(validateGateR1Evidence(evidence), [
    'gate-r1-streaming',
    'gate-r1-visual',
    'gate-r1-lifecycle',
  ])
})

test('Gate R1 rejects non-finite measurements and invalid evidence hashes', () => {
  const evidence = passingGateR1Evidence()
  evidence.performance.referenceDesktopFps.measured = Number.NaN
  evidence.streaming.slowNetwork.evidenceSha256 = 'invalid'
  assert.deepEqual(validateGateR1Evidence(evidence), [
    'gate-r1-performance',
    'gate-r1-streaming',
  ])
})

test('Gate R1 rejects a vacuous zero-frame Spark route even though zero-frame accounting is internally consistent', () => {
  const evidence = passingGateR1Evidence()
  evidence.sparkAccounting.surface = {
    renderedFrames: 0,
    sparkUpdateCalls: 0,
    framesWithZeroSparkUpdates: 0,
    framesWithMultipleSparkUpdates: 0,
    maxSparkUpdatesInOneFrame: 0,
    evidenceId: 'surface-spark-ledger',
    evidenceSha256: '6'.repeat(64),
    frameLedgerSha256: 'a'.repeat(64),
  }
  assert.equal(
    validateGateR1Evidence(evidence).includes('gate-r1-spark-accounting'),
    true,
  )
})

test('typed R1 metrics reject fractional counts and negative count, time, byte, and rate values', () => {
  const fractionalCount = passingGateR1Evidence()
  fractionalCount.surfacePlayability.fallThroughCount.measured = 1.5
  assert.ok(
    validateGateR1Evidence(fractionalCount).includes(
      'gate-r1-surface-playability',
    ),
  )

  const negativeValues = [
    (evidence: ReturnType<typeof passingGateR1Evidence>) => {
      evidence.streaming.staleRequestCount.measured = -1
    },
    (evidence: ReturnType<typeof passingGateR1Evidence>) => {
      evidence.streaming.staleBytes.measured = -1
    },
    (evidence: ReturnType<typeof passingGateR1Evidence>) => {
      evidence.streaming.spaceRecognizableMs.measured = -1
    },
    (evidence: ReturnType<typeof passingGateR1Evidence>) => {
      evidence.performance.referenceDesktopDroppedFrameRate.measured = -0.1
    },
  ]
  for (const mutate of negativeValues) {
    const evidence = passingGateR1Evidence()
    mutate(evidence)
    assert.notDeepEqual(validateGateR1Evidence(evidence), [])
  }

  const oversizedRate = passingGateR1Evidence()
  oversizedRate.performance.referenceDesktopLongFrameRate.measured = 1.1
  assert.ok(
    validateGateR1Evidence(oversizedRate).includes(
      'gate-r1-performance',
    ),
  )
})

test('R1 rejects caller-defined color contracts and backend divergence', () => {
  const evidence = passingGateR1Evidence()
  ;(
    evidence.visual.colorPipeline.spaceRenderer as {
      outputColorSpace: string
    }
  ).outputColorSpace = 'display-p3'
  ;(
    evidence.visual.colorPipeline.surfaceRenderer as {
      outputColorSpace: string
    }
  ).outputColorSpace = 'display-p3'
  assert.ok(
    validateGateR1Evidence(evidence).includes('gate-r1-visual'),
  )
})

test('both transition directions require consistent nonnegative timings and zero runtime overlap', () => {
  const evidence = passingGateR1Evidence()
  assert.deepEqual(validateGateR1Evidence(evidence), [])

  evidence.transitions.spaceToSurface.totalMs += 1
  ;(
    evidence.transitions.surfaceToSpace as {
      gpuRuntimeOverlapCount: number
      readyContentDelayMs: number
    }
  ).gpuRuntimeOverlapCount = 1
  ;(
    evidence.transitions.surfaceToSpace as {
      gpuRuntimeOverlapCount: number
      readyContentDelayMs: number
    }
  ).readyContentDelayMs = 1
  assert.ok(
    validateGateR1Evidence(evidence).includes('gate-r1-transitions'),
  )
})

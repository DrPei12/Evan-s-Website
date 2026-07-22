import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  REQUIRED_R0_CAPABILITIES,
  createEmptyR0Report,
} from '../src/r0/capabilityTypes.ts'
import { R0_NAVIGATION_SCENARIOS } from '../src/r0/prefetchScenarios.ts'

test('Gate R0 records every Atlas Spark capability before expensive work', () => {
  assert.deepEqual(REQUIRED_R0_CAPABILITIES, [
    'cameraFoveationPriority',
    'targetHeaderPrefetch',
    'targetRootPrefetch',
    'velocityCorridorPrefetch',
    'requestReprioritization',
    'requestCancellation',
    'requestedPageTelemetry',
    'decodedPageTelemetry',
    'residentPageTelemetry',
    'evictedPageTelemetry',
    'globalBudgetControl',
    'disposal',
    'reinitialization',
  ])
  assert.equal(
    Object.values(createEmptyR0Report().capabilities).every(
      (value) => value.status === 'unsupported',
    ),
    true,
  )
  assert.equal(createEmptyR0Report().status, 'blocked')
})

test('Gate R0 declares every deterministic navigation scenario', () => {
  assert.deepEqual(
    R0_NAVIGATION_SCENARIOS.map((scenario) => scenario.id),
    [
      'camera-rotation',
      'target-selection',
      'velocity-corridor',
      'retarget',
      'cancel-and-reinitialize',
    ],
  )
  assert.equal(
    R0_NAVIGATION_SCENARIOS.every(
      (scenario, index) => scenario.atMs === index * 1_000,
    ),
    true,
  )
})

test('Spark probe uses public APIs and observable evidence only', () => {
  const source = readFileSync(
    new URL('../src/r0/SparkCapabilityProbe.ts', import.meta.url),
    'utf8',
  )
  assert.doesNotMatch(
    source,
    /\._|(?:\w|\))\[['"][^'"]+['"]\]|monkeyPatch|prototype\[|Object\.getOwnProperty/,
  )
  assert.match(source, /SparkRenderer/)
  assert.match(source, /SplatMesh/)
  assert.match(source, /SplatPager/)
  assert.match(source, /requestLedger/)
})

test('unsupported capability evidence is distinct from a blocked probe', () => {
  const report = createEmptyR0Report()
  report.status = 'evaluated'
  report.capabilities.targetRootPrefetch = {
    status: 'unsupported',
    reason: 'No public invocation is available.',
    evidenceRefs: ['public-api:spark-2.1.0'],
    basis: ['public-api'],
  }
  assert.equal(report.status, 'evaluated')
  assert.equal(report.capabilities.targetRootPrefetch.status, 'unsupported')
})

test('managed runner and verifier preserve evaluated reports with unsupported capabilities', () => {
  const runner = readFileSync(
    new URL('../../../scripts/run-atlas-renderer-r0.mjs', import.meta.url),
    'utf8',
  )
  const verifier = readFileSync(
    new URL('../../../scripts/verify-atlas-renderer-r0.mjs', import.meta.url),
    'utf8',
  )
  assert.match(runner, /finally/)
  assert.match(runner, /browserClosed/)
  assert.match(runner, /serverStopped/)
  assert.match(verifier, /report\.status !== 'evaluated'/)
  assert.doesNotMatch(verifier, /status === 'unsupported'.*throw/s)
  assert.doesNotMatch(verifier, /writeFile\(reportPath/)
  assert.doesNotMatch(verifier, /report\.status\s*=\s*['"]blocked['"]/)
})

test('Gate R0 schema is closed and distinguishes evaluated from blocked', () => {
  const schema = JSON.parse(
    readFileSync(
      new URL(
        '../../../docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.schema.json',
        import.meta.url,
      ),
      'utf8',
    ),
  ) as {
    additionalProperties?: boolean
    properties?: { status?: { enum?: string[] } }
  }
  assert.equal(schema.additionalProperties, false)
  assert.deepEqual(schema.properties?.status?.enum, ['evaluated', 'blocked'])
})

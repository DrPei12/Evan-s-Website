import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const readJson = (path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))

test('selected renderer decision schema uses the complete authoritative artifact', () => {
  const schema = readJson(
    '../docs/atlas-deep-space/evidence/renderer-decision/renderer-decision.schema.json',
  )
  const selected = schema.$defs.selected
  assert.deepEqual(selected.required, [
    'status',
    'selectedArchitecture',
    'spaceBackend',
    'surfaceBackend',
    'environmentLanguage',
    'maxCanvasCount',
    'gpuRuntimeOverlapCount',
    'decidedBy',
    'decidedAt',
    'rationale',
    'acceptedSurfaceScopeVersion',
    'acceptedConstraints',
    'gateR0ReportSha256',
    'assetReadinessDocumentSha256',
    'spaceAssetSetSha256',
    'surfaceAssetSetSha256',
    'gateR1SummarySha256',
    'failures',
  ])
  assert.equal(
    selected.properties.selectedArchitecture.const,
    'split-webgpu-space-webgl2-spark-surface',
  )
  assert.equal(selected.properties.environmentLanguage.const, 'primary')
  assert.equal(selected.properties.maxCanvasCount.const, 1)
  assert.equal(selected.properties.gpuRuntimeOverlapCount.const, 0)
  assert.equal(selected.properties.decidedBy.const, 'user')
  assert.equal(selected.properties.decidedAt.format, 'date-time')
  assert.equal(selected.properties.rationale.minLength, 1)
  assert.equal(
    selected.properties.acceptedSurfaceScopeVersion.const,
    'ai-research-landing-basin-first-person-v2',
  )
  assert.equal(selected.properties.acceptedConstraints.minItems, 1)
})

test('Gate R1 schema requires all explicit evidence groups and Spark frame ledger accounting', () => {
  const schema = readJson(
    '../docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
  )
  assert.deepEqual(schema.required, [
    'version',
    'status',
    'gateR1ContextSha256',
    'gateR1EvidenceBundlePath',
    'gateR1EvidenceBundleSha256',
    'candidate',
    'referencePc',
    'evidenceBindings',
    'timing',
    'transitions',
    'performance',
    'surfacePlayability',
    'streaming',
    'visual',
    'lifecycle',
    'sparkAccounting',
  ])
  assert.deepEqual(schema.$defs.sparkAccounting.properties.surface.required, [
    'renderedFrames',
    'sparkUpdateCalls',
    'framesWithZeroSparkUpdates',
    'framesWithMultipleSparkUpdates',
    'maxSparkUpdatesInOneFrame',
    'evidenceId',
    'evidenceSha256',
    'frameLedgerSha256',
  ])
  assert.equal(
    schema.$defs.sparkAccounting.properties.surface.properties
      .renderedFrames.minimum,
    1,
  )
  assert.deepEqual(
    schema.properties.transitions.required,
    ['spaceToSurface', 'surfaceToSpace'],
  )
  assert.equal(
    schema.properties.transitions.properties.spaceToSurface.$ref,
    '#/$defs/spaceToSurfaceTransition',
  )
  assert.equal(
    schema.properties.transitions.properties.surfaceToSpace.$ref,
    '#/$defs/surfaceToSpaceTransition',
  )

  const bundleSchema = readJson(
    '../docs/atlas-deep-space/evidence/renderer-decision/gate-r1-evidence-bundle.schema.json',
  )
  assert.deepEqual(bundleSchema.$defs.context.required, [
    'version',
    'createdAt',
    'candidate',
    'architectureTarget',
    'gateR0ReportSha256',
    'assetReadinessDocumentSha256',
    'r1TimingThresholdContractSha256',
    'surfaceProductScope',
    'referencePc',
  ])
  assert.equal(
    bundleSchema.$defs.kind.enum.includes('real-mobile-device-run'),
    false,
  )
  assert.deepEqual(
    schema.$defs.evidenceBindings.required.slice(6, 9),
    ['movementLedger', 'interactionLedger', 'alignmentCheckpoints'],
  )
  assert.equal(
    bundleSchema.$defs.surfaceProductScope.properties.requirements
      .properties.spaceSurfaceSpaceLifecycle.const,
    true,
  )
  assert.equal(
    schema.$defs.visual.properties.userVisualApproval.$ref,
    '#/$defs/userVisualApproval',
  )
})

test('Asset Readiness schema rejects command substitutions and keeps final Surface hash conditional on passed automation', () => {
  const schema = readJson(
    '../docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.schema.json',
  )
  assert.equal(
    schema.$defs.missingAsset.properties.producerStatus.const,
    'not-implemented',
  )
  assert.match(
    schema.$defs.missingAsset.properties.buildCommand.pattern,
    /<\[\^>\]\+>/,
  )
  assert.ok(schema.$defs.surface.properties.assetSetSha256)
  assert.equal(
    schema.$defs.surface.properties.radBuilder.$ref,
    '#/$defs/radBuilder',
  )
})

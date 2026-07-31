import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'

import { isValidIso8601 } from '../spikes/atlas-renderer-decision/src/contracts/strictIso8601.ts'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(
  resolve(root, 'spikes/atlas-renderer-decision/package.json'),
)
const Ajv2020Module = require('ajv/dist/2020')
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module
const readJson = (name: string) =>
  JSON.parse(
    readFileSync(
      resolve(root, 'docs/atlas-deep-space/evidence/renderer-decision', name),
      'utf8',
    ),
  )

const manifest = readJson('asset-readiness.json')
const schema = readJson('asset-readiness.schema.json')

test('Asset Readiness stays schema-valid and blocked only by unfinished assets/reviews', () => {
  const ajv = new Ajv2020({ allErrors: true, strict: true })
  ajv.addFormat('date-time', {
    type: 'string',
    validate: isValidIso8601,
  })
  const validate = ajv.compile(schema)
  assert.equal(validate(manifest), true, JSON.stringify(validate.errors))
  assert.equal(manifest.status, 'blocked')
  assert.equal(manifest.space.automatedStatus, 'passed')
  assert.equal(manifest.space.humanApproval.approved, true)
  assert.ok(manifest.space.humanApproval.reviewer.length > 0)
  assert.ok(isValidIso8601(manifest.space.humanApproval.reviewedAt))
  assert.equal(manifest.surface.automatedStatus, 'blocked')
  assert.equal(manifest.surface.humanApproval.approved, false)
})

test('Surface product scope is an accepted product constraint', () => {
  assert.deepEqual(
    {
      scopeVersion: manifest.surfaceProductScope.scopeVersion,
      status: manifest.surfaceProductScope.status,
      movement: manifest.surfaceProductScope.movement,
    },
    {
      scopeVersion: 'ai-research-landing-basin-first-person-v2',
      status: 'accepted',
      movement: 'first-person-walk-run',
    },
  )
  assert.ok(manifest.surfaceProductScope.constraints.length > 0)
  assert.ok(manifest.surfaceProductScope.retestTriggers.length > 0)
  assert.ok(
    Object.values(manifest.surfaceProductScope.requirements).every(
      (required) => required === true,
    ),
  )
  assert.deepEqual(manifest.surfaceProductScope.exclusions, [
    'shooting',
    'projectiles',
    'explosions',
    'terrain-destruction',
    'splat-native-rigid-body-physics',
    'frame-critical-splat-raycasts',
    'vehicles',
    'npcs',
    'missions',
    'knowledge-presentation',
  ])
  assert.deepEqual(manifest.surfaceProductScope.publicApiConfirmed, [
    'camera-foveation-priority',
    'global-max-paged-splats-budget',
    'disposal',
    'reinitialization',
  ])
  assert.equal(manifest.surfaceProductScope.publicApiUnsupported.length, 9)
  assert.doesNotMatch(
    JSON.stringify(manifest.surfaceProductScope),
    /confirmedBy|confirmation|signature|nonce|receipt|trust/i,
  )
})

test('Space assets keep progressive mesh and collider coverage', () => {
  const kinds = new Set(
    manifest.space.assets.map((asset: { kind: string }) => asset.kind),
  )
  for (const kind of [
    'pbr-ship',
    'final-relic-mesh',
    'coarse-mesh-page',
    'geometry-refinement-page',
    'material-refinement-page',
    'renderer-neutral-page-manifest',
    'rapier-collider',
  ]) {
    assert.ok(kinds.has(kind), kind)
  }
})

test('Surface missing assets remain explicit without fabricated files', () => {
  assert.deepEqual(manifest.surface.assets, [])
  assert.deepEqual(
    new Set(manifest.surface.missing.map((missing: { id: string }) => missing.id)),
    new Set([
      'landing-basin-design-source',
      'landing-basin-capture-source',
      'landing-basin-source-ply',
      'landing-basin-spz',
      'landing-basin-rad',
      'landing-basin-gameplay',
      'landing-basin-collider',
      'landing-basin-navmesh',
      'landing-basin-gameplay-materials',
      'landing-basin-region-manifest',
      'landing-basin-coordinate-frame-and-anchors',
      'landing-basin-interaction-proxy',
      'landing-basin-world-state-mechanism',
      'landing-basin-blocked-open-route',
      'landing-basin-alignment-checkpoints',
      'landing-basin-offline-review-captures',
    ]),
  )
  for (const missing of manifest.surface.missing) {
    assert.equal(missing.producerStatus, 'not-implemented')
    assert.ok(missing.requiredPath.length > 0)
    assert.ok(missing.buildCommand.length > 0)
  }
})

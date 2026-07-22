import assert from 'node:assert/strict'
import test from 'node:test'

import {
  deriveAssetGateFailures,
  deriveAssetReadinessState,
} from '../spikes/atlas-renderer-decision/scripts/asset-readiness-state.mjs'

const review = (approved: boolean) => ({ approved })

function input({
  spaceApproved = false,
  surfaceAutomated = false,
  surfaceApproved = false,
} = {}) {
  return {
    space: {
      automatedStatus: 'passed',
      humanApproval: review(spaceApproved),
    },
    surface: {
      automatedStatus: surfaceAutomated ? 'passed' : 'blocked',
      humanApproval: review(surfaceApproved),
    },
  }
}

test('Asset Gate derives only practical asset and visual blockers', () => {
  assert.deepEqual(deriveAssetGateFailures(input()), [
    'space-human-approval',
    'surface-final-assets',
    'surface-human-approval',
  ])
})

test('Asset Gate passes after both asset sets and reviews pass', () => {
  assert.deepEqual(
    deriveAssetReadinessState(
      input({
        spaceApproved: true,
        surfaceAutomated: true,
        surfaceApproved: true,
      }),
    ),
    { status: 'passed', blockers: [] },
  )
})

test('Asset verifier exports the reusable practical predicate', async () => {
  const verifier = await import(
    '../scripts/verify-atlas-renderer-assets.mjs'
  )
  const result = await verifier.verifyAtlasRendererAssets({
    mode: 'automated',
    writeReport: false,
  })
  assert.match(
    result.verification.assetReadinessDocumentSha256,
    /^[a-f0-9]{64}$/,
  )
  assert.deepEqual(result.blockers, [
    'space-human-approval',
    'surface-final-assets',
    'surface-human-approval',
  ])
})

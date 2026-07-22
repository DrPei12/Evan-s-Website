import assert from 'node:assert/strict'
import test from 'node:test'

import { evaluateRendererDecision } from '../src/contracts/decisionRules.ts'
import {
  passingSplitInput,
  SPLIT,
  UNIFIED,
} from './decisionFixture.ts'

function blockedFailures(
  result: ReturnType<typeof evaluateRendererDecision>,
): string[] {
  assert.equal(result.status, 'blocked')
  return result.status === 'blocked' ? result.failures : []
}

test('split renderer is selected after R0, Assets, R1, and plain user decision', () => {
  const result = evaluateRendererDecision(passingSplitInput())
  assert.equal(result.status, 'selected')
  if (result.status === 'selected') {
    assert.equal(result.selectedArchitecture, SPLIT)
    assert.equal(result.spaceBackend, 'webgpu-mesh')
    assert.equal(result.surfaceBackend, 'webgl2-spark')
    assert.equal(result.environmentLanguage, 'primary')
    assert.equal(result.maxCanvasCount, 1)
    assert.equal(result.gpuRuntimeOverlapCount, 0)
    assert.equal(result.decidedBy, 'user')
    assert.equal(result.decidedAt, '2026-07-19T12:00:00.000Z')
    assert.match(result.rationale, /WebGPU/)
    assert.equal(
      result.acceptedSurfaceScopeVersion,
      'ai-research-landing-basin-first-person-v2',
    )
    assert.deepEqual(result.acceptedConstraints, [
      'bounded landing basin',
    ])
  }
})

test('Surface product scope is a normal architecture constraint', () => {
  const input = passingSplitInput()
  input.assets.surfaceProductScope.constraints = []
  const result = evaluateRendererDecision(input)
  assert.equal(result.status, 'blocked')
  assert.ok(blockedFailures(result).includes('surface-product-scope'))
})

test('missing asset or R1 evidence blocks selection', () => {
  const assets = passingSplitInput()
  assets.assets.status = 'blocked'
  assert.ok(
    blockedFailures(evaluateRendererDecision(assets)).includes(
      'combined-asset-readiness',
    ),
  )

  const r1 = passingSplitInput()
  r1.r1.status = 'blocked'
  assert.ok(
    blockedFailures(evaluateRendererDecision(r1)).includes(
      'gate-r1-summary',
    ),
  )
})

test('plain user decision must be explicit and accept the current Surface scope', () => {
  const input = passingSplitInput()
  input.userDecision.decidedBy = 'agent' as 'user'
  const result = evaluateRendererDecision(input)
  assert.ok(
    blockedFailures(result).includes(
      'plain-user-renderer-decision',
    ),
  )

  const staleScope = passingSplitInput()
  staleScope.userDecision.acceptedConstraints = ['different scope']
  assert.ok(
    blockedFailures(evaluateRendererDecision(staleScope)).includes(
      'plain-user-renderer-decision',
    ),
  )
})

test('unified Spark candidate remains comparison-only', () => {
  const input = passingSplitInput()
  input.requestedCandidate = UNIFIED
  const result = evaluateRendererDecision(input)
  assert.ok(
    blockedFailures(result).includes(
      'unified-candidate-r0-ineligible',
    ),
  )
})

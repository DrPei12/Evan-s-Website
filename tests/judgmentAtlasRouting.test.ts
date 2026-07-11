import assert from 'node:assert/strict'
import test from 'node:test'

import { getClaims } from '../src/lib/atlasClaims.ts'
import { ATLAS_QUESTIONS } from '../src/lib/atlasClaimsData.ts'
import {
  parseJudgmentAtlasState,
  serializeJudgmentAtlasState,
} from '../src/lib/judgmentAtlasRouting.ts'

test('judgment routing accepts only home-planet claims', () => {
  const state = parseJudgmentAtlasState(
    '?planet=rag&claim=claim-rag-knowledge-compilation',
    getClaims(),
    ATLAS_QUESTIONS
  )

  assert.deepEqual(state, {
    planetSlug: 'rag',
    claimSlug: 'claim-rag-knowledge-compilation',
    invalidReason: undefined,
  })
})

test('judgment routing falls back to the first planet with owned questions', () => {
  const state = parseJudgmentAtlasState(
    '?planet=personal-systems&claim=claim-rag-knowledge-compilation',
    getClaims(),
    ATLAS_QUESTIONS
  )

  assert.equal(state.planetSlug, 'rag')
  assert.equal(state.claimSlug, undefined)
  assert.ok(state.invalidReason)
})

test('judgment state serializes to the independent route', () => {
  assert.equal(
    serializeJudgmentAtlasState({
      planetSlug: 'rag',
      claimSlug: 'claim-local-first-wiki',
    }),
    '/knowledge/judgments?planet=rag&claim=claim-local-first-wiki'
  )
})

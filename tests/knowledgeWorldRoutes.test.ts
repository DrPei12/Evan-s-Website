import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildJudgmentHref,
  getKnowledgeWorldPath,
  KNOWLEDGE_WORLD_PATHS,
} from '../src/lib/knowledgeWorldRoutes.ts'

test('every Atlas planet has a stable domain route', () => {
  assert.deepEqual(KNOWLEDGE_WORLD_PATHS, {
    'ai-research': '/knowledge/ai-research',
    'ai-agents': '/knowledge/ai-agents',
    rag: '/knowledge/rag',
    'developer-tools': '/knowledge/developer-tools',
    'product-judgment': '/knowledge/product-judgment',
    'personal-systems': '/knowledge/personal-systems',
  })
  assert.equal(getKnowledgeWorldPath('rag'), '/knowledge/rag')
})

test('judgment links use the independent mode and preserve optional claim', () => {
  assert.equal(
    buildJudgmentHref({ planetSlug: 'rag' }),
    '/knowledge/judgments?planet=rag'
  )
  assert.equal(
    buildJudgmentHref({
      planetSlug: 'rag',
      claimSlug: 'claim-rag-knowledge-compilation',
    }),
    '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation'
  )
})

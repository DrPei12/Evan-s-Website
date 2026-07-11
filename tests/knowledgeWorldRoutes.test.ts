import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildJudgmentHref,
  getKnowledgeWorldPath,
  KNOWLEDGE_WORLD_PATHS,
} from '../src/lib/knowledgeWorldRoutes.ts'
import { buildKnowledgeWorldEntryHref } from '../src/lib/knowledgeWorldEntryRoutes.ts'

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

test('root discovery maps entries into six independent URL vocabularies', () => {
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'ai-research', legacyContinentSlug: 'frontier-models', entrySlug: 'thin-wrapper-to-workflow-products' }),
    '/knowledge/ai-research?deck=model-telescope&signal=thin-wrapper-to-workflow-products'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'ai-agents', legacyContinentSlug: 'multi-agent-work-patterns', entrySlug: 'multi-agent-team-patterns' }),
    '/knowledge/ai-agents?lab=multi-agent-simulation&trace=multi-agent-team-patterns'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'rag', legacyContinentSlug: 'local-first-wiki-workflow', entrySlug: 'local-first-wiki-second-brain' }),
    '/knowledge/rag?stop=evidence-stacks&node=local-first-wiki-second-brain'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'developer-tools', legacyContinentSlug: 'tool-evaluation', entrySlug: 'model-catalog-builder-evidence' }),
    '/knowledge/developer-tools?zone=evaluation-plot&tool=model-catalog-builder-evidence'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'product-judgment', legacyContinentSlug: 'ai-feature-design', entrySlug: 'model-catalog-builder-evidence' }),
    '/knowledge/product-judgment?gallery=feature-studio&exhibit=model-catalog-builder-evidence'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'personal-systems', legacyContinentSlug: 'self-review', entrySlug: 'clothingrecycler-retrospective' }),
    '/knowledge/personal-systems?depth=review-trench&memory=clothingrecycler-retrospective'
  )
})

test('root discovery uses each world entrance when no placement is requested', () => {
  assert.equal(buildKnowledgeWorldEntryHref({ planetSlug: 'rag' }), '/knowledge/rag?stop=entry-hall')
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'ai-agents', entrySlug: 'agent-harness-before-autonomy' }),
    '/knowledge/ai-agents?lab=mission-control&trace=agent-harness-before-autonomy'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'rag', legacyContinentSlug: 'retrieval-indexing', entrySlug: 'creative-output-loop' }),
    '/knowledge/rag?stop=memory-dome&node=creative-output-loop'
  )
})

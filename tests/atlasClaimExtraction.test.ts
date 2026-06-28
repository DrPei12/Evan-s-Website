import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildExtractionPrompt,
  extractJsonBlock,
  parseClaimFromLLM,
  suggestEpistemicStatus,
} from '../src/lib/atlasClaimExtraction.ts'
import type { AtlasEntry } from '../src/lib/knowledgeAtlasTypes.ts'

const ENTRY: AtlasEntry = {
  slug: 'rag-as-knowledge-compilation',
  type: 'thesis',
  title: { en: 'RAG can be a knowledge compilation layer', zh: 'RAG 可以成为知识编译层' },
  summary: { en: 'Compile sources into a wiki before query time.', zh: '查询前先把资料编译成 Wiki。' },
  judgment: { en: 'Index and log discipline matters more than retrieval infra.', zh: 'index 与 log 的纪律比检索基础设施更重要。' },
  status: 'in-practice',
  staleness: 'fresh',
  visibility: 'public',
  planetSlugs: ['rag', 'personal-systems'],
  continentSlugs: ['knowledge-compilation'],
  relatedPostSlugs: [],
  relatedProjectSlugs: [],
  sourceLinks: [],
  createdAt: '2026-06-09',
  lastUpdated: '2026-06-09',
}

const GOOD_LLM_OUTPUT = `Here is the claim:
\`\`\`json
{
  "conclusion": { "en": "Compilation beats retrieval at small scale.", "zh": "小规模下，编译胜过检索。" },
  "reasoning": { "en": "The compile step is where the value is.", "zh": "价值在编译这一步。" },
  "epistemicStatus": "tentative",
  "homeQuestionSlug": "rag-shape-personal-system"
}
\`\`\``

test('suggestEpistemicStatus maps every AtlasStatus to a valid tier', () => {
  assert.equal(suggestEpistemicStatus('verified'), 'confident')
  assert.equal(suggestEpistemicStatus('in-practice'), 'tentative')
  assert.equal(suggestEpistemicStatus('working-hypothesis'), 'tentative')
  assert.equal(suggestEpistemicStatus('observing'), 'open-question')
  assert.equal(suggestEpistemicStatus('draft'), 'open-question')
  assert.equal(suggestEpistemicStatus('needs-review'), 'open-question')
})

test('buildExtractionPrompt includes judgment, suggested status, and question slugs', () => {
  const prompt = buildExtractionPrompt(ENTRY, ['rag-shape-personal-system', 'q2'])
  assert.ok(prompt.includes('index 与 log'))
  assert.ok(prompt.includes('tentative'))
  assert.ok(prompt.includes('rag-shape-personal-system'))
  assert.ok(prompt.includes('JSON'))
})

test('extractJsonBlock tolerates fences and surrounding prose', () => {
  assert.equal(extractJsonBlock('```json\n{"a":1}\n```'), '{"a":1}')
  assert.equal(extractJsonBlock('text {"a":1} more'), '{"a":1}')
  assert.throws(() => extractJsonBlock('no json here'))
})

test('parseClaimFromLLM produces an INBOX EXTRACTED claim (author-identity red line)', () => {
  const claim = parseClaimFromLLM(GOOD_LLM_OUTPUT, {
    entry: ENTRY,
    homePlanetSlug: 'rag',
    validQuestionSlugs: ['rag-shape-personal-system'],
    now: '2026-06-25',
  })

  assert.equal(claim.draftState, 'inbox')
  assert.equal(claim.origin, 'extracted')
  assert.equal(claim.entrySlug, 'rag-as-knowledge-compilation')
  assert.equal(claim.slug, 'claim-rag-as-knowledge-compilation')
  assert.deepEqual(claim.planetSlugs, ['rag', 'personal-systems'])
  assert.equal(claim.homePlanetSlug, 'rag')
  assert.equal(claim.homeQuestionSlug, 'rag-shape-personal-system')
  assert.equal(claim.epistemicStatus, 'tentative')
  assert.ok(claim.conclusion.en.trim() && claim.conclusion.zh.trim())
  assert.ok(claim.reasoning.en.trim() && claim.reasoning.zh.trim())
})

test('parseClaimFromLLM rejects malformed output (no silent junk)', () => {
  const opts = {
    entry: ENTRY,
    homePlanetSlug: 'rag' as const,
    validQuestionSlugs: ['rag-shape-personal-system'],
    now: '2026-06-25',
  }

  assert.throws(() =>
    parseClaimFromLLM(
      '{"conclusion":{"en":"x","zh":""},"reasoning":{"en":"y","zh":"z"},"epistemicStatus":"tentative","homeQuestionSlug":"rag-shape-personal-system"}',
      opts
    )
  )
  assert.throws(() =>
    parseClaimFromLLM(
      '{"conclusion":{"en":"x","zh":"x"},"reasoning":{"en":"y","zh":"y"},"epistemicStatus":"maybe","homeQuestionSlug":"rag-shape-personal-system"}',
      opts
    )
  )
  assert.throws(() =>
    parseClaimFromLLM(
      '{"conclusion":{"en":"x","zh":"x"},"reasoning":{"en":"y","zh":"y"},"epistemicStatus":"tentative","homeQuestionSlug":"nope"}',
      opts
    )
  )
  assert.throws(() => parseClaimFromLLM('the model refused', opts))
})

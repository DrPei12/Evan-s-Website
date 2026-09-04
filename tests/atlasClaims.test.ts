import assert from 'node:assert/strict'
import test from 'node:test'

import {
  ATLAS_CLAIMS,
  ATLAS_QUESTIONS,
  filterClaimsByEpistemicStatus,
  getClaims,
  getClaimsForPlanet,
  getClaimsForQuestion,
  getCoveredEntrySlugs,
  getHomeClaimsForPlanet,
  getPlanetRenderMode,
  getPublishedClaims,
  getQuestionsForPlanet,
  planetHasClaims,
  resolveRelatedClaims,
} from '../src/lib/atlasClaims.ts'
import {
  ATLAS_ENTRIES,
  getAtlasEntry,
  getAtlasPlanet,
  getPublicAtlasEntries,
  searchAtlas,
} from '../src/lib/knowledgeAtlas.ts'
import { EPISTEMIC_STATUSES } from '../src/lib/knowledgeAtlasTypes.ts'
import type { AtlasClaim } from '../src/lib/knowledgeAtlasTypes.ts'
import { searchClaims } from '../src/components/knowledge-atlas/atlasClientUtils.ts'

const EPISTEMIC_SET = new Set<string>(EPISTEMIC_STATUSES)
const ENTRY_SLUGS = new Set(ATLAS_ENTRIES.map((entry) => entry.slug))

function makeClaim(
  overrides: Partial<AtlasClaim> & { slug: string }
): AtlasClaim {
  return {
    conclusion: { en: 'Test claim', zh: '测试判断' },
    epistemicStatus: 'tentative',
    reasoning: { en: 'Test reasoning', zh: '测试理由' },
    planetSlugs: ['rag'],
    homePlanetSlug: 'rag',
    homeQuestionSlug: 'rag-shape-personal-system',
    links: [],
    origin: 'authored',
    draftState: 'published',
    createdAt: '2026-06-25',
    lastUpdated: '2026-06-25',
    ...overrides,
  }
}

test('published claims are bilingual, well-formed, and validly typed', () => {
  for (const claim of getClaims()) {
    assert.ok(claim.conclusion.en.trim(), `${claim.slug} needs English conclusion`)
    assert.ok(claim.conclusion.zh.trim(), `${claim.slug} needs Chinese conclusion`)
    assert.ok(claim.reasoning.en.trim(), `${claim.slug} needs English reasoning`)
    assert.ok(claim.reasoning.zh.trim(), `${claim.slug} needs Chinese reasoning`)
    assert.ok(
      EPISTEMIC_SET.has(claim.epistemicStatus),
      `${claim.slug} has invalid epistemicStatus ${claim.epistemicStatus}`
    )
    assert.ok(claim.lastUpdated, `${claim.slug} needs lastUpdated`)
    assert.ok(claim.planetSlugs.length > 0, `${claim.slug} needs planet mapping`)
    assert.ok(
      claim.planetSlugs.includes(claim.homePlanetSlug),
      `${claim.slug} homePlanetSlug must be one of planetSlugs`
    )
    // Author-identity red line: an AI-extracted claim must carry a human review stamp before it can be published.
    if (claim.origin === 'extracted') {
      assert.ok(
        claim.reviewedAt,
        `${claim.slug} is extracted+published but has no reviewedAt`
      )
    }
  }
})

test('claim and question slugs are unique and never collide with entry slugs (TC3 cross-file)', () => {
  const claimSlugs = ATLAS_CLAIMS.map((claim) => claim.slug)
  assert.equal(new Set(claimSlugs).size, claimSlugs.length, 'claim slugs must be unique')

  const questionSlugs = ATLAS_QUESTIONS.map((question) => question.slug)
  assert.equal(
    new Set(questionSlugs).size,
    questionSlugs.length,
    'question slugs must be unique'
  )

  for (const slug of claimSlugs) {
    assert.equal(
      ENTRY_SLUGS.has(slug),
      false,
      `claim slug ${slug} collides with an ATLAS_ENTRIES slug`
    )
  }
})

test('every published claim resolves to real published targets (TC3 referential integrity)', () => {
  const questionBySlug = new Map(
    ATLAS_QUESTIONS.map((question) => [question.slug, question])
  )
  const publishedSlugs = new Set(getPublishedClaims().map((claim) => claim.slug))

  for (const claim of getPublishedClaims()) {
    const question = questionBySlug.get(claim.homeQuestionSlug)
    assert.ok(question, `${claim.slug} homeQuestionSlug ${claim.homeQuestionSlug} must resolve`)
    assert.equal(
      question?.planetSlug,
      claim.homePlanetSlug,
      `${claim.slug} home question planet must match homePlanetSlug`
    )

    for (const planetSlug of claim.planetSlugs) {
      assert.ok(getAtlasPlanet(planetSlug), `${claim.slug} maps missing planet ${planetSlug}`)
    }

    if (claim.entrySlug) {
      assert.ok(
        getAtlasEntry(claim.entrySlug),
        `${claim.slug} entrySlug ${claim.entrySlug} must resolve to a real entry`
      )
    }

    for (const link of claim.links) {
      assert.ok(
        publishedSlugs.has(link.toSlug),
        `${claim.slug} link target ${link.toSlug} must be a published claim`
      )
    }
  }
})

test('every question owns at least one published claim (no empty partitions)', () => {
  for (const question of ATLAS_QUESTIONS) {
    assert.ok(
      getClaimsForQuestion(question.slug).length > 0,
      `question ${question.slug} has no published claims`
    )
  }
})

test('getClaims merges entry-derived evidence and excludes inbox', () => {
  const seeded: AtlasClaim[] = [
    makeClaim({ slug: 'claim-published-x', entrySlug: 'rag-as-knowledge-compilation' }),
    makeClaim({ slug: 'claim-inbox-x', draftState: 'inbox', origin: 'extracted' }),
  ]
  const merged = getClaims(seeded)

  assert.equal(merged.length, 1, 'inbox claim must not appear in getClaims')
  assert.equal(merged[0].slug, 'claim-published-x')
  // entry-derived evidence is projected from the referenced entry
  const entry = getAtlasEntry('rag-as-knowledge-compilation')
  assert.deepEqual(
    merged[0].evidence.relatedProjectSlugs,
    entry?.relatedProjectSlugs ?? []
  )
  assert.ok(merged[0].entry, 'merged claim should carry its source entry')

  // author-only claim (no entrySlug) gets empty evidence, not a crash
  const authorOnly = getClaims([makeClaim({ slug: 'claim-author-only' })])
  assert.equal(authorOnly[0].entry, null)
  assert.deepEqual(authorOnly[0].evidence.relatedPostSlugs, [])
})

test('inbox claims are never exposed on any public surface (TC3 generalized)', () => {
  const seeded: AtlasClaim[] = [
    makeClaim({ slug: 'claim-pub', draftState: 'published' }),
    makeClaim({ slug: 'claim-inbox', draftState: 'inbox', origin: 'extracted' }),
  ]

  assert.equal(
    getClaims(seeded).some((claim) => claim.slug === 'claim-inbox'),
    false,
    'getClaims leaks inbox'
  )
  assert.equal(
    getClaimsForPlanet('rag', seeded).some((claim) => claim.slug === 'claim-inbox'),
    false,
    'getClaimsForPlanet leaks inbox'
  )
  assert.equal(getCoveredEntrySlugs(seeded).size, 0, 'inbox entrySlug must not count as covered')

  // search must not surface an inbox claim even if its text matches
  const inboxText = makeClaim({
    slug: 'claim-inbox-text',
    draftState: 'inbox',
    origin: 'extracted',
    conclusion: { en: 'zzzuniquetoken matters', zh: 'zzzuniquetoken 很重要' },
  })
  const published = makeClaim({
    slug: 'claim-pub-text',
    conclusion: { en: 'zzzuniquetoken is settled', zh: 'zzzuniquetoken 已定' },
  })
  const results = searchAtlas('zzzuniquetoken', 12, undefined, undefined, undefined, [
    inboxText,
    published,
  ])
  assert.ok(
    results.some((result) => result.claimSlug === 'claim-pub-text'),
    'published claim should be searchable'
  )
  assert.equal(
    results.some((result) => result.claimSlug === 'claim-inbox-text'),
    false,
    'inbox claim must never appear in search'
  )
})

test('DM2: introducing claims hides no currently-public entry (regression)', () => {
  const publicEntries = getPublicAtlasEntries()
  const publicSlugs = new Set(publicEntries.map((entry) => entry.slug))

  // The canonical at-risk entry: a public DRAFT that renders today because
  // visibility (not status) is the publish gate. It must still be public.
  const atRisk = getAtlasEntry('clothingrecycler-retrospective')
  assert.ok(atRisk, 'clothingrecycler-retrospective must exist')
  assert.equal(atRisk?.status, 'draft')
  assert.equal(atRisk?.visibility, 'public')
  assert.ok(
    publicSlugs.has('clothingrecycler-retrospective'),
    'a public draft must not be silently un-published by the claim migration'
  )

  // Entry visibility is independent of the claim layer: the public-entry count
  // equals the raw visibility/staleness filter, unaffected by claims.
  const expected = ATLAS_ENTRIES.filter(
    (entry) => entry.visibility === 'public' && entry.staleness !== 'archived'
  ).length
  assert.equal(publicEntries.length, expected)
})

test('planet judgment gating uses substantive thresholds without a legacy page', () => {
  // RAG is seeded with real published claims -> live claim map.
  assert.equal(planetHasClaims('rag'), true)
  assert.equal(getPlanetRenderMode('rag'), 'claim-map')

  // A planet with no questions and no claims remains available in Orbit only.
  assert.equal(planetHasClaims('ai-research'), false)
  assert.equal(getPlanetRenderMode('ai-research'), 'orbit-only')

  // One open-question-only claim is NOT enough to call a planet mapped.
  const oneOpen = [
    makeClaim({
      slug: 'claim-open-only',
      planetSlugs: ['ai-research'],
      homePlanetSlug: 'ai-research',
      epistemicStatus: 'open-question',
    }),
  ]
  assert.equal(planetHasClaims('ai-research', oneOpen), false)

  // One substantive (non-open) claim flips it on.
  const oneConfident = [
    makeClaim({
      slug: 'claim-confident',
      planetSlugs: ['ai-research'],
      homePlanetSlug: 'ai-research',
      epistemicStatus: 'confident',
    }),
  ]
  assert.equal(planetHasClaims('ai-research', oneConfident), true)

  // Three claims (even all open-question) also clears the count threshold.
  const threeOpen = ['a', 'b', 'c'].map((id) =>
    makeClaim({
      slug: `claim-open-${id}`,
      planetSlugs: ['ai-research'],
      homePlanetSlug: 'ai-research',
      epistemicStatus: 'open-question',
    })
  )
  assert.equal(planetHasClaims('ai-research', threeOpen), true)
})

test('cross-domain claims do not activate a foreign planet claim map', () => {
  assert.equal(getHomeClaimsForPlanet('personal-systems').length, 0)
  assert.equal(getPlanetRenderMode('personal-systems'), 'orbit-only')
  assert.equal(getPlanetRenderMode('rag'), 'claim-map')
})

test('home-planet claim selection keeps cross-domain membership as evidence only', () => {
  const claims = getHomeClaimsForPlanet('rag')

  assert.equal(claims.length, 3)
  assert.ok(claims.every((claim) => claim.homePlanetSlug === 'rag'))
  assert.ok(
    claims.some((claim) => claim.planetSlugs.includes('personal-systems')),
    'cross-domain membership remains available on the owned claim'
  )
})

test('getQuestionsForPlanet returns only that planet (DM5 derived relation)', () => {
  const ragQuestions = getQuestionsForPlanet('rag')
  assert.ok(ragQuestions.length >= 1)
  assert.ok(ragQuestions.every((question) => question.planetSlug === 'rag'))
  assert.equal(getQuestionsForPlanet('ai-research').length, 0)
})

test('filterClaimsByEpistemicStatus is pure and correct (TC5)', () => {
  const claims = getClaims()
  assert.deepEqual(filterClaimsByEpistemicStatus(claims, null), claims)

  const confident = filterClaimsByEpistemicStatus(claims, 'confident')
  assert.ok(confident.every((claim) => claim.epistemicStatus === 'confident'))
  assert.ok(confident.length >= 1, 'seed data should contain a confident claim')
})

test('resolveRelatedClaims drops dangling and inbox links (TC3 no dead links)', () => {
  const real = makeClaim({ slug: 'claim-target', draftState: 'published' })
  const inbox = makeClaim({ slug: 'claim-inbox-target', draftState: 'inbox', origin: 'extracted' })
  const pool: AtlasClaim[] = [real, inbox]

  const resolved = resolveRelatedClaims(
    {
      links: [
        { toSlug: 'claim-target', relation: 'supports' },
        { toSlug: 'does-not-exist', relation: 'refutes' },
        { toSlug: 'claim-inbox-target', relation: 'derives' },
      ],
    },
    pool
  )

  assert.equal(resolved.length, 1, 'only the real published target should resolve')
  assert.equal(resolved[0].claim.slug, 'claim-target')
  assert.equal(resolved[0].relation, 'supports')

  // Seed data: the derives link resolves to a real published claim.
  const seedResolved = resolveRelatedClaims({
    links: [{ toSlug: 'claim-rag-knowledge-compilation', relation: 'derives' }],
  })
  assert.equal(seedResolved.length, 1)
})

test('searchAtlas surfaces claims and dedupes covered entries (DM4)', () => {
  // 'index' matches both the claim conclusion and the covered entry's judgment.
  const withClaims = searchAtlas('index', 12, undefined, undefined, undefined, ATLAS_CLAIMS)
  assert.ok(
    withClaims.some(
      (result) =>
        result.type === 'claim' && result.claimSlug === 'claim-rag-knowledge-compilation'
    ),
    'claim should surface in search'
  )
  assert.equal(
    withClaims.some(
      (result) =>
        result.type === 'entry' && result.slug === 'rag-as-knowledge-compilation'
    ),
    false,
    'the entry covered by a claim must not appear as a separate entry result'
  )

  // Backward compatibility: with no claims injected (default []), the entry is
  // still searchable exactly as before.
  const withoutClaims = searchAtlas('index')
  assert.ok(
    withoutClaims.some(
      (result) =>
        result.type === 'entry' && result.slug === 'rag-as-knowledge-compilation'
    ),
    'entry search must be unchanged when no claims are injected'
  )
})

test('claim search results point to the independent Judgment Map', () => {
  const results = searchAtlas(
    'index',
    12,
    undefined,
    undefined,
    undefined,
    ATLAS_CLAIMS
  )
  const claim = results.find(
    (result) => result.claimSlug === 'claim-rag-knowledge-compilation'
  )

  assert.equal(
    claim?.href,
    '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation'
  )
})

test('searchClaims surfaces published judgments and stays pure (DM4 client)', () => {
  const claims = getClaims()

  // 'index' appears in claim-rag-knowledge-compilation's conclusion, so the
  // a client search consumer can surface the judgment, not just entries.
  const hits = searchClaims(claims, 'index')
  assert.ok(
    hits.some((hit) => hit.claim.slug === 'claim-rag-knowledge-compilation'),
    'a claim whose conclusion contains the query must surface'
  )

  // Each hit carries its home planet and a positive score so a global search
  // consumer can build a judgment link and rank it alongside entry hits.
  for (const hit of hits) {
    assert.equal(hit.planetSlug, hit.claim.homePlanetSlug)
    assert.ok(hit.score > 0, 'a surfaced hit must have a positive score')
  }

  // Empty query and a no-match token both return nothing — no false hits.
  assert.deepEqual(searchClaims(claims, ''), [])
  assert.deepEqual(searchClaims(claims, 'zzznomatchtoken'), [])
})

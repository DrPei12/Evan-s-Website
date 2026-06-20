import assert from 'node:assert/strict'
import test from 'node:test'

import {
  ATLAS_ENTRIES,
  ATLAS_PLANETS,
  ATLAS_PRIORITY_LABELS,
  getAtlasContinent,
  getAtlasEntry,
  getAtlasIndexGroups,
  getAtlasPlanet,
  getEntriesDueForReview,
  getEntriesForContinent,
  getEntriesForPlanet,
  getPublicAtlasEntries,
  getRecentAtlasUpdates,
  getStaleEntries,
  searchAtlas,
} from '../src/lib/knowledgeAtlas.ts'
import {
  buildAtlasHref,
  parseAtlasRouteState,
  serializeAtlasRouteState,
} from '../src/lib/knowledgeAtlasRouting.ts'
import {
  parseAtlasClientState,
  buildAtlasHref as buildAtlasClientHref,
  text,
} from '../src/components/knowledge-atlas/atlasClientUtils.ts'
import {
  RAG_WORLD_SCENE,
  resolveStopNodes,
} from '../src/lib/knowledgeAtlasWorlds.ts'
import {
  clamp,
  computeAtlasOrbitLayout,
  computeAtlasVisualEncoding,
  computeAtlasVisualMetrics,
  computeCrossDomainConnections,
} from '../src/lib/knowledgeAtlasVisuals.ts'
import type { AtlasEntry } from '../src/lib/knowledgeAtlasTypes.ts'

const REQUIRED_PLANETS = [
  'ai-research',
  'ai-agents',
  'rag',
  'developer-tools',
  'product-judgment',
  'personal-systems',
]

const VALID_STATUSES = new Set([
  'observing',
  'working-hypothesis',
  'in-practice',
  'verified',
  'revised',
  'draft',
  'needs-review',
])

const MOJIBAKE_PATTERNS = [
  '鐭',
  '瘑',
  '鏄',
  '浘',
  '鍓',
  '寮',
  '涓',
  '�',
  '�',
  'Ã',
  'â',
]

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value]
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectStrings)
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings)
  }

  return []
}

test('atlas IA has exactly six required planets with valid defaults', () => {
  assert.equal(ATLAS_PLANETS.length, 6)
  assert.deepEqual(
    ATLAS_PLANETS.map((planet) => planet.slug).sort(),
    REQUIRED_PLANETS.sort()
  )

  for (const planet of ATLAS_PLANETS) {
    assert.ok(planet.title.en.trim(), `${planet.slug} needs English title`)
    assert.ok(planet.title.zh.trim(), `${planet.slug} needs Chinese title`)
    assert.ok(
      getAtlasContinent(planet.slug, planet.defaultContinentSlug),
      `${planet.slug} default continent must exist`
    )

    const continentSlugs = planet.continents.map((continent) => continent.slug)
    assert.equal(
      new Set(continentSlugs).size,
      continentSlugs.length,
      `${planet.slug} continent slugs must be unique`
    )
  }
})

test('atlas entries are public-safe, bilingual, unique, and mapped to valid IA', () => {
  const entrySlugs = ATLAS_ENTRIES.map((entry) => entry.slug)
  assert.equal(new Set(entrySlugs).size, entrySlugs.length)

  for (const entry of getPublicAtlasEntries()) {
    assert.ok(entry.title.en.trim(), `${entry.slug} needs English title`)
    assert.ok(entry.title.zh.trim(), `${entry.slug} needs Chinese title`)
    assert.ok(entry.summary.en.trim(), `${entry.slug} needs English summary`)
    assert.ok(entry.summary.zh.trim(), `${entry.slug} needs Chinese summary`)
    assert.ok(VALID_STATUSES.has(entry.status), `${entry.slug} has invalid status`)
    assert.ok(entry.lastUpdated, `${entry.slug} needs lastUpdated`)
    assert.ok(entry.planetSlugs.length > 0, `${entry.slug} needs planet mapping`)
    assert.ok(
      entry.continentSlugs.length > 0,
      `${entry.slug} needs continent mapping`
    )

    for (const planetSlug of entry.planetSlugs) {
      assert.ok(getAtlasPlanet(planetSlug), `${entry.slug} maps missing planet`)
    }

    assert.ok(
      entry.continentSlugs.some((continentSlug) =>
        entry.planetSlugs.some((planetSlug) =>
          Boolean(getAtlasContinent(planetSlug, continentSlug))
        )
      ),
      `${entry.slug} must map to at least one valid continent`
    )

    if (entry.priority) {
      assert.ok(
        Object.keys(ATLAS_PRIORITY_LABELS).includes(entry.priority),
        `${entry.slug} has invalid priority`
      )
      assert.ok(
        ['major', 'industry-reference', 'discussion-worthy'].includes(
          entry.priority
        ),
        `${entry.slug} uses non-PRD priority`
      )
    }

    assert.ok(
      entry.sourceLinks.length > 0 ||
        entry.relatedPostSlugs.length > 0 ||
        entry.relatedProjectSlugs.length > 0,
      `${entry.slug} needs evidence links`
    )
  }
})

test('atlas-visible data has no obvious mojibake', () => {
  const strings = [
    ...collectStrings(ATLAS_PLANETS),
    ...collectStrings(ATLAS_ENTRIES),
  ]

  for (const value of strings) {
    for (const token of MOJIBAKE_PATTERNS) {
      assert.equal(
        value.includes(token),
        false,
        `atlas string contains mojibake token ${token}: ${value}`
      )
    }
  }
})

test('entry helper functions return expected planet and continent slices', () => {
  assert.ok(getAtlasEntry('rag-as-knowledge-compilation'))
  assert.ok(getEntriesForPlanet('rag').length > 0)
  assert.ok(getEntriesForContinent('rag', 'knowledge-compilation').length > 0)
  assert.ok(getStaleEntries().length > 0)
  assert.ok(
    getEntriesDueForReview(new Date('2026-07-10T00:00:00.000Z')).some(
      (entry) => entry.slug === 'open-question-ai-consciousness-product'
    )
  )
})

test('routing parser and serializer handle valid and invalid atlas states', () => {
  assert.deepEqual(parseAtlasRouteState(''), { mode: 'orbit' })

  assert.deepEqual(parseAtlasRouteState('?planet=rag'), {
    mode: 'planet',
    planetSlug: 'rag',
    continentSlug: 'knowledge-compilation',
    entrySlug: undefined,
    invalidReason: undefined,
  })

  assert.deepEqual(
    parseAtlasRouteState(
      '?planet=rag&continent=knowledge-compilation&entry=rag-as-knowledge-compilation'
    ),
    {
      mode: 'planet',
      planetSlug: 'rag',
      continentSlug: 'knowledge-compilation',
      entrySlug: 'rag-as-knowledge-compilation',
      invalidReason: undefined,
    }
  )

  assert.equal(parseAtlasRouteState('?planet=missing').mode, 'orbit')

  const invalidContinent = parseAtlasRouteState(
    '?planet=rag&continent=missing-continent'
  )
  assert.equal(invalidContinent.mode, 'planet')
  assert.equal(
    invalidContinent.mode === 'planet' ? invalidContinent.continentSlug : '',
    'knowledge-compilation'
  )
  assert.ok(invalidContinent.invalidReason)

  const invalidEntry = parseAtlasRouteState(
    '?planet=rag&continent=knowledge-compilation&entry=missing-entry'
  )
  assert.equal(invalidEntry.mode, 'planet')
  assert.equal(invalidEntry.mode === 'planet' ? invalidEntry.entrySlug : '', undefined)
  assert.ok(invalidEntry.invalidReason)

  const serialized = serializeAtlasRouteState({
    mode: 'planet',
    planetSlug: 'rag',
    continentSlug: 'knowledge-compilation',
    entrySlug: 'rag-as-knowledge-compilation',
  })
  assert.equal(
    serialized,
    '?planet=rag&continent=knowledge-compilation&entry=rag-as-knowledge-compilation'
  )
  assert.equal(buildAtlasHref(parseAtlasRouteState(serialized)), `/knowledge${serialized}`)
})

test('client world routing resolves stop, continent fallback, and entry regressions', () => {
  const planets = ATLAS_PLANETS
  const entries = getPublicAtlasEntries()
  const parse = (query: string) =>
    parseAtlasClientState(new URLSearchParams(query), planets, entries)

  // A valid stop= resolves to the right stopSlug.
  const validStop = parse('planet=rag&stop=index-wall')
  assert.equal(validStop.mode, 'planet')
  assert.equal(
    validStop.mode === 'planet' ? validStop.stopSlug : '',
    'index-wall'
  )
  assert.equal(validStop.invalidReason, undefined)

  // An old continent= link with no stop= maps internally to the stop that
  // surfaces that continent (trust-hallucination-control -> archive-room).
  const legacyContinent = parse('planet=rag&continent=trust-hallucination-control')
  assert.equal(legacyContinent.mode, 'planet')
  assert.equal(
    legacyContinent.mode === 'planet' ? legacyContinent.stopSlug : '',
    'archive-room'
  )
  assert.equal(
    legacyContinent.mode === 'planet' ? legacyContinent.continentSlug : '',
    'trust-hallucination-control'
  )

  // An invalid stop= falls back to the first stop and records an invalidReason.
  const invalidStop = parse('planet=rag&stop=not-a-real-stop')
  assert.equal(invalidStop.mode, 'planet')
  assert.equal(
    invalidStop.mode === 'planet' ? invalidStop.stopSlug : '',
    RAG_WORLD_SCENE.stops[0].slug
  )
  assert.ok(invalidStop.invalidReason)

  // entry= still resolves to a real entry (regression).
  const withEntry = parse(
    'planet=rag&stop=index-wall&entry=rag-as-knowledge-compilation'
  )
  assert.equal(
    withEntry.mode === 'planet' ? withEntry.entrySlug : '',
    'rag-as-knowledge-compilation'
  )

  // buildAtlasHref emits ?planet&stop and never a continent= param.
  const href = buildAtlasClientHref({
    planetSlug: 'rag',
    stop: 'index-wall',
    entrySlug: 'rag-as-knowledge-compilation',
  })
  assert.equal(
    href,
    '/knowledge?planet=rag&stop=index-wall&entry=rag-as-knowledge-compilation'
  )
  assert.equal(href.includes('continent='), false)
})

test('new-world rendered output never emits old continent nav-label strings', () => {
  const ragPlanet = ATLAS_PLANETS.find((planet) => planet.slug === 'rag')
  assert.ok(ragPlanet)

  // The new world navigates by STOP, not by continent. Collect the structural
  // navigation/heading label slots the world emits (stop titles, plus the
  // entry titles it shows as node-card headings) and assert that none of them
  // are an old continent nav label. Descriptive prose (stop intros, entry
  // summaries) is intentionally excluded: that prose may legitimately mention a
  // topic like "知识编译层" without being a navigation chip.
  const publicEntries = getPublicAtlasEntries()
  const navLabelSlots: string[] = []
  for (const stop of RAG_WORLD_SCENE.stops) {
    navLabelSlots.push(text(stop.title, 'en'), text(stop.title, 'zh'))
    for (const { entry } of resolveStopNodes(stop, publicEntries)) {
      navLabelSlots.push(text(entry.title, 'en'), text(entry.title, 'zh'))
    }
  }

  // The continent nav labels (the old planet-surface navigation strings).
  const continentNavLabels = new Set(
    ragPlanet.continents.flatMap((continent) => [
      continent.title.en,
      continent.title.zh,
    ])
  )

  for (const label of navLabelSlots) {
    assert.equal(
      continentNavLabels.has(label),
      false,
      `new-world nav label "${label}" must not reuse an old continent nav label`
    )
  }
})

test('visual metrics map semantic data to deterministic encodings', () => {
  const planet = getAtlasPlanet('rag')
  assert.ok(planet)

  const metrics = computeAtlasVisualMetrics(planet)
  const encoding = computeAtlasVisualEncoding(metrics, {
    maxRecentActivityScore: metrics.recentActivityScore,
  })

  assert.ok(metrics.contentScore > 0)
  assert.ok(encoding.planetRadius >= 36)
  assert.ok(encoding.satelliteCount >= 1)
  assert.ok(encoding.ringCount >= 1)
  assert.ok(encoding.glowIntensity >= 0.15)
  assert.ok(encoding.darkPatchCount >= 0)

  const repeated = computeAtlasVisualEncoding(metrics, {
    maxRecentActivityScore: metrics.recentActivityScore,
  })
  assert.deepEqual(encoding, repeated)
})

test('visual encoding formulas clamp and cap semantic outputs', () => {
  const low = computeAtlasVisualEncoding({
    planetSlug: 'rag',
    postCount: 1,
    projectCount: 0,
    sourceLinkCount: 0,
    stableThesisCount: 0,
    openQuestionCount: 0,
    workingHypothesisCount: 0,
    recentActivityScore: 1,
    crossDomainConnectionCount: 0,
    contentScore: 1,
  })
  const high = computeAtlasVisualEncoding({
    planetSlug: 'rag',
    postCount: 200,
    projectCount: 9,
    sourceLinkCount: 9,
    stableThesisCount: 8,
    openQuestionCount: 3,
    workingHypothesisCount: 4,
    recentActivityScore: 50,
    crossDomainConnectionCount: 5,
    contentScore: 400,
    placeholderMetrics: true,
  })

  assert.ok(high.planetRadius > low.planetRadius)
  assert.equal(high.planetRadius, 56)
  assert.equal(high.satelliteCount, 4)
  assert.equal(high.ringCount, 3)
  assert.equal(high.darkPatchCount, 5)
  assert.equal(high.placeholderMetrics, true)
  assert.equal(clamp(1, 3, 99), 3)
})

test('cross-domain connections and orbit layouts are deterministic and non-identical', () => {
  const connections = computeCrossDomainConnections()
  assert.ok(
    connections.some((connection) =>
      connection.entrySlugs.includes('rag-as-knowledge-compilation')
    )
  )

  const layouts = ATLAS_PLANETS.map((planet, index) => {
    const metrics = computeAtlasVisualMetrics(planet)
    const encoding = computeAtlasVisualEncoding(metrics, {
      maxRecentActivityScore: metrics.recentActivityScore,
    })

    return computeAtlasOrbitLayout(planet, encoding, index)
  })

  assert.equal(new Set(layouts.map((layout) => layout.orbitRadius)).size, 6)
  assert.ok(layouts.every((layout) => layout.rotationSpeed > 0))
  assert.ok(layouts.every((layout) => layout.orbitSpeed > 0))

  const repeated = ATLAS_PLANETS.map((planet, index) => {
    const metrics = computeAtlasVisualMetrics(planet)
    const encoding = computeAtlasVisualEncoding(metrics, {
      maxRecentActivityScore: metrics.recentActivityScore,
    })

    return computeAtlasOrbitLayout(planet, encoding, index)
  })
  assert.deepEqual(layouts, repeated)
})

test('mock metric data proves each hard visual mapping', () => {
  const baseEntry: AtlasEntry = {
    slug: 'base',
    type: 'thesis',
    title: { en: 'Base', zh: '基础' },
    summary: { en: 'Base summary', zh: '基础摘要' },
    status: 'verified',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['rag'],
    continentSlugs: ['knowledge-compilation'],
    relatedPostSlugs: ['post-a'],
    relatedProjectSlugs: ['project-a'],
    sourceLinks: [],
    createdAt: '2026-06-01',
    lastUpdated: '2026-06-01',
  }
  const openQuestion: AtlasEntry = {
    ...baseEntry,
    slug: 'question',
    type: 'open-question',
    status: 'working-hypothesis',
    relatedPostSlugs: ['post-b'],
    relatedProjectSlugs: [],
  }
  const crossDomain: AtlasEntry = {
    ...baseEntry,
    slug: 'cross',
    planetSlugs: ['rag', 'ai-agents'],
    relatedPostSlugs: ['post-c'],
  }
  const planet = getAtlasPlanet('rag')
  assert.ok(planet)

  const metrics = computeAtlasVisualMetrics(planet, [
    baseEntry,
    openQuestion,
    crossDomain,
  ])
  const encoding = computeAtlasVisualEncoding(metrics, {
    maxRecentActivityScore: metrics.recentActivityScore,
  })

  assert.equal(metrics.postCount, 3)
  assert.equal(metrics.projectCount, 1)
  assert.equal(metrics.sourceLinkCount, 0)
  assert.equal(metrics.stableThesisCount, 2)
  assert.equal(metrics.openQuestionCount, 1)
  assert.equal(metrics.workingHypothesisCount, 1)
  assert.equal(metrics.crossDomainConnectionCount, 1)
  assert.equal(encoding.satelliteCount, 4)
  assert.equal(encoding.ringCount, 2)
  assert.equal(encoding.darkPatchCount, 2)
})

test('atlas search, recent updates, and index mode expose non-3D paths', () => {
  assert.ok(searchAtlas('RAG').some((result) => result.type === 'planet'))
  assert.ok(
    searchAtlas('knowledge compilation').some(
      (result) => result.slug === 'knowledge-compilation'
    )
  )
  assert.ok(
    searchAtlas('SecondBrain').some(
      (result) => result.slug === 'rag-as-knowledge-compilation'
    )
  )

  const updates = getRecentAtlasUpdates(6)
  assert.ok(updates.length > 0)
  assert.deepEqual(
    updates.map((update) => update.date),
    [...updates.map((update) => update.date)].sort(
      (left, right) => new Date(right).getTime() - new Date(left).getTime()
    )
  )

  const indexGroups = getAtlasIndexGroups()
  assert.equal(indexGroups.length, 6)
  assert.equal(
    indexGroups.flatMap((planet) => planet.continentGroups).length,
    ATLAS_PLANETS.reduce((sum, planet) => sum + planet.continents.length, 0)
  )
  assert.ok(
    indexGroups
      .flatMap((planet) => planet.continentGroups)
      .flatMap((continent) => continent.entries).length >= getPublicAtlasEntries().length
  )
})

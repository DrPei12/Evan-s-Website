import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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
  clamp,
  computeAtlasOrbitLayout,
  computeAtlasVisualEncoding,
  computeAtlasVisualMetrics,
  computeCrossDomainConnections,
} from '../src/lib/knowledgeAtlasVisuals.ts'
import {
  computeAtlasSatelliteBodySize,
  computeAtlasSatelliteClearance,
  computeAtlasSatelliteNominalRadius,
} from '../src/components/knowledge-atlas/atlasOrbitModel.ts'
import type { AtlasEntry } from '../src/lib/knowledgeAtlasTypes.ts'
import { KNOWLEDGE_WORLD_PATHS } from '../src/lib/knowledgeWorldRoutes.ts'
import { getClaims } from '../src/lib/atlasClaims.ts'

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
  assert.deepEqual(
    [...layouts]
      .sort((left, right) => left.orbitRadius - right.orbitRadius)
      .map((layout) => layout.planetSlug),
    [
      'personal-systems',
      'product-judgment',
      'rag',
      'ai-agents',
      'developer-tools',
      'ai-research',
    ]
  )
  assert.ok(
    [...layouts]
      .sort((left, right) => left.orbitRadius - right.orbitRadius)
      .every((layout, index, ordered) => index === 0 || layout.orbitSpeed < ordered[index - 1].orbitSpeed)
  )

  const repeated = ATLAS_PLANETS.map((planet, index) => {
    const metrics = computeAtlasVisualMetrics(planet)
    const encoding = computeAtlasVisualEncoding(metrics, {
      maxRecentActivityScore: metrics.recentActivityScore,
    })

    return computeAtlasOrbitLayout(planet, encoding, index)
  })
  assert.deepEqual(layouts, repeated)
})

test('satellite clearance keeps craft outside planets and planetary rings', () => {
  const compactBodySize = computeAtlasSatelliteBodySize(1.2)
  const compactNominalRadius = computeAtlasSatelliteNominalRadius({
    encodedOrbitRadius: 48,
    satelliteIndex: 1,
  })
  const planetClearance = computeAtlasSatelliteClearance({
    planetRadius: 1.2,
    craftClearance: compactBodySize * 1.62,
    nominalRadius: 1.1,
    satelliteIndex: 0,
  })
  const ringClearance = computeAtlasSatelliteClearance({
    planetRadius: 1.2,
    ringOuterRadius: 2.54,
    craftClearance: compactBodySize * 1.62,
    nominalRadius: 1.1,
    satelliteIndex: 1,
  })

  assert.equal(compactBodySize, 0.144)
  assert.ok(compactNominalRadius < 1.06)
  assert.ok(planetClearance.minimumGap > 0)
  assert.ok(planetClearance.minimumGap < 0.08)
  assert.ok(ringClearance.minimumGap > 0)
  assert.ok(ringClearance.minimumGap < 0.15)
  assert.ok(ringClearance.orbitRadius > ringClearance.surfaceExtent)
  assert.ok(ringClearance.orbitRadius > planetClearance.orbitRadius)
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

test('Atlas root is an orbit-only hub with six unique world routes', () => {
  const source = readFileSync(new URL('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx', import.meta.url), 'utf8')
  assert.match(source, /getKnowledgeWorldPath/)
  assert.doesNotMatch(source, new RegExp(['Planet', 'Surface'].join('')))
  assert.doesNotMatch(source, /parseAtlasRouteState|parseAtlasClientState/)
  const paths = Object.values(KNOWLEDGE_WORLD_PATHS)
  assert.equal(new Set(paths).size, 6)
})

test('global discovery links enter stable worlds and the Judgment Map', () => {
  const ragEntry = searchAtlas('local-first').find((result) => result.type === 'entry' && result.slug === 'local-first-wiki-second-brain')
  assert.ok(ragEntry)
  assert.match(ragEntry.href, /^\/knowledge\/rag\?stop=/)
  assert.match(ragEntry.href, /[?&]node=local-first-wiki-second-brain/)

  const productEntry = searchAtlas('wrapper to workflow').find((result) => result.type === 'entry' && result.slug === 'thin-wrapper-to-workflow-products')
  assert.ok(productEntry)
  assert.match(productEntry.href, /^\/knowledge\/product-judgment\?gallery=/)

  const claim = searchAtlas('index and log discipline', 12, getPublicAtlasEntries(), [], [], getClaims()).find((result) => result.type === 'claim')
  assert.ok(claim)
  assert.match(claim.href, /^\/knowledge\/judgments\?planet=/)

  const worldPrefixes = Object.values(KNOWLEDGE_WORLD_PATHS)
  const entryUpdates = getRecentAtlasUpdates(100).filter((update) => update.type === 'entry' || update.type === 'revision')
  assert.ok(entryUpdates.length > 0)
  assert.ok(entryUpdates.every((update) => worldPrefixes.some((prefix) => update.href.startsWith(prefix))))
  assert.ok(entryUpdates.every((update) => !update.href.startsWith('/knowledge?planet=')))
})

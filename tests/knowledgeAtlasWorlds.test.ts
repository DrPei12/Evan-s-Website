import assert from 'node:assert/strict'
import test from 'node:test'

import {
  ATLAS_PLANETS,
  getAtlasEntry,
  getPublicAtlasEntries,
} from '../src/lib/knowledgeAtlas.ts'
import {
  RAG_WORLD_SCENE,
  getAtlasWorldScene,
  resolveStopNodes,
} from '../src/lib/knowledgeAtlasWorlds.ts'

const RAG_PLANET = ATLAS_PLANETS.find((planet) => planet.slug === 'rag')

test('rag world scene exposes six bilingual stops', () => {
  assert.ok(RAG_PLANET, 'rag planet must exist')

  const scene = getAtlasWorldScene('rag')
  assert.ok(scene, 'rag world scene must resolve')
  assert.equal(scene, RAG_WORLD_SCENE)
  assert.equal(scene.stops.length, 6)

  const stopSlugs = scene.stops.map((stop) => stop.slug)
  assert.equal(
    new Set(stopSlugs).size,
    stopSlugs.length,
    'stop slugs must be unique'
  )

  for (const stop of scene.stops) {
    assert.ok(stop.slug.trim(), 'stop needs a slug')
    assert.ok(stop.title.en.trim(), `${stop.slug} needs English title`)
    assert.ok(stop.title.zh.trim(), `${stop.slug} needs Chinese title`)
    assert.ok(stop.intro.en.trim(), `${stop.slug} needs English intro`)
    assert.ok(stop.intro.zh.trim(), `${stop.slug} needs Chinese intro`)
  }
})

test('rag stops cover all seven rag continents with no duplicate mapping', () => {
  assert.ok(RAG_PLANET, 'rag planet must exist')

  const scene = RAG_WORLD_SCENE
  const continentSlugs = RAG_PLANET.continents.map((continent) => continent.slug)
  assert.equal(continentSlugs.length, 7, 'rag must have seven continents')

  // entry-hall is the synthetic intro stop and maps from no continents.
  const entryHall = scene.stops.find((stop) => stop.slug === 'entry-hall')
  assert.ok(entryHall, 'entry-hall stop must exist')
  assert.deepEqual(
    entryHall.sourceContinentSlugs,
    [],
    'entry-hall maps from no continents'
  )

  const mappedContinents = scene.stops.flatMap(
    (stop) => stop.sourceContinentSlugs
  )

  // No continent is mapped by more than one stop.
  assert.equal(
    new Set(mappedContinents).size,
    mappedContinents.length,
    'each continent maps to at most one stop'
  )

  // Every rag continent is covered exactly once (entry-hall excluded).
  assert.deepEqual(
    [...mappedContinents].sort(),
    [...continentSlugs].sort(),
    'all seven rag continents are covered with no extras'
  )

  // Every source continent is a real rag continent.
  const validContinents = new Set(continentSlugs)
  for (const continentSlug of mappedContinents) {
    assert.ok(
      validContinents.has(continentSlug),
      `mapped continent "${continentSlug}" must be a real rag continent`
    )
  }
})

test('rag stop nav-labels never reuse an old continent nav-label string', () => {
  assert.ok(RAG_PLANET, 'rag planet must exist')

  // The world's structural navigation must read as route stops, not as the old
  // continent taxonomy. Assert exact-equality on the visible label slots (stop
  // titles in both locales) against every rag continent title — a stop title
  // must never be identical to a continent title in either locale.
  const continentLabels = new Set<string>()
  for (const continent of RAG_PLANET.continents) {
    continentLabels.add(continent.title.en)
    continentLabels.add(continent.title.zh)
  }

  for (const stop of RAG_WORLD_SCENE.stops) {
    assert.ok(
      !continentLabels.has(stop.title.en),
      `stop "${stop.slug}" English title must not equal any continent title`
    )
    assert.ok(
      !continentLabels.has(stop.title.zh),
      `stop "${stop.slug}" Chinese title must not equal any continent title`
    )
  }
})

test('every world node entrySlug resolves to a real public AtlasEntry', () => {
  for (const stop of RAG_WORLD_SCENE.stops) {
    for (const node of stop.nodes) {
      const entry = getAtlasEntry(node.entrySlug)
      assert.ok(
        entry,
        `${stop.slug} node "${node.entrySlug}" must resolve to a real entry`
      )
      assert.equal(
        entry.visibility,
        'public',
        `${stop.slug} node "${node.entrySlug}" must be a public entry`
      )
      assert.ok(
        entry.planetSlugs.includes('rag'),
        `${stop.slug} node "${node.entrySlug}" must belong to the rag planet`
      )
    }
  }
})

test('index-wall surfaces its public nodes and other slice-1 stops are empty', () => {
  const publicEntries = getPublicAtlasEntries()

  const indexWall = RAG_WORLD_SCENE.stops.find(
    (stop) => stop.slug === 'index-wall'
  )
  assert.ok(indexWall, 'index-wall stop must exist')
  const indexWallNodes = resolveStopNodes(indexWall, publicEntries)
  assert.ok(
    indexWallNodes.length >= 1,
    'index-wall must surface at least one public node'
  )
  for (const { entry } of indexWallNodes) {
    assert.equal(entry.visibility, 'public')
  }

  // entry-hall is a synthetic intro with no node anchors at all.
  const entryHall = RAG_WORLD_SCENE.stops.find(
    (stop) => stop.slug === 'entry-hall'
  )
  assert.ok(entryHall)
  assert.deepEqual(resolveStopNodes(entryHall, publicEntries), [])

  // Stops 3-6 in slice 1 carry no node anchors yet, so they resolve to [].
  for (const slug of [
    'archive-room',
    'compile-bench',
    'evidence-shelves',
    'memory-dome',
  ]) {
    const stop = RAG_WORLD_SCENE.stops.find((candidate) => candidate.slug === slug)
    assert.ok(stop, `${slug} stop must exist`)
    assert.deepEqual(
      resolveStopNodes(stop, publicEntries),
      [],
      `${slug} resolves to an empty node list in slice 1`
    )
  }
})

test('a stop with only non-public source entries yields an empty node list', () => {
  // Synthesize a stop whose nodes point at a placeholder/internal entry. Such
  // entries are filtered out, so the stop renders its construct but no nodes.
  const hiddenStop = {
    slug: 'synthetic-empty',
    title: { en: 'Synthetic Empty', zh: '合成空站' },
    intro: { en: 'Only non-public entries here.', zh: '只有非公开条目。' },
    sourceContinentSlugs: ['knowledge-compilation'],
    anchor: { x: 0, y: 0, z: 0 },
    nodes: [
      {
        entrySlug: 'definitely-not-a-real-entry',
        construct: 'index-cell' as const,
        anchor: { x: 0, y: 0, z: 0 },
      },
    ],
  }

  assert.deepEqual(
    resolveStopNodes(hiddenStop, getPublicAtlasEntries()),
    [],
    'nodes pointing at missing/non-public entries are skipped'
  )

  // A node whose entry exists but is filtered out of the public set is also
  // skipped, proving the empty-stop path is driven by visibility, not just
  // by missing slugs.
  const hiddenEntry = {
    ...getPublicAtlasEntries()[0],
    slug: 'forced-internal-entry',
    visibility: 'internal' as const,
  }
  const stopWithInternalEntry = {
    ...hiddenStop,
    nodes: [
      {
        entrySlug: 'forced-internal-entry',
        construct: 'index-cell' as const,
        anchor: { x: 0, y: 0, z: 0 },
      },
    ],
  }
  assert.deepEqual(
    resolveStopNodes(stopWithInternalEntry, [hiddenEntry]),
    [],
    'a non-public entry yields an empty node list'
  )
})

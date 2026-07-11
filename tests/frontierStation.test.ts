import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  parseFrontierStationState,
  serializeFrontierStationState,
} from '../src/components/knowledge-worlds/frontier-station/frontierStationRouting.ts'
import {
  disposeFrontierStationResources,
  filterFrontierSignals,
  selectFrontierStationPresentation,
} from '../src/components/knowledge-worlds/frontier-station/frontierStationRuntime.ts'
import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  FRONTIER_DECKS,
  FRONTIER_SIGNAL_NODES,
} from '../src/lib/knowledge-worlds/frontierStationData.ts'
import { getFrontierStationProjection } from '../src/lib/knowledge-worlds/frontierStationProjection.ts'

test('frontier station defines six unique decks', () => {
  assert.equal(FRONTIER_DECKS.length, 6)
  assert.equal(new Set(FRONTIER_DECKS.map((deck) => deck.slug)).size, 6)
})

test('frontier station places every public AI Research entry', () => {
  const publicSlugs = new Set(
    getEntriesForPlanet('ai-research').map((entry) => entry.slug)
  )
  const placedSlugs = new Set(
    FRONTIER_SIGNAL_NODES.map((node) => node.entrySlug)
  )

  assert.deepEqual([...publicSlugs].sort(), [...placedSlugs].sort())
})

test('frontier projection resolves canonical entries and unique node ids', () => {
  const projection = getFrontierStationProjection()

  assert.equal(projection.decks.length, 6)
  assert.equal(
    new Set(projection.nodes.map((node) => node.id)).size,
    projection.nodes.length
  )
  assert.ok(
    projection.nodes.every((node) => node.entry.slug === node.entrySlug)
  )
})

test('every legacy AI Research continent maps to a station deck', () => {
  const legacy =
    getAtlasPlanet('ai-research')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    FRONTIER_DECKS.flatMap((deck) => deck.legacyContinentSlugs)
  )

  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

test('frontier routing restores valid deck and signal', () => {
  assert.deepEqual(
    parseFrontierStationState(
      '?deck=model-telescope&signal=thin-wrapper-to-workflow-products'
    ),
    {
      deckSlug: 'model-telescope',
      signalSlug: 'thin-wrapper-to-workflow-products',
      invalidReason: undefined,
    }
  )
})

test('frontier routing falls back inside the station', () => {
  const state = parseFrontierStationState('?deck=missing&signal=missing')
  assert.equal(state.deckSlug, 'docking-ring')
  assert.equal(state.signalSlug, undefined)
  assert.ok(state.invalidReason)
})

test('frontier routing serializes its own URL vocabulary', () => {
  assert.equal(
    serializeFrontierStationState({ deckSlug: 'compute-deck' }),
    '/knowledge/ai-research?deck=compute-deck'
  )
})

test('frontier radar combines deck, query, status, and recency filters', () => {
  const matches = filterFrontierSignals(
    getFrontierStationProjection().nodes,
    {
      deckSlug: 'model-telescope',
      query: 'workflow',
      status: 'working-hypothesis',
      updatedAfter: '2026-01-01',
    }
  )
  assert.deepEqual(
    matches.map((node) => node.entrySlug),
    ['thin-wrapper-to-workflow-products']
  )
})

test('frontier station selects radar and recovery paths independently', () => {
  assert.equal(
    selectFrontierStationPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'scene'
  )
  assert.equal(
    selectFrontierStationPresentation({
      compact: true,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'radar'
  )
  assert.equal(
    selectFrontierStationPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: true,
    }),
    'recovery-radar'
  )
})

test('frontier station cleanup disposes every owned resource once', () => {
  const calls: string[] = []
  disposeFrontierStationResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

test('frontier semantic radar and signal detail keep content outside WebGL', () => {
  const fallbackSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/frontier-station/FrontierStationFallback.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const detailSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/frontier-station/FrontierSignalDetail.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(fallbackSource, /Frontier Signal Radar/)
  assert.match(fallbackSource, /FRONTIER_DECKS\.map/)
  assert.match(fallbackSource, /filterFrontierSignals/)
  assert.match(fallbackSource, /role="status"/)
  assert.match(fallbackSource, /type="date"/)
  assert.match(detailSource, /<article/)
  assert.match(detailSource, /entry\.judgment/)
  assert.match(detailSource, /entry\.sourceLinks/)
  assert.match(detailSource, /entry\.relatedPostSlugs/)
  assert.match(detailSource, /entry\.relatedProjectSlugs/)
  assert.match(detailSource, /serializeFrontierStationState/)
})

test('frontier scene owns a bounded and disposable WebGL lifecycle', () => {
  const sceneSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/frontier-station/FrontierStationScene.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(sceneSource, /getContext\('webgl2'/)
  assert.match(sceneSource, /Math\.min\(window\.devicePixelRatio, 1\.6\)/)
  assert.match(sceneSource, /IntersectionObserver/)
  assert.match(sceneSource, /visibilitychange/)
  assert.match(sceneSource, /disposeFrontierStationResources/)
  assert.match(sceneSource, /aria-hidden="true"/)
})

test('AI Research route owns station state and client-safe projection data', () => {
  const worldSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/frontier-station/FrontierStationWorld.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const pageSource = readFileSync(
    new URL('../src/app/knowledge/ai-research/page.tsx', import.meta.url),
    'utf8'
  )
  const dataSource = readFileSync(
    new URL(
      '../src/lib/knowledge-worlds/frontierStationData.ts',
      import.meta.url
    ),
    'utf8'
  )
  const navbarSource = readFileSync(
    new URL('../src/components/Navbar.tsx', import.meta.url),
    'utf8'
  )

  assert.match(worldSource, /data-atlas-world="ai-research"/)
  assert.match(worldSource, /parseFrontierStationState/)
  assert.match(worldSource, /selectFrontierStationPresentation/)
  assert.match(worldSource, /presentation === 'scene'/)
  assert.match(worldSource, /<FrontierStationFallback/)
  assert.match(worldSource, /<FrontierSignalDetail/)
  assert.match(pageSource, /getFrontierStationProjection/)
  assert.match(pageSource, /frontierStationProjection/)
  assert.doesNotMatch(dataSource, /knowledgeAtlas\.ts/)
  assert.doesNotMatch(dataSource, /node:fs|child_process/)
  assert.match(navbarSource, /darkAtlasWorld/)
  assert.match(navbarSource, /knowledge\/ai-research/)
})

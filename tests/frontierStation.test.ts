import assert from 'node:assert/strict'
import test from 'node:test'

import {
  parseFrontierStationState,
  serializeFrontierStationState,
} from '../src/components/knowledge-worlds/frontier-station/frontierStationRouting.ts'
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

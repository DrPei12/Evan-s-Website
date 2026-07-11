import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  ATRIUM_NODES,
  ATRIUM_STOPS,
  getLibraryAtriumProjection,
} from '../src/lib/knowledge-worlds/libraryAtriumData.ts'

test('Library Atrium defines six ordered stops', () => {
  assert.deepEqual(
    ATRIUM_STOPS.map((stop) => stop.slug),
    [
      'entry-hall',
      'index-wall',
      'source-archive',
      'compilation-desk',
      'evidence-stacks',
      'memory-dome',
    ]
  )
  assert.deepEqual(
    ATRIUM_STOPS.map((stop) => stop.order),
    [0, 1, 2, 3, 4, 5]
  )
})

test('Library Atrium places every public RAG entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('rag').map((entry) => entry.slug)
  )
  const placed = new Set(ATRIUM_NODES.map((node) => node.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('Library Atrium resolves canonical content and unique shelf ids', () => {
  const projection = getLibraryAtriumProjection()
  assert.equal(
    new Set(projection.nodes.map((node) => node.id)).size,
    projection.nodes.length
  )
  assert.ok(
    projection.nodes.every((node) => node.entry.slug === node.entrySlug)
  )
})

test('every legacy RAG continent maps to an atrium stop', () => {
  const legacy =
    getAtlasPlanet('rag')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    ATRIUM_STOPS.flatMap((stop) => stop.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

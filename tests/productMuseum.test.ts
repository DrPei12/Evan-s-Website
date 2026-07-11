import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERIES,
} from '../src/lib/knowledge-worlds/productMuseumData.ts'
import { getProductMuseumProjection } from '../src/lib/knowledge-worlds/productMuseumProjection.ts'

test('museum defines the six approved galleries', () => {
  assert.deepEqual(
    MUSEUM_GALLERIES.map((gallery) => gallery.slug),
    [
      'orientation-hall',
      'case-gallery',
      'user-problems-wing',
      'framework-cabinet',
      'feature-studio',
      'retrospective-archive',
    ]
  )
})

test('museum places every public Product Judgment entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('product-judgment').map((entry) => entry.slug)
  )
  const placed = new Set(MUSEUM_EXHIBITS.map((exhibit) => exhibit.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('museum exhibit ids are unique and resolve canonical content', () => {
  const projection = getProductMuseumProjection()
  assert.equal(
    new Set(projection.exhibits.map((item) => item.id)).size,
    projection.exhibits.length
  )
  assert.ok(
    projection.exhibits.every((item) => item.entry.slug === item.entrySlug)
  )
})

test('every legacy Product Judgment continent maps to a gallery', () => {
  const legacy =
    getAtlasPlanet('product-judgment')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    MUSEUM_GALLERIES.flatMap((gallery) => gallery.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

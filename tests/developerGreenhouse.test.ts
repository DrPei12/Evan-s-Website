import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  GREENHOUSE_PLANTS,
  GREENHOUSE_ZONES,
} from '../src/lib/knowledge-worlds/developerGreenhouseData.ts'
import { getDeveloperGreenhouseProjection } from '../src/lib/knowledge-worlds/developerGreenhouseProjection.ts'

test('greenhouse defines the six approved zones', () => {
  assert.deepEqual(
    GREENHOUSE_ZONES.map((zone) => zone.slug),
    [
      'seed-bench',
      'grafting-lab',
      'diagnostic-conservatory',
      'automation-irrigation',
      'evaluation-plot',
      'reliability-canopy',
    ]
  )
})

test('greenhouse places every public Developer Tools entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('developer-tools').map((entry) => entry.slug)
  )
  const placed = new Set(GREENHOUSE_PLANTS.map((plant) => plant.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('greenhouse plant ids are unique and resolve canonical entries', () => {
  const projection = getDeveloperGreenhouseProjection()
  assert.equal(
    new Set(projection.plants.map((plant) => plant.id)).size,
    projection.plants.length
  )
  assert.ok(
    projection.plants.every((plant) => plant.entry.slug === plant.entrySlug)
  )
})

test('every legacy Developer Tools continent maps to a zone', () => {
  const legacy =
    getAtlasPlanet('developer-tools')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    GREENHOUSE_ZONES.flatMap((zone) => zone.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

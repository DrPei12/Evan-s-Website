import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  PERSONAL_DEPTHS,
  PERSONAL_MEMORY_NODES,
} from '../src/lib/knowledge-worlds/personalRuinsData.ts'
import { getPersonalRuinsProjection } from '../src/lib/knowledge-worlds/personalRuinsProjection.ts'

test('undersea ruins define six increasing depth zones', () => {
  assert.deepEqual(
    PERSONAL_DEPTHS.map((depth) => depth.slug),
    [
      'surface-gate',
      'idea-tidepool',
      'concept-ruins',
      'learning-current',
      'memory-vault',
      'review-trench',
    ]
  )
  assert.deepEqual(PERSONAL_DEPTHS.map((depth) => depth.meters), [0, 20, 45, 75, 110, 150])
})

test('undersea ruins place every public Personal Systems entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('personal-systems').map((entry) => entry.slug)
  )
  const placed = new Set(PERSONAL_MEMORY_NODES.map((node) => node.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('undersea memory ids are unique and resolve canonical content', () => {
  const projection = getPersonalRuinsProjection()
  assert.equal(new Set(projection.memories.map((item) => item.id)).size, projection.memories.length)
  assert.ok(projection.memories.every((item) => item.entry.slug === item.entrySlug))
})

test('every legacy Personal Systems continent maps to a depth zone', () => {
  const legacy = getAtlasPlanet('personal-systems')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(PERSONAL_DEPTHS.flatMap((depth) => depth.legacyContinentSlugs))
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

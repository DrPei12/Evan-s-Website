import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  PERSONAL_DEPTHS,
  PERSONAL_MEMORY_NODES,
} from '../src/lib/knowledge-worlds/personalRuinsData.ts'
import { getPersonalRuinsProjection } from '../src/lib/knowledge-worlds/personalRuinsProjection.ts'
import {
  cameraYForPersonalDepth,
  disposePersonalRuinsResources,
  filterPersonalMemories,
  selectPersonalRuinsPresentation,
} from '../src/components/knowledge-worlds/personal-ruins/personalRuinsRuntime.ts'
import {
  parsePersonalRuinsState,
  serializePersonalRuinsState,
} from '../src/components/knowledge-worlds/personal-ruins/personalRuinsRouting.ts'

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

test('ruins camera descends with semantic depth', () => {
  assert.equal(cameraYForPersonalDepth('surface-gate'), 6)
  assert.equal(cameraYForPersonalDepth('concept-ruins'), 2.4)
  assert.equal(cameraYForPersonalDepth('review-trench'), -6)
})

test('sonar index searches canonical memory content', () => {
  const matches = filterPersonalMemories(
    getPersonalRuinsProjection().memories,
    {
      query: 'creative output',
      form: 'memory-monument',
      status: 'in-practice',
      revisionState: 'unrevised',
      updatedAfter: '2026-01-01',
    }
  )
  assert.deepEqual(matches.map((item) => item.entrySlug), ['creative-output-loop'])
})

test('ruins choose independent sonar and recovery paths', () => {
  assert.equal(selectPersonalRuinsPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }), 'scene')
  assert.equal(selectPersonalRuinsPresentation({ compact: true, reducedMotion: false, webglUnavailable: false }), 'sonar')
  assert.equal(selectPersonalRuinsPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }), 'recovery-sonar')
})

test('ruins cleanup disposes all owned resources', () => {
  const calls: string[] = []
  disposePersonalRuinsResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

test('ruins routing restores a memory at its depth', () => {
  assert.deepEqual(
    parsePersonalRuinsState('?depth=memory-vault&memory=creative-output-loop'),
    {
      depthSlug: 'memory-vault',
      memorySlug: 'creative-output-loop',
      invalidReason: undefined,
    }
  )
})

test('ruins routing keeps a valid depth for a misplaced memory', () => {
  const state = parsePersonalRuinsState(
    '?depth=surface-gate&memory=creative-output-loop'
  )
  assert.equal(state.depthSlug, 'surface-gate')
  assert.equal(state.memorySlug, undefined)
  assert.ok(state.invalidReason)
})

test('ruins routing recovers unknown depth at Surface Gate', () => {
  const state = parsePersonalRuinsState('?depth=missing&memory=missing')
  assert.equal(state.depthSlug, 'surface-gate')
  assert.equal(state.memorySlug, undefined)
  assert.ok(state.invalidReason)
})

test('ruins routing serializes only depth and memory', () => {
  assert.equal(
    serializePersonalRuinsState({
      depthSlug: 'review-trench',
      memorySlug: 'clothingrecycler-retrospective',
    }),
    '/knowledge/personal-systems?depth=review-trench&memory=clothingrecycler-retrospective'
  )
})

import assert from 'node:assert/strict'
import test from 'node:test'

import {
  NAVIGATION_STATION_ID,
  SPACE_ENTITY_IDS,
  SPACE_PLANET_IDS,
  isSpacePlanetId,
} from '../src/lib/knowledge-space/entityDefinitions.ts'

test('space entity IDs contain the six approved planets and navigation station', () => {
  assert.deepEqual(SPACE_PLANET_IDS, [
    'ai-research',
    'ai-agents',
    'rag',
    'developer-tools',
    'product-judgment',
    'personal-systems',
  ])
  assert.deepEqual(SPACE_ENTITY_IDS, [...SPACE_PLANET_IDS, 'atlas-navigation-station'])
  assert.equal(NAVIGATION_STATION_ID, 'atlas-navigation-station')
  assert.equal(isSpacePlanetId('rag'), true)
  assert.equal(isSpacePlanetId('atlas-navigation-station'), false)
  assert.equal(isSpacePlanetId('missing'), false)
})

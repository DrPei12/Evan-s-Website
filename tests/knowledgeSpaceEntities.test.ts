import assert from 'node:assert/strict'
import test from 'node:test'

import {
  SPACE_PLANET_IDS,
  isSpacePlanetId,
} from '../src/lib/knowledge-space/entityDefinitions.ts'

test('cinematic target IDs contain only the six retained planets', () => {
  assert.deepEqual(SPACE_PLANET_IDS, [
    'ai-research',
    'ai-agents',
    'rag',
    'developer-tools',
    'product-judgment',
    'personal-systems',
  ])
  assert.equal(isSpacePlanetId('rag'), true)
  assert.equal(isSpacePlanetId('atlas-navigation-station'), false)
  assert.equal(isSpacePlanetId('missing'), false)
})

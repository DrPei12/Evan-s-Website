import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('Orbit Hub no longer exposes the revoked six-world discovery UI', () => {
  const serverPage = read('../src/app/knowledge/page.tsx')
  const clientPage = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  for (const revoked of [
    'AtlasSearch',
    'AtlasIndexMode',
    'RecentAtlasUpdates',
    'MiniPlanetNav',
    '/knowledge/judgments',
    'getKnowledgeWorldPath',
  ]) {
    assert.doesNotMatch(clientPage, new RegExp(revoked.replaceAll('/', '\\/')))
  }
  for (const revoked of [
    'getBlogPosts',
    'getProjectSummaries',
    'getRecentAtlasUpdates',
    'getAtlasIndexGroups',
    'getClaims',
  ]) {
    assert.doesNotMatch(serverPage, new RegExp(revoked))
  }
  assert.match(clientPage, /OrbitStage/)
  assert.match(serverPage, /getAtlasPlanets/)
})

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space route parses semantic launch intent and renders an independent scene', () => {
  const route = read('../src/app/knowledge/space/page.tsx')
  const host = read('../src/components/knowledge-space/KnowledgeSpacePage.tsx')
  const styles = read('../src/components/knowledge-space/knowledgeSpace.module.css')
  assert.match(route, /parseLaunchIntent/)
  assert.match(host, /data-knowledge-space/)
  assert.match(host, /data-launch-version/)
  assert.match(host, /Space Scene/)
  assert.doesNotMatch(host, /AtlasOrbit3D|SpaceRuntime|<canvas/)
  assert.match(styles, /background:\s*#000/)
})

test('Orbit Hub releases its canvas before committing route navigation', () => {
  const orbit = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  assert.match(orbit, /buildSpaceHref/)
  assert.match(orbit, /<LaunchTransitionOverlay state=\{transitionState\}/)
  assert.match(orbit, /launchDisabled=\{transitionState\.phase !== 'idle'\}/)
  assert.match(orbit, /runtimeEnabled=\{transitionState\.phase === 'idle'\}/)
  assert.match(orbit, /transitionTimersRef/)
  assert.match(orbit, /window\.clearTimeout/)
  assert.match(orbit, /MutationObserver/)
  assert.match(orbit, /querySelector\('canvas'\)/)
  assert.match(orbit, /Orbit canvas remained mounted/)
  assert.match(orbit, /navigationCommittedRef/)
  assert.match(orbit, /router\.push/)
})

test('space loading and error states stay black and expose recovery', () => {
  const loading = read('../src/app/knowledge/space/loading.tsx')
  const error = read('../src/app/knowledge/space/error.tsx')
  assert.match(loading, /data-space-loading/)
  assert.match(loading, /bg-black/)
  assert.match(error, /data-space-error/)
  assert.match(error, /bg-black/)
  assert.match(error, /reset/)
  assert.match(error, /Return to Orbit Hub/)
})

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space route keeps semantic launch intent and serves cinematic compositions only', () => {
  const route = read('../src/app/knowledge/space/page.tsx')
  const host = read('../src/components/knowledge-space/KnowledgeSpacePage.tsx')
  const styles = read('../src/components/knowledge-space/knowledgeSpace.module.css')

  assert.match(route, /parseLaunchIntent/)
  assert.match(host, /data-knowledge-space/)
  assert.match(host, /data-launch-version/)
  assert.match(host, /atlas-cinematic-planets/)
  assert.match(host, /director-authored/)
  assert.match(styles, /background:\s*#000/)
  assert.doesNotMatch(
    host,
    /SpaceRuntime|runtimeFactory|autopilot|speedMetersPerSecond|<canvas|three|WebGPU/iu
  )
})

test('all six retained cinematic composition files exist', () => {
  for (const name of [
    'ai-research',
    'ai-agents',
    'rag',
    'developer-tools',
    'product-judgment',
    'personal-systems',
  ]) {
    assert.equal(
      existsSync(
        new URL(
          `../public/images/atlas-cinematic-planets/${name}.png`,
          import.meta.url
        )
      ),
      true,
      `missing cinematic composition: ${name}`
    )
  }
})

test('Orbit Hub still releases its canvas before committing route navigation', () => {
  const orbit = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  assert.match(orbit, /buildSpaceHref/)
  assert.match(orbit, /<LaunchTransitionOverlay state=\{transitionState\}/)
  assert.match(orbit, /MutationObserver/)
  assert.match(orbit, /querySelector\('canvas'\)/)
  assert.match(orbit, /Orbit canvas remained mounted/)
  assert.match(orbit, /router\.push/)
})

test('space loading and error states remain black and return to Orbit', () => {
  const loading = read('../src/app/knowledge/space/loading.tsx')
  const error = read('../src/app/knowledge/space/error.tsx')
  assert.match(loading, /data-space-loading/)
  assert.match(loading, /bg-black/)
  assert.match(error, /data-space-error/)
  assert.match(error, /bg-black/)
  assert.match(error, /Return to Orbit Hub/)
})

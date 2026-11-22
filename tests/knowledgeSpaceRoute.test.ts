import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { getRetiredKnowledgeSpaceDestination } from '../src/lib/retiredKnowledgeSpace.ts'
import { getKnowledgeTopic } from '../src/lib/topics.ts'
import { getUniverseRedirectPath, parseUniverseSceneHash } from '../src/lib/universeRoute.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('retired space route temporarily redirects valid v2 targets to existing topic pages', () => {
  assert.match(read('../src/app/knowledge/space/page.tsx'), /\bredirect\(getRetiredKnowledgeSpaceDestination/)
  const topics = {
    'ai-research': 'ai-research-notes',
    'ai-agents': 'ai-agents',
    rag: 'rag-knowledge-systems',
    'developer-tools': 'developer-tools',
    'product-judgment': 'product-thinking',
    'personal-systems': 'personal-systems',
  }
  for (const [target, topic] of Object.entries(topics)) {
    assert.ok(getKnowledgeTopic(topic), topic)
    assert.equal(
      getRetiredKnowledgeSpaceDestination({ v: '2', mode: 'targeted', target, lang: 'zh' }),
      '/topics/' + topic + '?lang=zh'
    )
  }
})

test('retired space route returns invalid and explore links to the knowledge page', () => {
  assert.equal(getRetiredKnowledgeSpaceDestination({}), '/Universe')
  assert.equal(getRetiredKnowledgeSpaceDestination({ v: '2', mode: 'explore', lang: 'en' }), '/Universe?lang=en')
  assert.equal(getRetiredKnowledgeSpaceDestination({ v: '2', mode: 'targeted', target: 'missing' }), '/Universe')
  assert.equal(getRetiredKnowledgeSpaceDestination({ v: '1', mode: 'targeted', target: 'rag' }), '/Universe')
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
      existsSync(new URL('../public/images/atlas-cinematic-planets/' + name + '.png', import.meta.url)),
      true,
      'missing cinematic composition: ' + name
    )
  }
})

test('knowledge scene is same-origin and only accepts bounded scene hashes', () => {
  const route = read('../src/app/Universe/page.tsx')
  const legacyRoute = read('../src/app/knowledge/page.tsx')
  const frame = read('../src/components/universe/UniverseFrame.tsx')
  assert.match(legacyRoute, /resolveLegacyKnowledgeRequest/)
  assert.equal(getUniverseRedirectPath({ lang: "zh", selected: ["one", "two"] }), "/Universe?lang=zh&selected=one&selected=two")
  assert.match(route, /<UniverseFrame/)
  assert.match(frame, /['"]\/universe-player\/index\.html['"]/)
  assert.match(frame, /event\.source !== frame\.current\.contentWindow/)
  assert.match(frame, /event\.origin !== window\.location\.origin/)
  assert.equal(parseUniverseSceneHash(''), '')
  assert.equal(parseUniverseSceneHash('#sol/interstellar-farletter'), '#sol/interstellar-farletter')
  assert.equal(parseUniverseSceneHash('#/sol/interstellar-farletter'), '#sol/interstellar-farletter')
  assert.equal(parseUniverseSceneHash('#TRAPPIST-1/TRAPPIST-1%20e'), '#TRAPPIST-1/TRAPPIST-1%20e')
  assert.equal(parseUniverseSceneHash('#PDS%2070/%E8%A1%8C%E6%98%9F'), '#PDS%2070/%E8%A1%8C%E6%98%9F')
  for (const invalid of ['https://example.com', '#//foreign.example', '#/a%2fb', '#a?url=b', '#a//b', '#a/../b', '#a/b/c', '#a/%00', '#a/%5C', '#a/%FF', '#a/%', '#' + 'a'.repeat(512), null]) {
    assert.equal(parseUniverseSceneHash(invalid), null)
  }
})

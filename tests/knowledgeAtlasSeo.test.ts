import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('sitemap and llms publish only the current Knowledge surfaces', () => {
  const sitemap = readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8')
  const llms = readFileSync(new URL('../src/app/llms.txt/route.ts', import.meta.url), 'utf8')
  for (const path of ['/knowledge', '/knowledge/judgments']) {
    assert.ok(sitemap.includes(path))
    assert.ok(llms.includes(path))
  }

  for (const retired of [
    '/knowledge/space',
    '/knowledge/ai-research',
    '/knowledge/ai-agents',
    '/knowledge/rag',
    '/knowledge/developer-tools',
    '/knowledge/product-judgment',
    '/knowledge/personal-systems',
  ]) {
    assert.ok(!sitemap.includes(retired), retired)
    assert.ok(!llms.includes(retired), retired)
  }

  assert.match(llms, /Interactive Universe/)
  assert.match(llms, /Judgment Map/)
  assert.doesNotMatch(llms, /director-authored arrival route|library atrium|artificial greenhouse|museum|undersea/i)
})

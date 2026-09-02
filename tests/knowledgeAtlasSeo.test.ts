import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('sitemap and llms publish only the current Atlas surfaces', () => {
  const sitemap = readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8')
  const llms = readFileSync(new URL('../src/app/llms.txt/route.ts', import.meta.url), 'utf8')
  const paths = ['/knowledge', '/knowledge/space', '/knowledge/judgments']
  for (const path of paths) {
    assert.match(sitemap, new RegExp(path.replaceAll('/', '\\/')))
    assert.match(llms, new RegExp(path.replaceAll('/', '\\/')))
  }

  for (const retired of [
    '/knowledge/ai-research',
    '/knowledge/ai-agents',
    '/knowledge/rag',
    '/knowledge/developer-tools',
    '/knowledge/product-judgment',
    '/knowledge/personal-systems',
  ]) {
    const pattern = new RegExp(retired.replaceAll('/', '\\/'))
    assert.doesNotMatch(sitemap, pattern)
    assert.doesNotMatch(llms, pattern)
  }

  assert.match(llms, /Knowledge Atlas/)
  assert.match(llms, /Judgment Map/)
  assert.match(llms, /director-authored arrival route/)
  assert.doesNotMatch(llms, /library atrium|artificial greenhouse|museum|undersea/i)
})

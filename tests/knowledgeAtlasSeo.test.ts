import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { KNOWLEDGE_WORLD_PATHS } from '../src/lib/knowledgeWorldRoutes.ts'

test('sitemap and llms publish all stable Atlas routes', () => {
  const sitemap = readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8')
  const llms = readFileSync(new URL('../src/app/llms.txt/route.ts', import.meta.url), 'utf8')
  const paths = ['/knowledge', '/knowledge/judgments', ...Object.values(KNOWLEDGE_WORLD_PATHS)]
  for (const path of paths) {
    assert.match(sitemap, new RegExp(path.replaceAll('/', '\\/')))
    assert.match(llms, new RegExp(path.replaceAll('/', '\\/')))
  }
  assert.match(llms, /Knowledge Atlas/)
  assert.match(llms, /Judgment Map/)
  assert.match(llms, /stable world routes/)
})

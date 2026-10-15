import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'

import matter from 'gray-matter'
import { getFileLastModified } from '../src/lib/fileModified.ts'
import { getLanguageAlternates, getLanguagePath, getLanguageUrl } from '../src/lib/localizedUrls.ts'

test('language URLs remain explicit and preserve search filters and fragments', () => {
  const url = new URL(getLanguageUrl('/blog?query=agent&lang=en#results', 'zh'))
  assert.equal(url.searchParams.get('lang'), 'zh')
  assert.equal(url.searchParams.get('query'), 'agent')
  assert.equal(url.hash, '#results')
  assert.equal(url.searchParams.getAll('lang').length, 1)
  assert.equal(getLanguagePath('/projects/errorpare', 'en'), '/projects/errorpare?lang=en')
})

test('each language has a self canonical and reciprocal alternate URLs', () => {
  const en = getLanguageAlternates('/blog/claude-agent-teams', 'en')
  const zh = getLanguageAlternates('/blog/claude-agent-teams', 'zh')
  assert.equal(en.canonical, en.languages.en)
  assert.equal(zh.canonical, zh.languages['zh-CN'])
  assert.notEqual(en.canonical, zh.canonical)
  assert.deepEqual(en.languages, zh.languages)
  assert.equal(en.languages['x-default'], en.canonical)
})

test('checkout mtime cannot masquerade as a content update without Git history', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-date-'))
  try {
    const file = path.join(dir, 'article.md')
    fs.writeFileSync(file, '# Existing article')
    fs.utimesSync(file, new Date('2030-01-01'), new Date('2030-01-01'))
    assert.equal(getFileLastModified(file, '2026-06-17').toISOString(), '2026-06-17T00:00:00.000Z')
    assert.equal(getFileLastModified(file).getTime(), 0)
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})

test('real Git modification dates survive a fresh checkout timestamp', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-git-date-'))
  try {
    const git = (args: string[], env = process.env) => execFileSync('git', args, { cwd: dir, env, stdio: 'pipe' })
    git(['init', '--quiet'])
    fs.writeFileSync(path.join(dir, 'article.md'), '# Article')
    git(['add', 'article.md'])
    git(['-c', 'user.name=SEO test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', 'Publish'], {
      ...process.env, GIT_AUTHOR_DATE: '2026-06-18T10:00:00Z', GIT_COMMITTER_DATE: '2026-06-18T10:00:00Z',
    })
    fs.utimesSync(path.join(dir, 'article.md'), new Date('2030-01-01'), new Date('2030-01-01'))
    const moduleUrl = pathToFileURL(path.join(process.cwd(), 'src/lib/fileModified.ts')).href
    const result = execFileSync(process.execPath, ['--input-type=module', '-e', `import { getFileLastModified } from ${JSON.stringify(moduleUrl)}; console.log(getFileLastModified('article.md', '2026-06-17').toISOString())`], { cwd: dir, encoding: 'utf8' })
    assert.equal(result.trim(), '2026-06-18T10:00:00.000Z')
    // A depth-one deployment checkout must not make this untouched article new.
    fs.writeFileSync(path.join(dir, 'other.md'), '# Different article')
    git(['add', 'other.md'])
    git(['-c', 'user.name=SEO test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', 'Unrelated change'], {
      ...process.env, GIT_AUTHOR_DATE: '2026-07-01T10:00:00Z', GIT_COMMITTER_DATE: '2026-07-01T10:00:00Z',
    })
    const shallowDir = path.join(dir, 'shallow')
    git(['clone', '--quiet', '--depth=1', pathToFileURL(dir).href, shallowDir])
    const shallowResult = execFileSync(process.execPath, ['--input-type=module', '-e', `import { getFileLastModified } from ${JSON.stringify(moduleUrl)}; console.log(getFileLastModified('article.md', '2026-06-17').toISOString())`], { cwd: shallowDir, encoding: 'utf8' })
    assert.equal(shallowResult.trim(), '2026-06-17T00:00:00.000Z')
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})

test('English article metadata is not accidentally copied from Chinese fields', () => {
  for (const file of fs.readdirSync('content/blog').filter((file) => file.endsWith('.md'))) {
    const { data } = matter(fs.readFileSync(path.join('content/blog', file), 'utf8'))
    if (/[\u3400-\u9fff]/u.test(data.title)) assert.notEqual(data.title_en, data.title, `${file}: title_en duplicates the Chinese title`)
    if (/[\u3400-\u9fff]/u.test(data.excerpt)) assert.notEqual(data.excerpt_en, data.excerpt, `${file}: excerpt_en duplicates the Chinese excerpt`)
  }
})

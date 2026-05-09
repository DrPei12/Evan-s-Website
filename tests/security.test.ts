import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'

import {
  ADMIN_SESSION_COOKIE,
  getAdminAuthStatus,
} from '../src/lib/adminAuth.ts'
import {
  buildMarkdownDocument,
  isValidSlug,
  resolveContentFilePath,
} from '../src/lib/contentSecurity.ts'
import { normalizeCommitMessage } from '../src/lib/gitSecurity.ts'
import { isAllowedGithubTarget } from '../src/lib/githubSecurity.ts'
import { checkRateLimit, resetRateLimits } from '../src/lib/rateLimit.ts'

const env = {
  ADMIN_TOKEN: '1234567890abcdef',
  GITHUB_ALLOWED_OWNER: 'DrPei12',
  GITHUB_ALLOWED_REPOS: 'Evan-s-Website,SecondBrain',
}

test('admin auth rejects missing configuration and missing credentials', () => {
  const request = new Request('https://example.com/api/admin/content')
  const unconfigured = getAdminAuthStatus(request, {})
  const unauthenticated = getAdminAuthStatus(request, env)

  assert.equal(unconfigured.ok, false)
  if (!unconfigured.ok) assert.equal(unconfigured.status, 503)

  assert.equal(unauthenticated.ok, false)
  if (!unauthenticated.ok) assert.equal(unauthenticated.status, 401)
})

test('admin auth accepts bearer, header, and session cookie tokens', () => {
  assert.equal(
    getAdminAuthStatus(
      new Request('https://example.com/api/admin/content', {
        headers: { authorization: `Bearer ${env.ADMIN_TOKEN}` },
      }),
      env
    ).ok,
    true
  )

  assert.equal(
    getAdminAuthStatus(
      new Request('https://example.com/api/admin/content', {
        headers: { 'x-admin-token': env.ADMIN_TOKEN },
      }),
      env
    ).ok,
    true
  )

  assert.equal(
    getAdminAuthStatus(
      new Request('https://example.com/api/admin/content', {
        headers: {
          cookie: `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(env.ADMIN_TOKEN)}`,
        },
      }),
      env
    ).ok,
    true
  )
})

test('content slugs and file paths stay inside content directories', () => {
  const directory = path.join(process.cwd(), 'content', 'blog')

  assert.equal(isValidSlug('safe-blog-post'), true)
  assert.equal(isValidSlug('../secret'), false)
  assert.equal(isValidSlug('bad/slash'), false)
  assert.equal(isValidSlug('UpperCase'), false)

  const safePath = resolveContentFilePath(directory, 'safe-blog-post')
  assert.equal(safePath, path.join(directory, 'safe-blog-post.md'))
  assert.throws(() => resolveContentFilePath(directory, '../secret'))
})

test('frontmatter builder escapes metadata and rejects missing titles', () => {
  const markdown = buildMarkdownDocument({
    title: 'A "quoted" title',
    date: '2026-05-08',
    tags: ['ai', 'security'],
    category: 'Engineering',
    content: '# Body',
  })

  assert.match(markdown, /title: "A \\"quoted\\" title"/)
  assert.match(markdown, /tags: \["ai", "security"\]/)
  assert.throws(() =>
    buildMarkdownDocument({
      title: '',
      date: '',
      tags: [],
      category: '',
      content: '',
    })
  )
})

test('commit messages are argument-safe inputs, not shell command strings', () => {
  assert.equal(
    normalizeCommitMessage('update content"; echo owned; "'),
    'update content"; echo owned; "'
  )
  assert.throws(() => normalizeCommitMessage('bad\nmessage'))
})

test('GitHub proxy only allows configured owner, repo, and content paths', () => {
  assert.equal(
    isAllowedGithubTarget(
      {
        owner: 'DrPei12',
        repo: 'Evan-s-Website',
        path: 'content/blog/post.md',
      },
      env
    ),
    true
  )

  assert.equal(
    isAllowedGithubTarget(
      {
        owner: 'OtherOwner',
        repo: 'Evan-s-Website',
        path: 'content/blog/post.md',
      },
      env
    ),
    false
  )

  assert.equal(
    isAllowedGithubTarget(
      {
        owner: 'DrPei12',
        repo: 'UnknownRepo',
        path: 'content/blog/post.md',
      },
      env
    ),
    false
  )

  assert.equal(
    isAllowedGithubTarget(
      {
        owner: 'DrPei12',
        repo: 'Evan-s-Website',
        path: '../README.md',
      },
      env
    ),
    false
  )
})

test('contact rate limit blocks excess submissions in a window', () => {
  resetRateLimits()

  assert.equal(
    checkRateLimit('contact:127.0.0.1', { limit: 2, windowMs: 60_000 }, 1000)
      .allowed,
    true
  )
  assert.equal(
    checkRateLimit('contact:127.0.0.1', { limit: 2, windowMs: 60_000 }, 1001)
      .allowed,
    true
  )
  assert.equal(
    checkRateLimit('contact:127.0.0.1', { limit: 2, windowMs: 60_000 }, 1002)
      .allowed,
    false
  )
})

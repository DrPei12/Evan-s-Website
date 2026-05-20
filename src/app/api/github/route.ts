import { NextRequest, NextResponse } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import { PRODUCTION_BRANCH } from '@/lib/gitSecurity'
import {
  encodeGithubPath,
  getAllowedGithubOwner,
  getAllowedGithubRepos,
  isAllowedGithubTarget,
  isSafeGithubName,
} from '@/lib/githubSecurity'

const GITHUB_TOKEN = process.env.GITHUB_TOKEN
const GITHUB_API = 'https://api.github.com'

async function githubFetch(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${GITHUB_API}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message || 'GitHub API error')
  }

  return res.json()
}

function deniedResponse(request: NextRequest) {
  const auth = getAdminAuthStatus(request)

  if (auth.ok) {
    return null
  }

  return NextResponse.json({ error: auth.message }, { status: auth.status })
}

function assertGithubToken() {
  if (!GITHUB_TOKEN) {
    throw new Error('GITHUB_TOKEN not configured')
  }
}

function parseTarget(input: {
  owner: unknown
  repo: unknown
  path: unknown
}) {
  const owner = typeof input.owner === 'string' ? input.owner : ''
  const repo = typeof input.repo === 'string' ? input.repo : ''
  const path = typeof input.path === 'string' ? input.path : ''

  if (!isSafeGithubName(owner) || !isSafeGithubName(repo)) {
    return null
  }

  const target = { owner, repo, path }
  return isAllowedGithubTarget(target) ? target : null
}

export async function GET(request: NextRequest) {
  const denied = deniedResponse(request)
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  if (action === 'repos') {
    const owner = getAllowedGithubOwner()
    const repos = getAllowedGithubRepos().map((repo) => ({
      name: repo,
      full_name: `${owner}/${repo}`,
      private: false,
      description: 'Allowed content repository',
      html_url: `https://github.com/${owner}/${repo}`,
    }))

    return NextResponse.json({ repos })
  }

  try {
    assertGithubToken()

    if (action === 'user') {
      const user = await githubFetch('/user')
      return NextResponse.json({
        user: {
          login: user.login,
          avatar_url: user.avatar_url,
          html_url: user.html_url,
        },
      })
    }

    if (action === 'contents' || action === 'file') {
      const target = parseTarget({
        owner: searchParams.get('owner'),
        repo: searchParams.get('repo'),
        path: searchParams.get('path') || '',
      })

      if (!target) {
        return NextResponse.json({ error: 'Target not allowed' }, { status: 403 })
      }

      const encodedPath = encodeGithubPath(target.path)
      const file = await githubFetch(
        `/repos/${target.owner}/${target.repo}/contents/${encodedPath}`
      )

      if (action === 'file') {
        const content = Buffer.from(file.content, 'base64').toString('utf-8')
        return NextResponse.json({ file, content })
      }

      return NextResponse.json({ contents: file })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'GitHub API error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = deniedResponse(request)
  if (denied) return denied

  try {
    assertGithubToken()

    const payload = await request.json().catch(() => null)

    if (!payload || typeof payload !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const { action, owner, repo, path, content, message, branch } =
      payload as Record<string, unknown>
    const target = parseTarget({ owner, repo, path })

    if (!target) {
      return NextResponse.json({ error: 'Target not allowed' }, { status: 403 })
    }

    const encodedPath = encodeGithubPath(target.path)

    if (action === 'create') {
      const encoded = Buffer.from(String(content ?? '')).toString('base64')
      const body: Record<string, string> = {
        message:
          typeof message === 'string' && message.trim()
            ? message.trim().slice(0, 200)
            : 'Update via CMS',
        content: encoded,
        branch: PRODUCTION_BRANCH,
      }

      if (typeof branch === 'string' && branch !== PRODUCTION_BRANCH) {
        return NextResponse.json(
          { error: `Content sync is locked to ${PRODUCTION_BRANCH}.` },
          { status: 400 }
        )
      }

      const result = await githubFetch(
        `/repos/${target.owner}/${target.repo}/contents/${encodedPath}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        }
      )

      return NextResponse.json({ success: true, commit: result.commit })
    }

    if (action === 'delete') {
      const file = await githubFetch(
        `/repos/${target.owner}/${target.repo}/contents/${encodedPath}`
      )

      await githubFetch(
        `/repos/${target.owner}/${target.repo}/contents/${encodedPath}`,
        {
          method: 'DELETE',
          body: JSON.stringify({
            message: 'Delete via CMS',
            sha: file.sha,
          }),
        }
      )

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'GitHub API error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

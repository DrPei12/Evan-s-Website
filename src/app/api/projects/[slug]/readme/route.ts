import { NextRequest, NextResponse } from 'next/server'

import { getProject } from '@/lib/projects'
import type { Language } from '@/lib/i18n'

type RouteContext = {
  params: Promise<{ slug: string }>
}

type GitHubRepository = {
  owner: string
  repo: string
}

const GITHUB_API = 'https://api.github.com'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN
const README_BY_LANGUAGE: Record<Language, string> = {
  en: 'README_EN.md',
  zh: 'README_CN.md',
}

function parseGitHubRepository(url?: string): GitHubRepository | null {
  if (!url) {
    return null
  }

  try {
    const parsedUrl = new URL(url)

    if (parsedUrl.hostname !== 'github.com') {
      return null
    }

    const [owner, rawRepo] = parsedUrl.pathname
      .split('/')
      .filter(Boolean)

    if (!owner || !rawRepo) {
      return null
    }

    return {
      owner,
      repo: rawRepo.replace(/\.git$/, ''),
    }
  } catch {
    return null
  }
}

function getLanguage(request: NextRequest): Language {
  return request.nextUrl.searchParams.get('language') === 'zh' ? 'zh' : 'en'
}

function githubHeaders(accept: string, includeToken: boolean) {
  const headers: Record<string, string> = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
  }

  if (includeToken && GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`
  }

  return headers
}

async function fetchGithubEndpoint(endpoint: string, accept: string) {
  const fetchOptions = (includeToken: boolean): RequestInit => ({
    headers: githubHeaders(accept, includeToken),
    next: { revalidate: 3600 },
  })
  const response = await fetch(`${GITHUB_API}${endpoint}`, fetchOptions(true))

  if (GITHUB_TOKEN && (response.status === 401 || response.status === 403)) {
    return fetch(`${GITHUB_API}${endpoint}`, fetchOptions(false))
  }

  return response
}

async function fetchGithubJson<T>(endpoint: string): Promise<T> {
  const response = await fetchGithubEndpoint(
    endpoint,
    'application/vnd.github+json'
  )

  if (!response.ok) {
    throw new Error(`GitHub request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
}

async function fetchGithubMarkdown(
  repository: GitHubRepository,
  branch: string,
  readmePath: string
) {
  const encodedPath = readmePath.split('/').map(encodeURIComponent).join('/')
  const file = await fetchGithubJson<{
    content?: string
    encoding?: string
    type?: string
  }>(
    `/repos/${repository.owner}/${repository.repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`
  )

  if (file.type !== 'file' || file.encoding !== 'base64' || !file.content) {
    throw new Error('README content is not a base64 encoded file')
  }

  return Buffer.from(file.content.replace(/\s/g, ''), 'base64').toString(
    'utf8'
  )
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params
  const project = getProject(slug)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const repository = parseGitHubRepository(project.githubUrl)

  if (!repository) {
    return NextResponse.json(
      { error: 'Project does not have a GitHub repository' },
      { status: 404 }
    )
  }

  const language = getLanguage(request)
  const readmePath = README_BY_LANGUAGE[language]

  try {
    const repositoryInfo = await fetchGithubJson<{ default_branch: string }>(
      `/repos/${repository.owner}/${repository.repo}`
    )
    const branch = repositoryInfo.default_branch || 'main'
    const markdown = await fetchGithubMarkdown(repository, branch, readmePath)

    return NextResponse.json({
      markdown,
      sourcePath: readmePath,
      language,
      githubContext: {
        ...repository,
        branch,
        readmePath,
      },
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to load README'

    return NextResponse.json({ error: message }, { status: 502 })
  }
}

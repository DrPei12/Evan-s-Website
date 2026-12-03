'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Loader2 } from 'lucide-react'

import MarkdownContent from '@/components/MarkdownContent'
import { useLanguage } from '@/components/LanguageProvider'
import type { Language } from '@/lib/i18n'

type GitHubContext = {
  owner: string
  repo: string
  branch: string
  readmePath: string
}

type ReadmeResponse = {
  markdown: string
  sourcePath: string
  language: Language
  githubContext: GitHubContext
}

type ReadmeState =
  | { status: 'loading' }
  | { status: 'loaded'; data: ReadmeResponse }
  | { status: 'error'; message: string }

const copy = {
  en: {
    eyebrow: 'GitHub README',
    title: 'Repository README',
    loading: 'Loading repository README...',
    unavailable: 'Unable to load this repository README right now.',
    source: 'View source',
  },
  zh: {
    eyebrow: 'GitHub README',
    title: '仓库说明文档',
    loading: '正在加载仓库 README...',
    unavailable: '暂时无法加载这个仓库的 README。',
    source: '查看源文件',
  },
} satisfies Record<Language, Record<string, string>>

export default function ProjectReadme({
  slug,
  githubUrl,
}: {
  slug: string
  githubUrl?: string
}) {
  const { language } = useLanguage()
  const [state, setState] = useState<ReadmeState>({ status: 'loading' })
  const text = copy[language]

  useEffect(() => {
    if (!githubUrl) {
      return
    }

    const controller = new AbortController()

    async function loadReadme() {
      setState({ status: 'loading' })

      try {
        const response = await fetch(
          `/api/projects/${encodeURIComponent(slug)}/readme?language=${language}`,
          {
            signal: controller.signal,
          }
        )
        const payload = (await response.json().catch(() => null)) as
          | (Partial<ReadmeResponse> & { error?: string })
          | null

        if (!response.ok || !payload?.markdown || !payload.githubContext) {
          throw new Error(payload?.error || text.unavailable)
        }

        setState({
          status: 'loaded',
          data: payload as ReadmeResponse,
        })
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: 'error',
          message: error instanceof Error ? error.message : text.unavailable,
        })
      }
    }

    loadReadme()

    return () => {
      controller.abort()
    }
  }, [githubUrl, language, slug, text.unavailable])

  const sourceUrl = useMemo(() => {
    if (state.status !== 'loaded') {
      return githubUrl
    }

    const { owner, repo, branch, readmePath } = state.data.githubContext
    const encodedBranch = branch.split('/').map(encodeURIComponent).join('/')
    const encodedPath = readmePath.split('/').map(encodeURIComponent).join('/')

    return `https://github.com/${owner}/${repo}/blob/${encodedBranch}/${encodedPath}`
  }, [githubUrl, state])

  if (!githubUrl) {
    return null
  }

  return (
    <section className="case-shell case-readme-section">
      <div className="case-panel">
        <div className="case-readme-head">
          <div>
            <p className="section-kicker">
              <span className="kicker-index">02</span>
              {text.eyebrow}
            </p>
            <h2 className="case-readme-title">{text.title}</h2>
          </div>

          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="secondary-pill-link"
            >
              {text.source}
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>

        {state.status === 'loading' && (
          <div className="case-status-box">
            <Loader2 size={16} className="animate-spin" />
            <span>{text.loading}</span>
          </div>
        )}

        {state.status === 'error' && (
          <div className="case-status-box case-status-box--warn">
            {state.message}
          </div>
        )}

        {state.status === 'loaded' && (
          <MarkdownContent
            markdown={state.data.markdown}
            githubContext={state.data.githubContext}
          />
        )}
      </div>
    </section>
  )
}

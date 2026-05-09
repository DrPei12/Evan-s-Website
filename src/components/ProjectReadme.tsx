'use client'

import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'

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
    title: '仓库 README',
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
          | Partial<ReadmeResponse> & { error?: string }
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
    <section className="py-2 pb-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900/80 sm:p-10">
          <div className="mb-8 flex flex-col gap-4 border-b border-gray-200 pb-6 dark:border-gray-800 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
                {text.eyebrow}
              </p>
              <h2 className="text-2xl font-bold text-gray-950 dark:text-white">
                {text.title}
              </h2>
            </div>

            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-accent-300 hover:text-accent-700 dark:border-gray-700 dark:text-gray-200 dark:hover:border-accent-600 dark:hover:text-accent-300"
              >
                <ExternalLink size={16} />
                {text.source}
              </a>
            )}
          </div>

          {state.status === 'loading' && (
            <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 text-gray-600 dark:border-gray-800 dark:bg-gray-800/70 dark:text-gray-300">
              <Loader2 size={18} className="animate-spin" />
              {text.loading}
            </div>
          )}

          {state.status === 'error' && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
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
      </div>
    </section>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

import type { BlogPostSummary } from '@/lib/blog'
import type { AtlasEntry } from '@/lib/knowledgeAtlasTypes'
import type { ProjectSummary } from '@/lib/projects'

import { buildAtlasHref, formatAtlasDate, text } from './atlasClientUtils'
import { EntryStatusBadges } from './EntryStatusBadge'
import { RelatedEvidence } from './RelatedEvidence'
import { SourceLinkList } from './SourceLinkList'
import type { AtlasLabels } from './types'

export function AtlasEntryDetail({
  entry,
  planetSlug,
  continentSlug,
  closeHref: closeHrefProp,
  language,
  labels,
  posts,
  projects,
}: {
  entry: AtlasEntry
  planetSlug: string
  continentSlug: string
  /**
   * Optional explicit close/back href. When provided it overrides the default
   * continent-based href — used by world scenes (e.g. the RAG atrium) so
   * closing returns to the current `stop=` rather than a non-existent
   * `continent=` derived from a stop slug.
   */
  closeHref?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}) {
  const router = useRouter()
  const closeHref =
    closeHrefProp ??
    buildAtlasHref({
      planetSlug: planetSlug as never,
      continentSlug,
    })
  const closeRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    closeRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        router.push(closeHref, { scroll: false })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeHref, router])

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="atlas-entry-detail-title"
      className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto rounded-t-xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-neutral-950 lg:sticky lg:inset-auto lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:rounded-lg"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <EntryStatusBadges
          entry={entry}
          language={language}
          statusLabels={labels.status}
          stalenessLabels={labels.staleness}
          priorityLabels={labels.priority}
          entryTypeLabels={labels.entryType}
        />
        <Link
          ref={closeRef}
          href={closeHref}
          className="rounded-md p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:hover:bg-white/10 dark:hover:text-white"
          aria-label={language === 'zh' ? '关闭条目详情' : 'Close entry detail'}
        >
          <X size={18} aria-hidden="true" />
        </Link>
      </div>

      <h2
        id="atlas-entry-detail-title"
        className="font-serif text-2xl font-semibold leading-tight text-neutral-950 dark:text-white"
      >
        {text(entry.title, language)}
      </h2>
      <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
        {text(entry.summary, language)}
      </p>

      {entry.judgment && (
        <section className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <h3 className="mb-2 text-sm font-semibold text-neutral-950 dark:text-white">
            {language === 'zh' ? '判断' : 'Judgment'}
          </h3>
          <p className="text-sm leading-6 text-neutral-700 dark:text-neutral-200">
            {text(entry.judgment, language)}
          </p>
        </section>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-3 text-xs text-neutral-500 dark:text-neutral-400">
        <div>
          <dt className="font-semibold uppercase">
            {language === 'zh' ? '更新时间' : 'Updated'}
          </dt>
          <dd>{formatAtlasDate(entry.lastUpdated, language)}</dd>
        </div>
        {entry.lastReviewed && (
          <div>
            <dt className="font-semibold uppercase">
              {language === 'zh' ? '复核时间' : 'Reviewed'}
            </dt>
            <dd>{formatAtlasDate(entry.lastReviewed, language)}</dd>
          </div>
        )}
        {entry.nextReviewDue && (
          <div>
            <dt className="font-semibold uppercase">
              {language === 'zh' ? '下次复核' : 'Next Review'}
            </dt>
            <dd>{formatAtlasDate(entry.nextReviewDue, language)}</dd>
          </div>
        )}
      </dl>

      <section className="mt-6">
        <h3 className="mb-2 text-sm font-semibold text-neutral-950 dark:text-white">
          {language === 'zh' ? '来源' : 'Sources'}
        </h3>
        <SourceLinkList sourceLinks={entry.sourceLinks} language={language} />
      </section>

      <section className="mt-6">
        <RelatedEvidence
          entry={entry}
          posts={posts}
          projects={projects}
          language={language}
        />
      </section>

      {entry.revisionNotes && entry.revisionNotes.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-neutral-950 dark:text-white">
            {language === 'zh' ? '修订记录' : 'Revision Notes'}
          </h3>
          <div className="grid gap-2">
            {entry.revisionNotes.map((note) => (
              <div
                key={`${entry.slug}-${note.date}`}
                className="rounded-md border border-neutral-200 p-3 text-sm dark:border-white/10"
              >
                <p className="font-semibold text-neutral-950 dark:text-white">
                  {formatAtlasDate(note.date, language)}
                </p>
                <p className="mt-1 leading-6 text-neutral-600 dark:text-neutral-300">
                  {text(note.summary, language)}
                </p>
                <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                  {text(note.reason, language)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </aside>
  )
}

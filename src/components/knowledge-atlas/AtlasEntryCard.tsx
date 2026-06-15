import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import type { BlogPostSummary } from '@/lib/blog'
import type { AtlasEntry } from '@/lib/knowledgeAtlasTypes'
import type { ProjectSummary } from '@/lib/projects'

import { buildAtlasHref, formatAtlasDate, text } from './atlasClientUtils'
import { EntryStatusBadges } from './EntryStatusBadge'
import type { AtlasLabels } from './types'

export function AtlasEntryCard({
  entry,
  planetSlug,
  continentSlug,
  language,
  labels,
  posts,
  projects,
}: {
  entry: AtlasEntry
  planetSlug: string
  continentSlug: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}) {
  const relatedPostCount = entry.relatedPostSlugs.filter((slug) =>
    posts.some((post) => post.slug === slug)
  ).length
  const relatedProjectCount = entry.relatedProjectSlugs.filter((slug) =>
    projects.some((project) => project.slug === slug)
  ).length

  return (
    <article className="group flex h-full flex-col rounded-lg border border-neutral-200/80 bg-white/82 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-md dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/25">
      <EntryStatusBadges
        entry={entry}
        language={language}
        statusLabels={labels.status}
        stalenessLabels={labels.staleness}
        priorityLabels={labels.priority}
        entryTypeLabels={labels.entryType}
      />

      <h3 className="mt-4 text-base font-semibold leading-snug text-neutral-950 dark:text-white">
        {text(entry.title, language)}
      </h3>
      <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
        {text(entry.summary, language)}
      </p>
      {entry.judgment && (
        <p className="mt-3 border-l border-neutral-300 pl-3 text-sm leading-6 text-neutral-800 dark:border-white/20 dark:text-neutral-200">
          {text(entry.judgment, language)}
        </p>
      )}

      <div className="mt-auto pt-4">
        <dl className="grid grid-cols-3 gap-2 text-[0.68rem] text-neutral-500 dark:text-neutral-400">
          <div>
            <dt className="font-semibold uppercase">
              {language === 'zh' ? '来源' : 'Sources'}
            </dt>
            <dd>{entry.sourceLinks.length}</dd>
          </div>
          <div>
            <dt className="font-semibold uppercase">
              {language === 'zh' ? '文章' : 'Posts'}
            </dt>
            <dd>{relatedPostCount}</dd>
          </div>
          <div>
            <dt className="font-semibold uppercase">
              {language === 'zh' ? '项目' : 'Projects'}
            </dt>
            <dd>{relatedProjectCount}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-200 pt-3 text-xs dark:border-white/10">
          <span className="text-neutral-500 dark:text-neutral-400">
            {formatAtlasDate(entry.lastUpdated, language)}
          </span>
          <Link
            scroll={false}
            href={buildAtlasHref({
              planetSlug: planetSlug as never,
              continentSlug,
              entrySlug: entry.slug,
            })}
            className="inline-flex items-center gap-1 font-semibold text-neutral-950 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:text-white"
          >
            {language === 'zh' ? '查看' : 'Open'}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}

import Link from 'next/link'
import { Clock3 } from 'lucide-react'

import type { AtlasRecentUpdate } from '@/lib/knowledgeAtlasTypes'

import { formatAtlasDate, text } from './atlasClientUtils'

export function RecentAtlasUpdates({
  updates,
  language,
}: {
  updates: AtlasRecentUpdate[]
  language: 'en' | 'zh'
}) {
  return (
    <section
      aria-labelledby="atlas-recent-title"
      className="min-w-0 rounded-lg border border-neutral-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
    >
      <h2
        id="atlas-recent-title"
        className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white"
      >
        <Clock3 size={16} aria-hidden="true" />
        {language === 'zh' ? '最近更新' : 'Recent Updates'}
      </h2>
      <div className="grid gap-2">
        {updates.slice(0, 5).map((update) => (
          <Link
            key={`${update.type}-${update.slug}`}
            href={update.href}
            className="min-w-0 rounded-md border border-neutral-200 px-3 py-2 text-sm transition hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:border-white/10 dark:hover:border-white/30"
          >
            <span className="flex min-w-0 items-start justify-between gap-3">
              <span className="min-w-0 flex-1 break-words font-medium leading-5 text-neutral-950 dark:text-white">
                {text(update.title, language)}
              </span>
              <span className="shrink-0 text-[0.65rem] uppercase text-neutral-500 dark:text-neutral-400">
                {update.type}
              </span>
            </span>
            <span className="mt-1 block text-xs text-neutral-500 dark:text-neutral-400">
              {formatAtlasDate(update.date, language)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

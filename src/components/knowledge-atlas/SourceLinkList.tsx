import { ExternalLink } from 'lucide-react'

import type { AtlasSourceLink } from '@/lib/knowledgeAtlasTypes'

export function SourceLinkList({
  sourceLinks,
  language,
}: {
  sourceLinks: AtlasSourceLink[]
  language: 'en' | 'zh'
}) {
  if (sourceLinks.length === 0) {
    return (
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        {language === 'zh'
          ? '此条目主要由相关文章或项目证据支撑。'
          : 'This entry is currently supported by related posts or project evidence.'}
      </p>
    )
  }

  return (
    <ul className="grid gap-2">
      {sourceLinks.map((source) => (
        <li key={`${source.title}-${source.url}`}>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start justify-between gap-3 rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-800 transition hover:border-neutral-400 dark:border-white/10 dark:text-neutral-200 dark:hover:border-white/30"
          >
            <span>
              <span className="block font-medium">{source.title}</span>
              <span className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
                {source.sourceType}
              </span>
            </span>
            <ExternalLink size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}

import Link from 'next/link'
import { ListTree } from 'lucide-react'

import type { AtlasIndexPlanetGroup } from '@/lib/knowledgeAtlasTypes'
import { buildKnowledgeWorldEntryHref } from '@/lib/knowledgeWorldEntryRoutes'
import { getKnowledgeWorldPath } from '@/lib/knowledgeWorldRoutes'

import { text } from './atlasClientUtils'

export function AtlasIndexMode({
  indexGroups,
  language,
}: {
  indexGroups: AtlasIndexPlanetGroup[]
  language: 'en' | 'zh'
}) {
  return (
    <section
      aria-labelledby="atlas-index-title"
      className="min-w-0 rounded-lg border border-neutral-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
    >
      <h2
        id="atlas-index-title"
        className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white"
      >
        <ListTree size={16} aria-hidden="true" />
        {language === 'zh' ? '索引 / 列表模式' : 'Index / List Mode'}
      </h2>
      <div className="grid gap-4">
        {indexGroups.map((planet) => (
          <details key={planet.slug} className="group min-w-0 rounded-md border border-neutral-200 p-3 dark:border-white/10">
            <summary className="cursor-pointer break-words text-sm font-semibold text-neutral-950 marker:text-neutral-400 dark:text-white">
              {text(planet.title, language)}
            </summary>
            <div className="mt-3 grid gap-3">
              <Link
                href={getKnowledgeWorldPath(planet.slug)}
                className="rounded-md border border-neutral-200 px-2 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-400 dark:border-white/10 dark:text-neutral-200 dark:hover:border-white/30"
              >
                {language === 'zh' ? '进入独立世界' : `Open ${text(planet.shortTitle, language)} world`}
              </Link>
              {planet.continentGroups.map((continent) => (
                <div key={`${planet.slug}-${continent.slug}`}>
                  <Link
                    href={buildKnowledgeWorldEntryHref({
                      planetSlug: planet.slug,
                      legacyContinentSlug: continent.slug,
                    })}
                    className="break-words text-xs font-semibold uppercase tracking-wide text-neutral-500 underline-offset-4 hover:underline dark:text-neutral-400"
                  >
                    {text(continent.title, language)}
                  </Link>
                  <div className="mt-2 grid gap-1">
                    {continent.entries.length > 0 ? (
                      continent.entries.map((entry) => (
                        <Link
                          key={entry.slug}
                          href={buildKnowledgeWorldEntryHref({
                            planetSlug: planet.slug,
                            legacyContinentSlug: continent.slug,
                            entrySlug: entry.slug,
                          })}
                          className="rounded-md px-2 py-1 text-sm break-words text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:text-neutral-300 dark:hover:bg-white/10"
                        >
                          {text(entry.title, language)}
                        </Link>
                      ))
                    ) : (
                      <p className="px-2 py-1 text-xs text-neutral-500 dark:text-neutral-400">
                        {language === 'zh' ? '暂无公开条目。' : 'No public entries yet.'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}

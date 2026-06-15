import Link from 'next/link'

import type { BlogPostSummary } from '@/lib/blog'
import type { AtlasEntry, AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'
import type { ProjectSummary } from '@/lib/projects'

import { AtlasEntryCard } from './AtlasEntryCard'
import { AtlasEntryDetail } from './AtlasEntryDetail'
import { buildAtlasHref, text } from './atlasClientUtils'
import { MiniPlanetNav } from './MiniPlanetNav'
import type { AtlasLabels, AtlasVisualDatum } from './types'

export function PlanetSurface({
  visualSystem,
  entries,
  activePlanetSlug,
  activeContinentSlug,
  activeEntrySlug,
  language,
  labels,
  posts,
  projects,
}: {
  visualSystem: AtlasVisualDatum[]
  entries: AtlasEntry[]
  activePlanetSlug: AtlasPlanetSlug
  activeContinentSlug: string
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}) {
  const visualDatum = visualSystem.find(
    (candidate) => candidate.planet.slug === activePlanetSlug
  )
  const planet = visualDatum?.planet

  if (!planet || !visualDatum) {
    return null
  }

  const activeContinent =
    planet.continents.find((continent) => continent.slug === activeContinentSlug) ??
    planet.continents[0]
  const continentEntries = entries.filter(
    (entry) =>
      entry.planetSlugs.includes(planet.slug) &&
      entry.continentSlugs.includes(activeContinent.slug)
  )
  const activeEntry = activeEntrySlug
    ? entries.find((entry) => entry.slug === activeEntrySlug)
    : undefined

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mb-8">
        <MiniPlanetNav
          visualSystem={visualSystem}
          activePlanetSlug={planet.slug}
          language={language}
        />
      </div>

      <header className="grid gap-8 border-b border-neutral-200 pb-8 dark:border-white/10 lg:grid-cols-[1fr_20rem]">
        <div>
          <Link
            href="/knowledge"
            className="mb-4 inline-flex text-sm font-semibold text-neutral-500 underline-offset-4 hover:text-neutral-950 hover:underline dark:text-neutral-400 dark:hover:text-white"
          >
            {language === 'zh' ? '返回轨道' : 'Back to orbit'}
          </Link>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#9c6b3f]">
            {language === 'zh' ? '星球表面' : 'Planet Surface'}
          </p>
          <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight text-neutral-950 dark:text-white sm:text-5xl">
            {text(planet.title, language)}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-neutral-600 dark:text-neutral-300">
            {text(planet.description, language)}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-neutral-200 bg-white/75 p-4 text-sm shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
          <Metric
            label={language === 'zh' ? '内容密度' : 'Content density'}
            value={visualDatum.metrics.contentScore.toFixed(1)}
          />
          <Metric
            label={language === 'zh' ? '项目证据' : 'Project evidence'}
            value={String(visualDatum.metrics.projectCount)}
          />
          <Metric
            label={language === 'zh' ? '开放问题' : 'Open questions'}
            value={String(visualDatum.metrics.openQuestionCount)}
          />
          <Metric
            label={language === 'zh' ? '跨域连接' : 'Connections'}
            value={String(visualDatum.metrics.crossDomainConnectionCount)}
          />
        </dl>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <nav
            aria-label={language === 'zh' ? '大洲导航' : 'Continent navigation'}
            className="mb-6 flex gap-2 overflow-x-auto pb-2"
          >
            {planet.continents.map((continent) => {
              const isActive = continent.slug === activeContinent.slug

              return (
                <Link
                  key={continent.slug}
                  scroll={false}
                  href={buildAtlasHref({
                    planetSlug: planet.slug,
                    continentSlug: continent.slug,
                  })}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] ${
                    isActive
                      ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                      : 'border-neutral-200 bg-white/70 text-neutral-700 hover:border-neutral-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-white/30'
                  }`}
                >
                  {text(continent.title, language)}
                </Link>
              )
            })}
          </nav>

          <section className="mb-6 rounded-lg border border-neutral-200 bg-white/75 p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
              {text(activeContinent.title, language)}
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              {text(activeContinent.description, language)}
            </p>
          </section>

          {continentEntries.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {continentEntries.map((entry) => (
                <AtlasEntryCard
                  key={entry.slug}
                  entry={entry}
                  planetSlug={planet.slug}
                  continentSlug={activeContinent.slug}
                  language={language}
                  labels={labels}
                  posts={posts}
                  projects={projects}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-neutral-300 p-6 text-sm text-neutral-500 dark:border-white/15 dark:text-neutral-400">
              {language === 'zh'
                ? '这个大洲还没有公开条目；请使用索引或切换到默认大洲。'
                : 'This continent does not have public entries yet. Use the index or switch back to the default continent.'}
            </div>
          )}
        </div>

        <div className={activeEntry ? 'block' : 'hidden lg:block'}>
          {activeEntry ? (
            <AtlasEntryDetail
              entry={activeEntry}
              planetSlug={planet.slug}
              continentSlug={activeContinent.slug}
              language={language}
              labels={labels}
              posts={posts}
              projects={projects}
            />
          ) : (
            <div className="sticky top-20 rounded-lg border border-neutral-200 bg-white/60 p-5 text-sm leading-6 text-neutral-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-400">
              {language === 'zh'
                ? '打开一个条目后，这里会显示判断、来源、相关项目和修订记录。'
                : 'Open an entry to inspect its judgment, sources, project evidence, and revision notes.'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-neutral-950/40">
      <dt className="text-[0.68rem] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </dt>
      <dd className="mt-1 text-xl font-semibold text-neutral-950 dark:text-white">
        {value}
      </dd>
    </div>
  )
}

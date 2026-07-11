'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useState } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'
import { getKnowledgeWorldPath } from '@/lib/knowledgeWorldRoutes'

import { AtlasIndexMode } from './AtlasIndexMode'
import { AtlasLegend } from './AtlasLegend'
import { AtlasSearch } from './AtlasSearch'
import { text } from './atlasClientUtils'
import { MiniPlanetNav } from './MiniPlanetNav'
import { OrbitStage } from './OrbitStage'
import { RecentAtlasUpdates } from './RecentAtlasUpdates'
import type { KnowledgeAtlasPageProps } from './types'

export default function KnowledgeAtlasPage({
  initialWarning,
  planets,
  entries,
  visualSystem,
  connections,
  recentUpdates,
  indexGroups,
  labels,
  posts,
  projects,
  claims,
}: KnowledgeAtlasPageProps) {
  const { language } = useLanguage()
  const router = useRouter()
  const [isSideRailOpen, setIsSideRailOpen] = useState(false)
  const selectPlanet = useCallback((planetSlug: AtlasPlanetSlug) => {
    router.push(getKnowledgeWorldPath(planetSlug))
  }, [router])
  const sideRailToggleLabel = isSideRailOpen
    ? language === 'zh' ? '收起右侧边栏' : 'Collapse right sidebar'
    : language === 'zh' ? '展开右侧边栏' : 'Expand right sidebar'

  return (
    <main
      data-atlas-orbit
      className="knowledge-atlas-root min-h-screen bg-[#faf8f1] pt-16 text-neutral-950 dark:bg-[#0f0f0d] dark:text-white"
    >
      {initialWarning && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-100">
            {initialWarning}
          </p>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl justify-end px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/knowledge/judgments"
          className="inline-flex min-h-11 items-center rounded-lg border border-[#9c6b3f]/50 bg-white/80 px-4 text-sm font-semibold text-neutral-800 shadow-sm transition hover:border-[#9c6b3f] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:border-[#d7b878]/30 dark:bg-white/[0.05] dark:text-neutral-100 dark:hover:border-[#d7b878]/60"
        >
          {language === 'zh' ? '判断地图' : 'Judgment Map'}
        </Link>
      </div>

      <div className="relative">
        <OrbitStage
          visualSystem={visualSystem}
          connections={connections}
          language={language}
          onSelectPlanet={selectPlanet}
        />

        <div className={`fixed bottom-0 right-0 top-16 z-40 w-[calc(100vw-2.75rem)] max-w-96 transition-transform duration-300 ease-out motion-reduce:transition-none lg:w-96 ${isSideRailOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <button
            type="button"
            aria-controls="atlas-side-rail"
            aria-expanded={isSideRailOpen}
            aria-label={sideRailToggleLabel}
            onClick={() => setIsSideRailOpen((isOpen) => !isOpen)}
            className="absolute left-0 top-1/2 z-30 flex h-11 w-8 -translate-x-full -translate-y-1/2 items-center justify-center rounded-l-full border border-r-0 border-neutral-200 bg-white/95 text-neutral-700 shadow-md transition hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f8f5ed] dark:border-white/10 dark:bg-neutral-950/90 dark:text-neutral-200 dark:hover:bg-neutral-950 dark:hover:text-white dark:focus-visible:ring-offset-neutral-950"
          >
            {isSideRailOpen ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
          </button>

          <div className="h-full overflow-hidden">
            <aside
              id="atlas-side-rail"
              aria-hidden={!isSideRailOpen}
              inert={!isSideRailOpen ? true : undefined}
              className={`grid h-full max-h-[calc(100vh-4rem)] min-w-0 gap-4 overflow-x-hidden overflow-y-auto border-l border-neutral-200 bg-[rgba(244,239,229,0.86)] p-4 shadow-[-24px_0_55px_rgba(70,55,28,0.12)] backdrop-blur-xl transition-[opacity] duration-300 ease-out motion-reduce:transition-none dark:border-white/10 dark:bg-[rgba(21,20,17,0.88)] lg:p-5 ${isSideRailOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              <section className="min-w-0 rounded-lg border border-neutral-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c6b3f]">{text(labels.ui.orbit.title, language)}</p>
                <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{text(labels.ui.orbit.subtitle, language)}</p>
              </section>
              <AtlasSearch planets={planets} entries={entries} posts={posts} projects={projects} claims={claims} language={language} />
              <RecentAtlasUpdates updates={recentUpdates} language={language} />
              <AtlasLegend labels={labels.ui} language={language} compact />
              <AtlasIndexMode indexGroups={indexGroups} language={language} />
            </aside>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c6b3f]">{language === 'zh' ? '2D 入口' : '2D Access'}</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-neutral-950 dark:text-white">{language === 'zh' ? '所有星球' : 'All Planets'}</h2>
          </div>
          <Link href="#atlas-index-title" className="text-sm font-semibold text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline dark:text-neutral-300 dark:hover:text-white">{language === 'zh' ? '查看索引' : 'View index'}</Link>
        </div>
        <MiniPlanetNav visualSystem={visualSystem} language={language} />
      </section>
    </main>
  )
}

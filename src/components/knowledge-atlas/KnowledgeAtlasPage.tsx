'use client'

import { useCallback } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'

import { OrbitStage } from './OrbitStage'
import type { KnowledgeAtlasPageProps } from './types'

export default function KnowledgeAtlasPage({
  initialWarning,
  visualSystem,
  connections,
}: KnowledgeAtlasPageProps) {
  const { language } = useLanguage()
  const ignoreLegacyEntry = useCallback((_planetSlug: AtlasPlanetSlug) => {}, [])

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

      <OrbitStage
        visualSystem={visualSystem}
        connections={connections}
        language={language}
        onSelectPlanet={ignoreLegacyEntry}
      />
    </main>
  )
}

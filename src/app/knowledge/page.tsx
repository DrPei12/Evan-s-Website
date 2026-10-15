import { getLanguageAlternates } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import { Suspense } from 'react'

import KnowledgeAtlasPage from '@/components/knowledge-atlas/KnowledgeAtlasPage'
import {
  getAtlasPlanets,
  getPublicAtlasEntries,
} from '@/lib/knowledgeAtlas'
import {
  computeCrossDomainConnections,
  getAtlasVisualSystem,
} from '@/lib/knowledgeAtlasVisuals'
import { resolveLegacyKnowledgeRequest } from '@/lib/legacyKnowledgeRedirects'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()

  return {
    title: language === 'zh' ? '知识星图' : 'Knowledge Atlas',
    description:
      language === 'zh'
        ? '从裴云丞的知识星图中选择六颗知识星球，并进入导演预设的电影级抵达构图。'
        : "Choose among Evan Payne's six knowledge planets and open a director-authored cinematic arrival.",
    alternates: getLanguageAlternates('/knowledge', language),
  }
}

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const resolution = resolveLegacyKnowledgeRequest(await searchParams)
  if (resolution.kind === 'redirect') permanentRedirect(resolution.href)

  const planets = getAtlasPlanets()
  const entries = getPublicAtlasEntries()

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf8f1] pt-24 text-neutral-950 dark:bg-[#0f0f0d] dark:text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Loading Knowledge Atlas...
            </p>
          </div>
        </main>
      }
    >
      <KnowledgeAtlasPage
        initialWarning={resolution.invalidReason}
        visualSystem={getAtlasVisualSystem(planets)}
        connections={computeCrossDomainConnections(entries)}
      />
    </Suspense>
  )
}

import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import { Suspense } from 'react'

import KnowledgeAtlasPage from '@/components/knowledge-atlas/KnowledgeAtlasPage'
import { getBlogPosts } from '@/lib/blog'
import {
  ATLAS_ENTRY_TYPE_LABELS,
  ATLAS_PRIORITY_LABELS,
  ATLAS_STALENESS_LABELS,
  ATLAS_STATUS_LABELS,
  ATLAS_UI_LABELS,
  getAtlasIndexGroups,
  getAtlasPlanets,
  getPublicAtlasEntries,
  getRecentAtlasUpdates,
} from '@/lib/knowledgeAtlas'
import {
  computeCrossDomainConnections,
  getAtlasVisualSystem,
} from '@/lib/knowledgeAtlasVisuals'
import { ATLAS_QUESTIONS, getClaims } from '@/lib/atlasClaims'
import { getProjectSummaries } from '@/lib/projects'
import { resolveLegacyKnowledgeRequest } from '@/lib/legacyKnowledgeRedirects'

export const metadata: Metadata = {
  title: 'Knowledge Atlas | Evan Payne',
  description:
    "A living atlas of Evan Payne's writing, projects, principles, and open questions across AI agents, RAG systems, developer tools, product judgment, and personal systems.",
  alternates: {
    canonical: '/knowledge',
  },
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
  const posts = getBlogPosts()
  const projects = getProjectSummaries()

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
        planets={planets}
        entries={entries}
        visualSystem={getAtlasVisualSystem(planets)}
        connections={computeCrossDomainConnections(entries)}
        recentUpdates={getRecentAtlasUpdates(8, entries, posts, projects)}
        indexGroups={getAtlasIndexGroups(entries)}
        labels={{
          status: ATLAS_STATUS_LABELS,
          staleness: ATLAS_STALENESS_LABELS,
          priority: ATLAS_PRIORITY_LABELS,
          entryType: ATLAS_ENTRY_TYPE_LABELS,
          ui: ATLAS_UI_LABELS,
        }}
        posts={posts}
        projects={projects}
        claims={getClaims()}
        questions={ATLAS_QUESTIONS}
      />
    </Suspense>
  )
}

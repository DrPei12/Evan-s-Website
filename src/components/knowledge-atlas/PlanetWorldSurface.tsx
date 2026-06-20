'use client'

import type { BlogPostSummary } from '@/lib/blog'
import type { AtlasEntry, AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'
import type { ProjectSummary } from '@/lib/projects'

import { LibraryAtriumWorld } from './LibraryAtriumWorld'
import { PlanetSurface } from './PlanetSurface'
import type { AtlasLabels, AtlasVisualDatum } from './types'

/**
 * Dispatch a planet route to its scroll-driven 3D world when one exists.
 *
 * Slice 1: the RAG planet renders the new `LibraryAtriumWorld`; every other
 * planet keeps the existing `PlanetSurface` untouched. This keeps the redesign
 * strictly additive — no other planet's behavior changes.
 */
export function PlanetWorldSurface({
  visualSystem,
  entries,
  activePlanetSlug,
  activeContinentSlug,
  activeStopSlug,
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
  activeStopSlug?: string
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}) {
  if (activePlanetSlug === 'rag') {
    return (
      <LibraryAtriumWorld
        visualSystem={visualSystem}
        entries={entries}
        activePlanetSlug={activePlanetSlug}
        activeStopSlug={activeStopSlug}
        activeEntrySlug={activeEntrySlug}
        language={language}
        labels={labels}
        posts={posts}
        projects={projects}
      />
    )
  }

  return (
    <PlanetSurface
      visualSystem={visualSystem}
      entries={entries}
      activePlanetSlug={activePlanetSlug}
      activeContinentSlug={activeContinentSlug}
      activeEntrySlug={activeEntrySlug}
      language={language}
      labels={labels}
      posts={posts}
      projects={projects}
    />
  )
}

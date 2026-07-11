import type { Metadata } from 'next'
import { Suspense } from 'react'

import JudgmentAtlasPage from '@/components/knowledge-atlas/JudgmentAtlasPage'
import { getClaims, ATLAS_QUESTIONS } from '@/lib/atlasClaims'
import { getBlogPosts } from '@/lib/blog'
import {
  ATLAS_ENTRY_TYPE_LABELS,
  ATLAS_PRIORITY_LABELS,
  ATLAS_STALENESS_LABELS,
  ATLAS_STATUS_LABELS,
  ATLAS_UI_LABELS,
  getAtlasPlanets,
} from '@/lib/knowledgeAtlas'
import { getProjectSummaries } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Judgment Map | Knowledge Atlas | Evan Payne',
  description:
    'Questions, judgments, evidence, and revisions in Evan Payne’s Knowledge Atlas.',
  alternates: { canonical: '/knowledge/judgments' },
}

export default function JudgmentPage() {
  return (
    <Suspense fallback={<main className="min-h-screen pt-24" />}>
      <JudgmentAtlasPage
        planets={getAtlasPlanets()}
        claims={getClaims()}
        questions={ATLAS_QUESTIONS}
        posts={getBlogPosts()}
        projects={getProjectSummaries()}
        labels={{
          status: ATLAS_STATUS_LABELS,
          staleness: ATLAS_STALENESS_LABELS,
          priority: ATLAS_PRIORITY_LABELS,
          entryType: ATLAS_ENTRY_TYPE_LABELS,
          ui: ATLAS_UI_LABELS,
        }}
      />
    </Suspense>
  )
}

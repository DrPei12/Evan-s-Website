'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import { parseJudgmentAtlasState } from '@/lib/judgmentAtlasRouting'

import { PlanetClaimMap } from './PlanetClaimMap'
import type { KnowledgeAtlasPageProps } from './types'

type Props = Pick<
  KnowledgeAtlasPageProps,
  'planets' | 'claims' | 'questions' | 'posts' | 'projects' | 'labels'
>

export default function JudgmentAtlasPage(props: Props) {
  const { language } = useLanguage()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const state = useMemo(
    () =>
      parseJudgmentAtlasState(
        new URLSearchParams(searchParamKey),
        props.claims,
        props.questions
      ),
    [props.claims, props.questions, searchParamKey]
  )
  const planet = props.planets.find(
    (candidate) => candidate.slug === state.planetSlug
  )

  if (!planet) {
    return null
  }

  return (
    <main
      data-atlas-judgments
      className="knowledge-atlas-root min-h-screen bg-[#faf8f1] text-neutral-950"
    >
      {state.invalidReason && (
        <p
          role="status"
          className="mx-auto max-w-6xl px-4 pt-20 text-sm text-amber-900"
        >
          {state.invalidReason}
        </p>
      )}
      <PlanetClaimMap
        planet={planet}
        claims={props.claims}
        questions={props.questions}
        language={language}
        labels={props.labels}
        posts={props.posts}
        projects={props.projects}
        activeClaimSlug={state.claimSlug}
      />
    </main>
  )
}

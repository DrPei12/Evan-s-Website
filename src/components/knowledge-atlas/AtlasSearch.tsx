'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import type { BlogPostSummary } from '@/lib/blog'
import type {
  AtlasEntry,
  AtlasMergedClaim,
  AtlasPlanet,
} from '@/lib/knowledgeAtlasTypes'
import { buildKnowledgeWorldEntryHref } from '@/lib/knowledgeWorldEntryRoutes'
import { buildJudgmentHref } from '@/lib/knowledgeWorldRoutes'
import type { ProjectSummary } from '@/lib/projects'

import {
  EPISTEMIC_STATUS_META,
  searchClaims,
  text,
} from './atlasClientUtils'

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

type EntryResult = {
  kind: 'entry'
  entry: AtlasEntry
  planet: AtlasPlanet | undefined
  score: number
}

type ClaimResult = {
  kind: 'claim'
  claim: AtlasMergedClaim
  planet: AtlasPlanet | undefined
  score: number
}

type SearchResult = EntryResult | ClaimResult

export function AtlasSearch({
  planets,
  entries,
  posts,
  projects,
  claims,
  language,
}: {
  planets: AtlasPlanet[]
  entries: AtlasEntry[]
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  claims: AtlasMergedClaim[]
  language: 'en' | 'zh'
}) {
  const [query, setQuery] = useState('')
  const results = useMemo<SearchResult[]>(() => {
    const normalizedQuery = normalize(query)

    if (!normalizedQuery) {
      return []
    }

    const entryResults: EntryResult[] = entries
      .map((entry) => {
        const planet = planets.find((candidate) =>
          entry.planetSlugs.includes(candidate.slug)
        )
        const relatedPostText = entry.relatedPostSlugs
          .map((slug) => posts.find((post) => post.slug === slug))
          .filter((post): post is BlogPostSummary => Boolean(post))
          .map((post) => `${post.title} ${post.titleEn ?? ''}`)
          .join(' ')
        const relatedProjectText = entry.relatedProjectSlugs
          .map((slug) => projects.find((project) => project.slug === slug))
          .filter((project): project is ProjectSummary => Boolean(project))
          .map((project) => `${project.title} ${project.titleZh ?? ''}`)
          .join(' ')
        const haystack = normalize(
          [
            entry.slug,
            entry.title.en,
            entry.title.zh,
            entry.summary.en,
            entry.summary.zh,
            entry.judgment?.en,
            entry.judgment?.zh,
            planet?.title.en,
            planet?.title.zh,
            relatedPostText,
            relatedProjectText,
          ]
            .filter(Boolean)
            .join(' ')
        )

        return {
          kind: 'entry' as const,
          entry,
          planet,
          score: haystack.includes(normalizedQuery)
            ? haystack.startsWith(normalizedQuery)
              ? 2
              : 1
            : 0,
        }
      })
      .filter((result) => result.score > 0 && result.planet)

    const claimResults: ClaimResult[] = searchClaims(
      claims,
      normalizedQuery
    ).map((hit) => ({
      kind: 'claim' as const,
      claim: hit.claim,
      planet: planets.find((candidate) => candidate.slug === hit.planetSlug),
      score: hit.score,
    }))

    return [...entryResults, ...claimResults]
      .filter((result) => result.planet)
      .sort((left, right) => right.score - left.score)
      .slice(0, 6)
  }, [claims, entries, planets, posts, projects, query])

  return (
    <section
      aria-labelledby="atlas-search-title"
      className="min-w-0 rounded-lg border border-neutral-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
    >
      <h2
        id="atlas-search-title"
        className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white"
      >
        <Search size={16} aria-hidden="true" />
        {language === 'zh' ? '搜索' : 'Search'}
      </h2>
      <label className="sr-only" htmlFor="atlas-search">
        {language === 'zh' ? '搜索知识星图' : 'Search Knowledge Atlas'}
      </label>
      <input
        id="atlas-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-[#9c6b3f] focus:ring-2 focus:ring-[#9c6b3f]/20 dark:border-white/10 dark:bg-neutral-950 dark:text-white"
        placeholder={
          language === 'zh' ? 'RAG、Agent、判断' : 'RAG, Agent, judgments'
        }
      />
      <div className="mt-3 grid gap-2">
        {query && results.length === 0 && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {language === 'zh'
              ? '没有匹配的条目或判断。'
              : 'No matching entries or judgments.'}
          </p>
        )}
        {results.map((result) => {
          if (!result.planet) return null

          if (result.kind === 'claim') {
            const meta = EPISTEMIC_STATUS_META[result.claim.epistemicStatus]

            return (
              <Link
                key={`claim-${result.claim.slug}`}
                href={buildJudgmentHref({
                  planetSlug: result.claim.homePlanetSlug,
                  claimSlug: result.claim.slug,
                })}
                className="min-w-0 rounded-md border border-neutral-200 px-3 py-2 text-sm transition hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:border-white/10 dark:hover:border-white/30"
              >
                <span className="flex min-w-0 items-start gap-1.5 font-medium text-neutral-950 dark:text-white">
                  <span aria-hidden="true" style={{ color: meta.dotColor }}>
                    {meta.symbol}
                  </span>
                  <span className="block break-words">
                    {text(result.claim.conclusion, language)}
                  </span>
                </span>
                <span className="mt-0.5 block break-words text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                  {language === 'zh' ? '判断' : 'Judgment'} ·{' '}
                  {text(result.planet.shortTitle, language)} ·{' '}
                  {text(meta.label, language)}
                </span>
              </Link>
            )
          }

          return (
            <Link
              key={`entry-${result.entry.slug}`}
              href={buildKnowledgeWorldEntryHref({
                planetSlug: result.planet.slug,
                legacyContinentSlug: result.entry.continentSlugs[0],
                entrySlug: result.entry.slug,
              })}
              className="min-w-0 rounded-md border border-neutral-200 px-3 py-2 text-sm transition hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:border-white/10 dark:hover:border-white/30"
            >
              <span className="block break-words font-medium text-neutral-950 dark:text-white">
                {text(result.entry.title, language)}
              </span>
              <span className="block break-words text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                {text(result.planet.shortTitle, language)} /{' '}
                {text(result.entry.summary, language)}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

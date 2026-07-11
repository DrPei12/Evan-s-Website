'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import type { BlogPostSummary } from '@/lib/blog'
import type {
  AtlasMergedClaim,
  AtlasPlanet,
  AtlasQuestion,
  EpistemicStatus,
} from '@/lib/knowledgeAtlasTypes'
import { buildJudgmentHref } from '@/lib/knowledgeWorldRoutes'
import type { ProjectSummary } from '@/lib/projects'

import {
  homeClaimsForPlanet,
  EPISTEMIC_STATUS_META,
  EPISTEMIC_STATUS_ORDER,
  filterClaimsByStatus,
  formatAtlasDate,
  questionsForPlanet,
  resolveRelatedClaimsFromData,
  text,
} from './atlasClientUtils'
import type { AtlasLabels } from './types'

const PALETTE = {
  paper: '#faf8f1',
  brass: '#9c6b3f',
  green: '#557c55',
  textPrimary: '#3a2e1e',
  textSecondary: '#6b5a42',
  brassText: '#835832',
  border: '#e3d6bd',
} as const

const RELATION_LABEL: Record<string, { en: string; zh: string }> = {
  supports: { en: 'Supports', zh: '支持' },
  refutes: { en: 'Refutes', zh: '反驳' },
  derives: { en: 'Derives from', zh: '衍生自' },
}

/**
 * The RAG enter-planet judgment map. Renders CLAIMS (opinionated judgments)
 * grouped under the big questions Evan is chasing, each tagged with a four-tier
 * epistemic status. A claim opens into a detail panel (conclusion / reasoning /
 * evidence / evolution / related claims). No 3D, no SVG graph — structure first.
 */
export function PlanetClaimMap({
  planet,
  claims,
  questions,
  language,
  posts,
  projects,
  activeClaimSlug,
}: {
  planet: AtlasPlanet
  claims: AtlasMergedClaim[]
  questions: AtlasQuestion[]
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  activeClaimSlug?: string
}) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<EpistemicStatus | null>(null)

  const planetClaims = useMemo(
    () => homeClaimsForPlanet(claims, planet.slug),
    [claims, planet.slug]
  )
  const planetQuestions = useMemo(
    () => questionsForPlanet(questions, planet.slug),
    [questions, planet.slug]
  )
  const visibleClaims = useMemo(
    () => filterClaimsByStatus(planetClaims, statusFilter),
    [planetClaims, statusFilter]
  )

  const activeClaim = activeClaimSlug
    ? planetClaims.find((claim) => claim.slug === activeClaimSlug)
    : undefined

  const goToClaim = (claimSlug: string | null) => {
    router.push(
      buildJudgmentHref({
        planetSlug: planet.slug,
        claimSlug: claimSlug ?? undefined,
      }),
      { scroll: false }
    )
  }

  return (
    <div
      className="relative min-h-screen pb-24"
      style={{ backgroundColor: PALETTE.paper, color: PALETTE.textPrimary }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <header className="border-b pb-8" style={{ borderColor: PALETTE.border }}>
          <Link
            href="/knowledge"
            className="mb-4 inline-flex text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
            style={{ color: PALETTE.textSecondary }}
          >
            {language === 'zh' ? '返回轨道' : 'Back to orbit'}
          </Link>
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: PALETTE.brassText }}
          >
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </p>
          <h1
            className="max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl"
            style={{ color: PALETTE.textPrimary }}
          >
            {text(planet.title, language)}
          </h1>
          <p
            className="mt-3 max-w-2xl text-base leading-7"
            style={{ color: PALETTE.textSecondary }}
          >
            {text(planet.description, language)}
          </p>

          <StatusFilterBar
            language={language}
            active={statusFilter}
            counts={planetClaims}
            onChange={setStatusFilter}
          />
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0">
            {planetQuestions.map((question) => {
              const questionClaims = visibleClaims.filter(
                (claim) => claim.homeQuestionSlug === question.slug
              )

              if (questionClaims.length === 0) {
                return null
              }

              return (
                <QuestionSection
                  key={question.slug}
                  question={question}
                  claims={questionClaims}
                  language={language}
                  activeClaimSlug={activeClaimSlug}
                  onSelect={goToClaim}
                />
              )
            })}

            {visibleClaims.length === 0 && (
              <p
                className="rounded-lg border p-6 text-sm leading-6"
                style={{
                  borderColor: PALETTE.border,
                  backgroundColor: 'rgba(255,255,255,0.6)',
                  color: PALETTE.textSecondary,
                }}
              >
                {language === 'zh'
                  ? '这个领域还没有符合该筛选条件的判断。'
                  : 'No judgments in this domain match the current filter.'}
              </p>
            )}
          </div>

          <div className={activeClaim ? 'block' : 'hidden lg:block'}>
            {activeClaim ? (
              <ClaimDetail
                claim={activeClaim}
                allClaims={planetClaims}
                language={language}
                posts={posts}
                projects={projects}
                onClose={() => goToClaim(null)}
                onSelectRelated={goToClaim}
              />
            ) : (
              <div
                className="sticky top-20 rounded-lg border p-5 text-sm leading-6"
                style={{
                  borderColor: PALETTE.border,
                  backgroundColor: 'rgba(255,255,255,0.6)',
                  color: PALETTE.textSecondary,
                }}
              >
                {language === 'zh'
                  ? '打开一条判断，这里会显示理由、证据、演变和相关判断。'
                  : 'Open a judgment to see its reasoning, evidence, evolution, and related judgments.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusFilterBar({
  language,
  active,
  counts,
  onChange,
}: {
  language: 'en' | 'zh'
  active: EpistemicStatus | null
  counts: AtlasMergedClaim[]
  onChange: (status: EpistemicStatus | null) => void
}) {
  const countByStatus = useMemo(() => {
    const map = new Map<EpistemicStatus, number>()
    for (const claim of counts) {
      map.set(claim.epistemicStatus, (map.get(claim.epistemicStatus) ?? 0) + 1)
    }
    return map
  }, [counts])

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <FilterChip
        isActive={active === null}
        label={language === 'zh' ? `全部 ${counts.length}` : `All ${counts.length}`}
        onClick={() => onChange(null)}
      />
      {EPISTEMIC_STATUS_ORDER.map((status) => {
        const count = countByStatus.get(status) ?? 0
        if (count === 0) {
          return null
        }
        const meta = EPISTEMIC_STATUS_META[status]
        return (
          <FilterChip
            key={status}
            isActive={active === status}
            dotColor={meta.dotColor}
            label={`${meta.symbol} ${text(meta.label, language)} ${count}`}
            onClick={() => onChange(active === status ? null : status)}
          />
        )
      })}
    </div>
  )
}

function FilterChip({
  isActive,
  label,
  dotColor,
  onClick,
}: {
  isActive: boolean
  label: string
  dotColor?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
      style={{
        borderColor: isActive ? PALETTE.green : PALETTE.border,
        backgroundColor: isActive ? 'rgba(85,124,85,0.12)' : 'rgba(255,255,255,0.6)',
        color: isActive ? PALETTE.green : PALETTE.textSecondary,
      }}
    >
      {dotColor && (
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
      {label}
    </button>
  )
}

function QuestionSection({
  question,
  claims,
  language,
  activeClaimSlug,
  onSelect,
}: {
  question: AtlasQuestion
  claims: AtlasMergedClaim[]
  language: 'en' | 'zh'
  activeClaimSlug?: string
  onSelect: (claimSlug: string) => void
}) {
  return (
    <section
      id={`question-${question.slug}`}
      aria-labelledby={`question-title-${question.slug}`}
      className="mb-12 scroll-mt-24"
    >
      <h2
        id={`question-title-${question.slug}`}
        className="font-serif text-2xl font-semibold leading-tight"
        style={{ color: PALETTE.textPrimary }}
      >
        {text(question.title, language)}
      </h2>
      <p
        className="mt-2 max-w-2xl text-sm leading-6"
        style={{ color: PALETTE.textSecondary }}
      >
        {text(question.intro, language)}
      </p>

      <ul className="mt-5 grid gap-3">
        {claims.map((claim) => (
          <li key={claim.slug}>
            <ClaimCard
              claim={claim}
              language={language}
              isActive={claim.slug === activeClaimSlug}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

function ClaimCard({
  claim,
  language,
  isActive,
  onSelect,
}: {
  claim: AtlasMergedClaim
  language: 'en' | 'zh'
  isActive: boolean
  onSelect: (claimSlug: string) => void
}) {
  const meta = EPISTEMIC_STATUS_META[claim.epistemicStatus]

  return (
    <button
      type="button"
      onClick={() => onSelect(claim.slug)}
      aria-pressed={isActive}
      className="group flex w-full flex-col rounded-lg border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
      style={{
        borderColor: isActive ? PALETTE.green : PALETTE.border,
        backgroundColor: PALETTE.paper,
      }}
    >
      <span className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="text-sm leading-none"
          style={{ color: meta.dotColor }}
        >
          {meta.symbol}
        </span>
        <span
          className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]"
          style={{ color: meta.textColor }}
        >
          {text(meta.label, language)}
        </span>
      </span>
      <span
        className="mt-2 text-[0.98rem] font-medium leading-snug"
        style={{ color: PALETTE.textPrimary }}
      >
        {text(claim.conclusion, language)}
      </span>
    </button>
  )
}

function ClaimDetail({
  claim,
  allClaims,
  language,
  posts,
  projects,
  onClose,
  onSelectRelated,
}: {
  claim: AtlasMergedClaim
  allClaims: AtlasMergedClaim[]
  language: 'en' | 'zh'
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  onClose: () => void
  onSelectRelated: (claimSlug: string) => void
}) {
  const meta = EPISTEMIC_STATUS_META[claim.epistemicStatus]
  const postBySlug = useMemo(
    () => new Map(posts.map((post) => [post.slug, post])),
    [posts]
  )
  const projectBySlug = useMemo(
    () => new Map(projects.map((project) => [project.slug, project])),
    [projects]
  )
  const related = useMemo(
    () => resolveRelatedClaimsFromData(claim.links, allClaims),
    [claim.links, allClaims]
  )

  const relatedPosts = claim.evidence.relatedPostSlugs
    .map((slug) => postBySlug.get(slug))
    .filter((post): post is BlogPostSummary => Boolean(post))
  const relatedProjects = claim.evidence.relatedProjectSlugs
    .map((slug) => projectBySlug.get(slug))
    .filter((project): project is ProjectSummary => Boolean(project))

  const hasEvidence =
    relatedPosts.length > 0 ||
    relatedProjects.length > 0 ||
    claim.evidence.sourceLinks.length > 0

  return (
    <article
      className="sticky top-20 rounded-lg border p-5 shadow-sm"
      style={{
        borderColor: PALETTE.border,
        backgroundColor: 'rgba(255,255,255,0.85)',
        color: PALETTE.textPrimary,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" style={{ color: meta.dotColor }}>
            {meta.symbol}
          </span>
          <span
            className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]"
            style={{ color: meta.textColor }}
          >
            {text(meta.label, language)}
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
          style={{ color: PALETTE.textSecondary }}
        >
          {language === 'zh' ? '关闭' : 'Close'}
        </button>
      </div>

      <h3
        className="mt-3 font-serif text-xl font-semibold leading-snug"
        style={{ color: PALETTE.textPrimary }}
      >
        {text(claim.conclusion, language)}
      </h3>

      <p className="mt-3 text-sm leading-6" style={{ color: PALETTE.textSecondary }}>
        {text(claim.reasoning, language)}
      </p>

      {hasEvidence && (
        <section className="mt-4">
          <DetailHeading language={language} en="Evidence" zh="证据" />
          <ul className="mt-2 grid gap-1.5 text-sm">
            {relatedPosts.map((post) => (
              <li key={`post-${post.slug}`}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="underline-offset-4 hover:underline"
                  style={{ color: PALETTE.brassText }}
                >
                  {language === 'zh' ? post.title : post.titleEn ?? post.title}
                </Link>
              </li>
            ))}
            {relatedProjects.map((project) => (
              <li key={`project-${project.slug}`}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="underline-offset-4 hover:underline"
                  style={{ color: PALETTE.brassText }}
                >
                  {language === 'zh' ? project.titleZh ?? project.title : project.title}
                </Link>
              </li>
            ))}
            {claim.evidence.sourceLinks.map((source) => (
              <li key={`source-${source.url}`}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-4 hover:underline"
                  style={{ color: PALETTE.brassText }}
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {claim.evolution && claim.evolution.length > 0 && (
        <section className="mt-4">
          <DetailHeading language={language} en="Evolution" zh="演变" />
          <ul className="mt-2 grid gap-2 text-sm" style={{ color: PALETTE.textSecondary }}>
            {claim.evolution.map((note) => (
              <li key={note.date} className="leading-6">
                <span className="font-semibold" style={{ color: PALETTE.textPrimary }}>
                  {formatAtlasDate(note.date, language)}
                </span>
                {' — '}
                {text(note.summary, language)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-4">
          <DetailHeading language={language} en="Related judgments" zh="相关判断" />
          <ul className="mt-2 grid gap-1.5 text-sm">
            {related.map(({ relation, claim: target }) => (
              <li key={target.slug}>
                <button
                  type="button"
                  onClick={() => onSelectRelated(target.slug)}
                  className="text-left underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
                  style={{ color: PALETTE.textSecondary }}
                >
                  <span
                    className="mr-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em]"
                    style={{ color: PALETTE.green }}
                  >
                    {text(RELATION_LABEL[relation], language)}
                  </span>
                  {text(target.conclusion, language)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

function DetailHeading({
  language,
  en,
  zh,
}: {
  language: 'en' | 'zh'
  en: string
  zh: string
}) {
  return (
    <p
      className="text-xs font-semibold uppercase tracking-[0.16em]"
      style={{ color: PALETTE.brassText }}
    >
      {language === 'zh' ? zh : en}
    </p>
  )
}

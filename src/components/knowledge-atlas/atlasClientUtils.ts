import type {
  AtlasClaimLink,
  AtlasEntry,
  AtlasMergedClaim,
  AtlasPlanet,
  AtlasPlanetSlug,
  AtlasQuestion,
  EpistemicStatus,
  LocaleText,
  PlanetRenderMode,
} from '@/lib/knowledgeAtlasTypes'

import type { AtlasRouteState } from './types'

export function text(value: LocaleText, language: 'en' | 'zh') {
  return value[language] || value.en
}

export function formatAtlasDate(date: string, language: 'en' | 'zh') {
  return new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function buildAtlasHref({
  planetSlug,
  continentSlug,
  entrySlug,
  claimSlug,
  questionSlug,
}: {
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
  claimSlug?: string
  questionSlug?: string
}) {
  if (!planetSlug) {
    return '/knowledge'
  }

  const params = new URLSearchParams()
  params.set('planet', planetSlug)

  if (continentSlug) {
    params.set('continent', continentSlug)
  }

  if (questionSlug) {
    params.set('question', questionSlug)
  }

  if (claimSlug) {
    params.set('claim', claimSlug)
  }

  if (entrySlug) {
    params.set('entry', entrySlug)
  }

  return `/knowledge?${params.toString()}`
}

export function parseAtlasClientState(
  searchParams: URLSearchParams,
  planets: AtlasPlanet[],
  entries: AtlasEntry[],
  claims: AtlasMergedClaim[] = [],
  questions: AtlasQuestion[] = []
): AtlasRouteState {
  const planetParam = searchParams.get('planet')?.trim()

  if (!planetParam) {
    return { mode: 'orbit' }
  }

  const planet = planets.find((candidate) => candidate.slug === planetParam)

  if (!planet) {
    return {
      mode: 'orbit',
      invalidReason: `Unknown planet "${planetParam}".`,
    }
  }

  const requestedContinent = searchParams.get('continent')?.trim()
  const continent =
    planet.continents.find(
      (candidate) => candidate.slug === requestedContinent
    ) ??
    planet.continents.find(
      (candidate) => candidate.slug === planet.defaultContinentSlug
    ) ??
    planet.continents[0]

  const requestedEntry = searchParams.get('entry')?.trim()
  const entry = entries.find(
    (candidate) =>
      candidate.slug === requestedEntry && candidate.planetSlugs.includes(planet.slug)
  )

  // v2: claim detail + question focus. Unknown values are ignored silently (they
  // are optional overlays), so a stale claim link degrades to the plain map.
  const requestedClaim = searchParams.get('claim')?.trim()
  const claim = claims.find(
    (candidate) =>
      candidate.slug === requestedClaim && candidate.planetSlugs.includes(planet.slug)
  )

  const requestedQuestion = searchParams.get('question')?.trim()
  const question = questions.find(
    (candidate) =>
      candidate.slug === requestedQuestion && candidate.planetSlug === planet.slug
  )

  return {
    mode: 'planet',
    planetSlug: planet.slug,
    continentSlug: continent.slug,
    entrySlug: entry?.slug,
    claimSlug: claim?.slug,
    questionSlug: question?.slug,
    invalidReason:
      requestedContinent &&
      !planet.continents.some((candidate) => candidate.slug === requestedContinent)
        ? `Unknown continent "${requestedContinent}".`
        : requestedEntry && !entry
          ? `Unknown entry "${requestedEntry}".`
          : undefined,
  }
}

// ---- v2 claim-layer client helpers (pure; operate on server-merged data) ----

const MIN_CLAIMS_FOR_MAP = 3

export function claimsForPlanet(
  claims: AtlasMergedClaim[],
  planetSlug: AtlasPlanetSlug
): AtlasMergedClaim[] {
  return claims.filter((claim) => claim.planetSlugs.includes(planetSlug))
}

export function homeClaimsForPlanet(
  claims: AtlasMergedClaim[],
  planetSlug: AtlasPlanetSlug
): AtlasMergedClaim[] {
  return claims.filter((claim) => claim.homePlanetSlug === planetSlug)
}

export function questionsForPlanet(
  questions: AtlasQuestion[],
  planetSlug: AtlasPlanetSlug
): AtlasQuestion[] {
  return questions.filter((question) => question.planetSlug === planetSlug)
}

// Mirrors atlasClaims.getPlanetRenderMode for the client, operating on the
// already-published, already-merged claim list passed via props (AX3).
export function planetRenderModeFromData(
  claims: AtlasMergedClaim[],
  questions: AtlasQuestion[],
  planetSlug: AtlasPlanetSlug
): PlanetRenderMode {
  const planetClaims = homeClaimsForPlanet(claims, planetSlug)
  const substantive = planetClaims.filter(
    (claim) => claim.epistemicStatus !== 'open-question'
  )

  if (planetClaims.length >= MIN_CLAIMS_FOR_MAP || substantive.length >= 1) {
    return 'claim-map'
  }

  if (questionsForPlanet(questions, planetSlug).length > 0) {
    return 'under-construction'
  }

  return 'legacy-dashboard'
}

export function filterClaimsByStatus(
  claims: AtlasMergedClaim[],
  status: EpistemicStatus | null
): AtlasMergedClaim[] {
  if (!status) {
    return claims
  }

  return claims.filter((claim) => claim.epistemicStatus === status)
}

export type ResolvedRelatedClaim = {
  relation: AtlasClaimLink['relation']
  claim: AtlasMergedClaim
}

// Resolve a claim's links against the published, merged claim list (props).
// Dangling targets are dropped so the UI never renders a dead relation.
export function resolveRelatedClaimsFromData(
  links: AtlasClaimLink[],
  claims: AtlasMergedClaim[]
): ResolvedRelatedClaim[] {
  const bySlug = new Map(claims.map((claim) => [claim.slug, claim]))

  return links
    .map((link) => {
      const target = bySlug.get(link.toSlug)
      return target ? { relation: link.relation, claim: target } : null
    })
    .filter((value): value is ResolvedRelatedClaim => value !== null)
}

// Four-tier status visual encoding. Colors use the brand palette; the dark
// `textColor` variants are AA-safe for small text on paper (#faf8f1), while the
// `dotColor` decorative fills carry the at-a-glance signal. A symbol backs up
// color so the four tiers stay distinguishable without relying on hue alone.
export const EPISTEMIC_STATUS_META: Record<
  EpistemicStatus,
  { symbol: string; dotColor: string; textColor: string; label: LocaleText }
> = {
  'open-question': {
    symbol: '○',
    dotColor: '#9c6b3f',
    textColor: '#835832',
    label: { en: 'Open question', zh: '开放疑问' },
  },
  tentative: {
    symbol: '◐',
    dotColor: '#b3966c',
    textColor: '#6b5a42',
    label: { en: 'Tentative', zh: '初步判断' },
  },
  confident: {
    symbol: '●',
    dotColor: '#557c55',
    textColor: '#3f5d3f',
    label: { en: 'Confident', zh: '我确信' },
  },
  overturned: {
    symbol: '⊘',
    dotColor: '#9a4a3a',
    textColor: '#7a3a2e',
    label: { en: 'Overturned', zh: '已推翻' },
  },
}

export const EPISTEMIC_STATUS_ORDER: EpistemicStatus[] = [
  'confident',
  'tentative',
  'open-question',
  'overturned',
]

export type ClaimSearchHit = {
  claim: AtlasMergedClaim
  planetSlug: AtlasPlanetSlug
  score: number
}

// Client-side claim search (DM4). Mirrors AtlasSearch's entry scoring but over
// published, merged claims, so the global search box surfaces judgments — not
// only entries. Pure: operates solely on the props-injected claim list. The
// caller (AtlasSearch) merges these hits with entry hits and ranks them together.
export function searchClaims(
  claims: AtlasMergedClaim[],
  normalizedQuery: string
): ClaimSearchHit[] {
  if (!normalizedQuery) {
    return []
  }

  return claims
    .map((claim) => {
      const haystack = [
        claim.conclusion.en,
        claim.conclusion.zh,
        claim.reasoning.en,
        claim.reasoning.zh,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim()

      const score = haystack.includes(normalizedQuery)
        ? haystack.startsWith(normalizedQuery)
          ? 2
          : 1
        : 0

      return { claim, planetSlug: claim.homePlanetSlug, score }
    })
    .filter((hit) => hit.score > 0)
}

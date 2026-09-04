import type {
  AtlasClaimLink,
  AtlasMergedClaim,
  AtlasPlanetSlug,
  AtlasQuestion,
  EpistemicStatus,
  LocaleText,
  PlanetRenderMode,
} from '@/lib/knowledgeAtlasTypes'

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

  return 'orbit-only'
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

// Pure client-side claim search over published, merged claim data. It remains a
// global knowledge helper and has no dependency on a planet-surface page.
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

// Claim merge contract (P0). This module is the SINGLE source of truth for
// turning script-owned claim data + hand-maintained entries into render-ready
// claims. Every consumer (claim map, claim detail, search) goes through
// getClaims() — there are not two record universes. ATLAS_ENTRIES is never
// mutated here; entries are read-only evidence sources referenced by entrySlug.
//
// Dependency direction is one-way: atlasClaims.ts -> knowledgeAtlas.ts. The
// search merge avoids a cycle by INJECTING claims into searchAtlas() rather than
// having knowledgeAtlas.ts import this file.

import { ATLAS_CLAIMS, ATLAS_QUESTIONS } from './atlasClaimsData.ts'
import { getAtlasEntry } from './knowledgeAtlas.ts'
import type {
  AtlasClaim,
  AtlasClaimLink,
  AtlasMergedClaim,
  AtlasPlanetSlug,
  AtlasQuestion,
  EpistemicStatus,
  PlanetRenderMode,
} from './knowledgeAtlasTypes.ts'

// Substantive-content threshold for flipping a planet to a live claim map (AX3):
// at least 3 published claims, OR at least 1 that is past the open-question stage.
// A single open-question claim is NOT enough to call a planet "mapped".
const MIN_CLAIMS_FOR_MAP = 3

// ---- inbox isolation (TC3) ----
// Only published claims are ever exposed to render/search/gate surfaces.
export function getPublishedClaims(claims: AtlasClaim[] = ATLAS_CLAIMS): AtlasClaim[] {
  return claims.filter((claim) => claim.draftState === 'published')
}

// ---- the merge contract (DM4 / P0) ----
// entry base (evidence) + claim overlay, published only, one record per concept.
export function getClaims(claims: AtlasClaim[] = ATLAS_CLAIMS): AtlasMergedClaim[] {
  return getPublishedClaims(claims).map((claim) => {
    const entry = claim.entrySlug ? getAtlasEntry(claim.entrySlug) : null

    return {
      ...claim,
      entry,
      evidence: {
        relatedPostSlugs: entry?.relatedPostSlugs ?? [],
        relatedProjectSlugs: entry?.relatedProjectSlugs ?? [],
        sourceLinks: entry?.sourceLinks ?? [],
      },
    }
  })
}

export function getClaimBySlug(
  slug: string | null | undefined,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): AtlasMergedClaim | null {
  if (!slug) {
    return null
  }

  return getClaims(claims).find((claim) => claim.slug === slug) ?? null
}

export function getClaimsForPlanet(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): AtlasMergedClaim[] {
  return getClaims(claims).filter((claim) => claim.planetSlugs.includes(planetSlug))
}

export function getHomeClaimsForPlanet(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): AtlasMergedClaim[] {
  return getClaims(claims).filter(
    (claim) => claim.homePlanetSlug === planetSlug
  )
}

// The set of entry slugs already represented by a published claim. Used by the
// search merge to drop the covered entry so a concept appears exactly once.
export function getCoveredEntrySlugs(
  claims: AtlasClaim[] = ATLAS_CLAIMS
): Set<string> {
  return new Set(
    getPublishedClaims(claims)
      .map((claim) => claim.entrySlug)
      .filter((slug): slug is string => Boolean(slug))
  )
}

// ---- questions (claimSlugs derived, never stored — DM5) ----
export function getQuestionsForPlanet(
  planetSlug: AtlasPlanetSlug,
  questions: AtlasQuestion[] = ATLAS_QUESTIONS
): AtlasQuestion[] {
  return questions.filter((question) => question.planetSlug === planetSlug)
}

export function getClaimsForQuestion(
  questionSlug: string,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): AtlasMergedClaim[] {
  return getClaims(claims).filter((claim) => claim.homeQuestionSlug === questionSlug)
}

// ---- per-planet gating (AX3 / S3) ----
export function planetHasClaims(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): boolean {
  const planetClaims = getHomeClaimsForPlanet(planetSlug, claims)
  const substantive = planetClaims.filter(
    (claim) => claim.epistemicStatus !== 'open-question'
  )

  return planetClaims.length >= MIN_CLAIMS_FOR_MAP || substantive.length >= 1
}

// Pure render-mode selector (unit-testable, TC5):
//  - claim-map         : enough published claims to show the judgment map
//  - under-construction: questions are planned but content is not ready yet
//  - legacy-dashboard  : not migrated — retain the semantic legacy gate only
export function getPlanetRenderMode(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS,
  questions: AtlasQuestion[] = ATLAS_QUESTIONS
): PlanetRenderMode {
  if (planetHasClaims(planetSlug, claims)) {
    return 'claim-map'
  }

  if (getQuestionsForPlanet(planetSlug, questions).length > 0) {
    return 'under-construction'
  }

  return 'legacy-dashboard'
}

// ---- pure interaction logic (TC5) ----
export function filterClaimsByEpistemicStatus(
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

// Resolve a claim's links to real PUBLISHED claims. Dangling or inbox targets
// are silently dropped (TC3 / no dead links).
export function resolveRelatedClaims(
  claim: Pick<AtlasClaim, 'links'>,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): ResolvedRelatedClaim[] {
  const published = getClaims(claims)
  const bySlug = new Map(published.map((item) => [item.slug, item]))

  return claim.links
    .map((link) => {
      const target = bySlug.get(link.toSlug)
      return target ? { relation: link.relation, claim: target } : null
    })
    .filter((value): value is ResolvedRelatedClaim => value !== null)
}

export { ATLAS_CLAIMS, ATLAS_QUESTIONS }

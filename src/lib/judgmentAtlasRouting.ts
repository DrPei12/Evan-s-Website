import type {
  AtlasMergedClaim,
  AtlasPlanetSlug,
  AtlasQuestion,
} from './knowledgeAtlasTypes.ts'

export function buildJudgmentHref({
  planetSlug,
  claimSlug,
}: {
  planetSlug: AtlasPlanetSlug
  claimSlug?: string
}): string {
  const params = new URLSearchParams({ planet: planetSlug })

  if (claimSlug) {
    params.set('claim', claimSlug)
  }

  return `/knowledge/judgments?${params.toString()}`
}

export type JudgmentAtlasState = {
  planetSlug: AtlasPlanetSlug
  claimSlug?: string
  invalidReason?: string
}

export function parseJudgmentAtlasState(
  input: string | URLSearchParams,
  claims: AtlasMergedClaim[],
  questions: AtlasQuestion[]
): JudgmentAtlasState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const availablePlanets = new Set(
    questions.map((question) => question.planetSlug)
  )
  const requestedPlanet = params.get('planet') as AtlasPlanetSlug | null
  const planetSlug =
    requestedPlanet && availablePlanets.has(requestedPlanet)
      ? requestedPlanet
      : questions[0]?.planetSlug ?? 'rag'
  const requestedClaim = params.get('claim')
  const canResolveClaim = !requestedPlanet || requestedPlanet === planetSlug
  const claim = canResolveClaim
    ? claims.find(
        (candidate) =>
          candidate.slug === requestedClaim &&
          candidate.homePlanetSlug === planetSlug
      )
    : undefined
  const invalidReason =
    requestedPlanet && requestedPlanet !== planetSlug
      ? `Planet ${requestedPlanet} has no owned Judgment Map.`
      : requestedClaim && !claim
        ? `Claim ${requestedClaim} is unavailable for ${planetSlug}.`
        : undefined

  return {
    planetSlug,
    claimSlug: claim?.slug,
    invalidReason,
  }
}

export function serializeJudgmentAtlasState(
  state: Pick<JudgmentAtlasState, 'planetSlug' | 'claimSlug'>
): string {
  return buildJudgmentHref(state)
}

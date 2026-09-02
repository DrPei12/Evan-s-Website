import { getClaimBySlug } from './atlasClaims.ts'
import { buildJudgmentHref } from './judgmentAtlasRouting.ts'
import { getAtlasPlanet } from './knowledgeAtlas.ts'
import { buildSpaceHref } from './knowledge-space/launchIntent.ts'

export type LegacyKnowledgeResolution =
  | { kind: 'redirect'; href: string }
  | { kind: 'orbit'; invalidReason?: string }

type LegacySearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function resolveLegacyKnowledgeRequest(input: LegacySearchParams): LegacyKnowledgeResolution {
  const planetSlug = firstValue(input.planet)
  const claimSlug = firstValue(input.claim)

  if (!planetSlug && !claimSlug) return { kind: 'orbit' }
  if (!planetSlug) return { kind: 'orbit', invalidReason: 'This legacy Atlas link is missing its planet. Use Orbit to choose an arrival.' }

  const planet = getAtlasPlanet(planetSlug)
  if (!planet) return { kind: 'orbit', invalidReason: `Unknown legacy planet “${planetSlug}”. Orbit remains available.` }

  if (claimSlug) {
    const claim = getClaimBySlug(claimSlug)
    if (!claim) return { kind: 'orbit', invalidReason: `Unknown or unpublished claim “${claimSlug}”.` }
    if (claim.homePlanetSlug !== planet.slug) {
      return { kind: 'orbit', invalidReason: `Claim “${claimSlug}” belongs to ${claim.homePlanetSlug}, not ${planet.slug}.` }
    }
    return { kind: 'redirect', href: buildJudgmentHref({ planetSlug: planet.slug, claimSlug: claim.slug }) }
  }

  return {
    kind: 'redirect',
    href: buildSpaceHref({ mode: 'targeted', targetId: planet.slug }),
  }
}

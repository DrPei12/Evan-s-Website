import { getClaimBySlug } from './atlasClaims.ts'
import { getAtlasEntry, getAtlasPlanet } from './knowledgeAtlas.ts'
import { buildKnowledgeWorldEntryHref } from './knowledgeWorldEntryRoutes.ts'
import { buildJudgmentHref } from './knowledgeWorldRoutes.ts'

export type LegacyKnowledgeResolution =
  | { kind: 'redirect'; href: string }
  | { kind: 'orbit'; invalidReason?: string }

type LegacySearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function resolveLegacyKnowledgeRequest(input: LegacySearchParams): LegacyKnowledgeResolution {
  const planetSlug = firstValue(input.planet)
  const continentSlug = firstValue(input.continent)
  const entrySlug = firstValue(input.entry)
  const claimSlug = firstValue(input.claim)

  if (!planetSlug && !continentSlug && !entrySlug && !claimSlug) return { kind: 'orbit' }
  if (!planetSlug) return { kind: 'orbit', invalidReason: 'This legacy Atlas link is missing its planet. Use Orbit to choose a stable world.' }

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

  if (continentSlug && !planet.continents.some((continent) => continent.slug === continentSlug)) {
    return { kind: 'orbit', invalidReason: `Unknown ${planet.title.en} area “${continentSlug}”.` }
  }

  if (entrySlug) {
    const entry = getAtlasEntry(entrySlug)
    if (!entry || entry.visibility !== 'public' || entry.staleness === 'archived') {
      return { kind: 'orbit', invalidReason: `Unknown or unavailable Atlas entry “${entrySlug}”.` }
    }
    if (!entry.planetSlugs.includes(planet.slug)) {
      return { kind: 'orbit', invalidReason: `Entry “${entrySlug}” is not part of ${planet.title.en}.` }
    }
  }

  return {
    kind: 'redirect',
    href: buildKnowledgeWorldEntryHref({
      planetSlug: planet.slug,
      legacyContinentSlug: continentSlug,
      entrySlug,
    }),
  }
}

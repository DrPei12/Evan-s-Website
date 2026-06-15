import type {
  AtlasEntry,
  AtlasPlanet,
  AtlasPlanetSlug,
  LocaleText,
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
}: {
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
}) {
  if (!planetSlug) {
    return '/knowledge'
  }

  const params = new URLSearchParams()
  params.set('planet', planetSlug)

  if (continentSlug) {
    params.set('continent', continentSlug)
  }

  if (entrySlug) {
    params.set('entry', entrySlug)
  }

  return `/knowledge?${params.toString()}`
}

export function parseAtlasClientState(
  searchParams: URLSearchParams,
  planets: AtlasPlanet[],
  entries: AtlasEntry[]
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

  return {
    mode: 'planet',
    planetSlug: planet.slug,
    continentSlug: continent.slug,
    entrySlug: entry?.slug,
    invalidReason:
      requestedContinent &&
      !planet.continents.some((candidate) => candidate.slug === requestedContinent)
        ? `Unknown continent "${requestedContinent}".`
        : requestedEntry && !entry
          ? `Unknown entry "${requestedEntry}".`
          : undefined,
  }
}

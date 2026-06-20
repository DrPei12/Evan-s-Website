import type {
  AtlasEntry,
  AtlasPlanet,
  AtlasPlanetSlug,
  LocaleText,
} from '../../lib/knowledgeAtlasTypes.ts'
import {
  getAtlasWorldScene,
  mapContinentToStopSlug,
} from '../../lib/knowledgeAtlasWorlds.ts'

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
  stop,
  entrySlug,
}: {
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  stop?: string
  entrySlug?: string
}) {
  if (!planetSlug) {
    return '/knowledge'
  }

  const params = new URLSearchParams()
  params.set('planet', planetSlug)

  if (stop) {
    params.set('stop', stop)
  }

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

  // Resolve the scroll-driven world stop, if this planet has a world scene.
  // `stop=` wins; otherwise an old `continent=` link is internally mapped to
  // the stop that surfaces it (no redirect, no URL change). An invalid `stop=`
  // falls back to the first stop and records an invalidReason.
  const scene = getAtlasWorldScene(planet.slug)
  let stopSlug: string | undefined
  let stopInvalidReason: string | undefined

  if (scene && scene.stops.length > 0) {
    const requestedStop = searchParams.get('stop')?.trim()
    const firstStopSlug = scene.stops[0].slug

    if (requestedStop) {
      const matchedStop = scene.stops.find(
        (candidate) => candidate.slug === requestedStop
      )

      if (matchedStop) {
        stopSlug = matchedStop.slug
      } else {
        stopSlug = firstStopSlug
        stopInvalidReason = `Unknown stop "${requestedStop}".`
      }
    } else if (requestedContinent) {
      stopSlug =
        mapContinentToStopSlug(scene, continent.slug) ?? firstStopSlug
    } else {
      stopSlug = firstStopSlug
    }
  }

  const continentInvalidReason =
    requestedContinent &&
    !planet.continents.some((candidate) => candidate.slug === requestedContinent)
      ? `Unknown continent "${requestedContinent}".`
      : undefined

  return {
    mode: 'planet',
    planetSlug: planet.slug,
    continentSlug: continent.slug,
    stopSlug,
    entrySlug: entry?.slug,
    invalidReason:
      stopInvalidReason ??
      continentInvalidReason ??
      (requestedEntry && !entry ? `Unknown entry "${requestedEntry}".` : undefined),
  }
}

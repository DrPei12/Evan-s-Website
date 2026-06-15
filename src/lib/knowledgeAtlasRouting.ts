import {
  getAtlasContinent,
  getAtlasEntry,
  getAtlasPlanet,
} from './knowledgeAtlas.ts'
import type { AtlasPlanetSlug } from './knowledgeAtlasTypes.ts'

export type AtlasRouteState =
  | {
      mode: 'orbit'
      invalidReason?: string
    }
  | {
      mode: 'planet'
      planetSlug: AtlasPlanetSlug
      continentSlug: string
      entrySlug?: string
      invalidReason?: string
    }

export type AtlasRouteInput =
  | URLSearchParams
  | string
  | Record<string, string | string[] | undefined | null>

function getParam(input: AtlasRouteInput, key: string) {
  if (typeof input === 'string') {
    return new URLSearchParams(input.startsWith('?') ? input.slice(1) : input).get(
      key
    )
  }

  if (input instanceof URLSearchParams) {
    return input.get(key)
  }

  const value = input[key]

  if (Array.isArray(value)) {
    return value[0] ?? null
  }

  return value ?? null
}

function normalizeParam(value: string | null) {
  const normalized = value?.trim()

  return normalized ? normalized : null
}

export function parseAtlasRouteState(input: AtlasRouteInput): AtlasRouteState {
  const planetParam = normalizeParam(getParam(input, 'planet'))

  if (!planetParam) {
    return { mode: 'orbit' }
  }

  const planet = getAtlasPlanet(planetParam)

  if (!planet) {
    return {
      mode: 'orbit',
      invalidReason: `Unknown planet "${planetParam}".`,
    }
  }

  const requestedContinent = normalizeParam(getParam(input, 'continent'))
  const continent =
    requestedContinent && getAtlasContinent(planet.slug, requestedContinent)
      ? getAtlasContinent(planet.slug, requestedContinent)
      : getAtlasContinent(planet.slug, planet.defaultContinentSlug)

  const requestedEntry = normalizeParam(getParam(input, 'entry'))
  const entry =
    requestedEntry && getAtlasEntry(requestedEntry)?.planetSlugs.includes(planet.slug)
      ? getAtlasEntry(requestedEntry)
      : null

  return {
    mode: 'planet',
    planetSlug: planet.slug,
    continentSlug: continent?.slug ?? planet.defaultContinentSlug,
    entrySlug: entry?.slug,
    invalidReason:
      requestedContinent && !getAtlasContinent(planet.slug, requestedContinent)
        ? `Unknown continent "${requestedContinent}" for ${planet.slug}.`
        : requestedEntry && !entry
          ? `Unknown entry "${requestedEntry}" for ${planet.slug}.`
          : undefined,
  }
}

export function serializeAtlasRouteState(state: AtlasRouteState) {
  if (state.mode === 'orbit') {
    return ''
  }

  const params = new URLSearchParams()
  params.set('planet', state.planetSlug)
  params.set('continent', state.continentSlug)

  if (state.entrySlug) {
    params.set('entry', state.entrySlug)
  }

  return `?${params.toString()}`
}

export function buildAtlasHref(state: AtlasRouteState) {
  const query = serializeAtlasRouteState(state)

  return `/knowledge${query}`
}

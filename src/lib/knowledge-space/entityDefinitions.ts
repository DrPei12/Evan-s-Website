import type { AtlasPlanetSlug } from '../knowledgeAtlasTypes.ts'

export const SPACE_PLANET_IDS = [
  'ai-research',
  'ai-agents',
  'rag',
  'developer-tools',
  'product-judgment',
  'personal-systems',
] as const satisfies readonly AtlasPlanetSlug[]

export type SpacePlanetId = (typeof SPACE_PLANET_IDS)[number]

export const NAVIGATION_STATION_ID = 'atlas-navigation-station' as const

export const SPACE_ENTITY_IDS = [
  ...SPACE_PLANET_IDS,
  NAVIGATION_STATION_ID,
] as const

export type SpaceEntityId = (typeof SPACE_ENTITY_IDS)[number]

const planetIds = new Set<string>(SPACE_PLANET_IDS)

export function isSpacePlanetId(
  value: string | null | undefined
): value is SpacePlanetId {
  return typeof value === 'string' && planetIds.has(value)
}

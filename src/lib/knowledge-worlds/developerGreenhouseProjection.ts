import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  GREENHOUSE_PLANTS,
  GREENHOUSE_ZONES,
  type ResolvedGreenhousePlant,
} from './developerGreenhouseData.ts'

export function getDeveloperGreenhouseProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('developer-tools').map((entry) => [entry.slug, entry])
  )
  const plants: ResolvedGreenhousePlant[] = GREENHOUSE_PLANTS.map((plant) => {
    const entry = entryBySlug.get(plant.entrySlug)
    if (!entry) {
      throw new Error(`Missing Developer Tools entry ${plant.entrySlug}`)
    }
    return { ...plant, entry }
  })
  return { zones: GREENHOUSE_ZONES, plants }
}

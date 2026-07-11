import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERIES,
  type ResolvedMuseumExhibit,
} from './productMuseumData.ts'

export function getProductMuseumProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('product-judgment').map((entry) => [entry.slug, entry])
  )
  const exhibits: ResolvedMuseumExhibit[] = MUSEUM_EXHIBITS.map((exhibit) => {
    const entry = entryBySlug.get(exhibit.entrySlug)
    if (!entry) throw new Error(`Missing Product Judgment entry ${exhibit.entrySlug}`)
    return { ...exhibit, entry }
  })
  return { galleries: MUSEUM_GALLERIES, exhibits }
}

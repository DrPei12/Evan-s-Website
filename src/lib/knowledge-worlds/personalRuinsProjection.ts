import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  PERSONAL_DEPTHS,
  PERSONAL_MEMORY_NODES,
  type ResolvedPersonalMemoryNode,
} from './personalRuinsData.ts'

export function getPersonalRuinsProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('personal-systems').map((entry) => [entry.slug, entry])
  )
  const memories: ResolvedPersonalMemoryNode[] = PERSONAL_MEMORY_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) throw new Error(`Missing Personal Systems entry ${node.entrySlug}`)
    return { ...node, entry }
  })
  return { depths: PERSONAL_DEPTHS, memories }
}

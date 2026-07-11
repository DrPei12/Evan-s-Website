import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  ATRIUM_NODES,
  ATRIUM_STOPS,
  type ResolvedAtriumNode,
} from './libraryAtriumData.ts'

export function getLibraryAtriumProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('rag').map((entry) => [entry.slug, entry])
  )
  const nodes: ResolvedAtriumNode[] = ATRIUM_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) {
      throw new Error(`Missing RAG entry ${node.entrySlug}`)
    }
    return { ...node, entry }
  })

  return { stops: ATRIUM_STOPS, nodes }
}

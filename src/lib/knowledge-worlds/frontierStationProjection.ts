import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  FRONTIER_DECKS,
  FRONTIER_SIGNAL_NODES,
  type ResolvedFrontierSignalNode,
} from './frontierStationData.ts'

export function getFrontierStationProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('ai-research').map((entry) => [entry.slug, entry])
  )
  const nodes: ResolvedFrontierSignalNode[] = FRONTIER_SIGNAL_NODES.map(
    (node) => {
      const entry = entryBySlug.get(node.entrySlug)
      if (!entry) {
        throw new Error(`Missing AI Research entry ${node.entrySlug}`)
      }
      return { ...node, entry }
    }
  )

  return { decks: FRONTIER_DECKS, nodes }
}

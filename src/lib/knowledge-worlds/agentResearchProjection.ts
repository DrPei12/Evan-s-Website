import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import {
  AGENT_LABS,
  AGENT_TRACE_NODES,
  type ResolvedAgentTraceNode,
} from './agentResearchData.ts'

export function getAgentResearchProjection() {
  const entries = getEntriesForPlanet('ai-agents')
  const entryBySlug = new Map(entries.map((entry) => [entry.slug, entry]))
  const nodes: ResolvedAgentTraceNode[] = AGENT_TRACE_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) {
      throw new Error(`Missing AI Agents entry ${node.entrySlug}`)
    }
    return { ...node, entry }
  })

  return { labs: AGENT_LABS, nodes }
}

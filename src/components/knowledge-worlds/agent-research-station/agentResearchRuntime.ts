import type { AtlasStatus } from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  AgentLabSlug,
  AgentTraceNode,
  ResolvedAgentTraceNode,
} from '../../../lib/knowledge-worlds/agentResearchData.ts'

export type AgentResearchPresentation = 'scene' | 'terminal' | 'recovery'

export function selectAgentResearchPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): AgentResearchPresentation {
  if (input.webglUnavailable) {
    return 'recovery'
  }
  if (input.compact || input.reducedMotion) {
    return 'terminal'
  }
  return 'scene'
}

export function filterAgentResearchNodes(
  nodes: ResolvedAgentTraceNode[],
  filters: {
    query?: string
    labSlug?: AgentLabSlug | 'all'
    rig?: AgentTraceNode['rig'] | 'all'
    status?: AtlasStatus | 'all'
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return nodes.filter(({ entry, labSlug, rig }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
      rig,
    ]
      .join(' ')
      .toLocaleLowerCase()
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.labSlug ||
        filters.labSlug === 'all' ||
        labSlug === filters.labSlug) &&
      (!filters.rig || filters.rig === 'all' || rig === filters.rig) &&
      (!filters.status ||
        filters.status === 'all' ||
        entry.status === filters.status)
    )
  })
}

type Disposable = { dispose: () => void }

export function disposeAgentResearchResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

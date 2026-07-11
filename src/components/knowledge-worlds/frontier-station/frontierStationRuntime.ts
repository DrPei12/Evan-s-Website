import type {
  AtlasStatus,
  SignalPriority,
} from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  FrontierDeckSlug,
  ResolvedFrontierSignalNode,
} from '../../../lib/knowledge-worlds/frontierStationData.ts'

export type FrontierStationPresentation =
  | 'scene'
  | 'radar'
  | 'recovery-radar'

export type FrontierRadarFilters = {
  query?: string
  deckSlug?: FrontierDeckSlug | 'all'
  status?: AtlasStatus | 'all'
  priority?: SignalPriority | 'all'
  updatedAfter?: string
}

export function filterFrontierSignals(
  nodes: ResolvedFrontierSignalNode[],
  filters: FrontierRadarFilters
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return nodes.filter(({ deckSlug, entry }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
    ]
      .join(' ')
      .toLocaleLowerCase()

    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.deckSlug ||
        filters.deckSlug === 'all' ||
        deckSlug === filters.deckSlug) &&
      (!filters.status ||
        filters.status === 'all' ||
        entry.status === filters.status) &&
      (!filters.priority ||
        filters.priority === 'all' ||
        entry.priority === filters.priority) &&
      (!filters.updatedAfter || entry.lastUpdated >= filters.updatedAfter)
    )
  })
}

export function selectFrontierStationPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): FrontierStationPresentation {
  if (input.webglUnavailable) {
    return 'recovery-radar'
  }
  if (input.compact || input.reducedMotion) {
    return 'radar'
  }
  return 'scene'
}

type Disposable = { dispose: () => void }

export function disposeFrontierStationResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

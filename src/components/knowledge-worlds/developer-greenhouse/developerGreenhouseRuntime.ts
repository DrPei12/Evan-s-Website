import type {
  AtlasEntryType,
  AtlasStaleness,
  AtlasStatus,
} from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  GreenhouseZoneSlug,
  ResolvedGreenhousePlant,
} from '../../../lib/knowledge-worlds/developerGreenhouseData.ts'

export type GreenhouseGrowth =
  | 'seed'
  | 'graft'
  | 'growing'
  | 'canopy'
  | 'stressed'
export type GreenhouseHealth =
  | 'healthy'
  | 'inspect'
  | 'stressed'
  | 'dormant'
export type DeveloperGreenhousePresentation =
  | 'scene'
  | 'field-guide'
  | 'recovery-guide'

export function greenhouseGrowthForStatus(
  status: AtlasStatus
): GreenhouseGrowth {
  switch (status) {
    case 'observing':
    case 'draft':
      return 'seed'
    case 'working-hypothesis':
      return 'graft'
    case 'in-practice':
    case 'revised':
      return 'growing'
    case 'verified':
      return 'canopy'
    case 'needs-review':
      return 'stressed'
  }
}

export function greenhouseHealthForStaleness(
  staleness: AtlasStaleness
): GreenhouseHealth {
  const healthByStaleness: Record<AtlasStaleness, GreenhouseHealth> = {
    fresh: 'healthy',
    'needs-review': 'inspect',
    stale: 'stressed',
    archived: 'dormant',
  }
  return healthByStaleness[staleness]
}

export function selectDeveloperGreenhousePresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): DeveloperGreenhousePresentation {
  if (input.webglUnavailable) {
    return 'recovery-guide'
  }
  if (input.compact || input.reducedMotion) {
    return 'field-guide'
  }
  return 'scene'
}

export function filterGreenhousePlants(
  plants: ResolvedGreenhousePlant[],
  filters: {
    query?: string
    zoneSlug?: GreenhouseZoneSlug | 'all'
    growth?: GreenhouseGrowth | 'all'
    health?: GreenhouseHealth | 'all'
    entryType?: AtlasEntryType | 'all'
    status?: AtlasStatus | 'all'
    hasProjectEvidence?: boolean | 'all'
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return plants.filter(({ entry, specimen, zoneSlug }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
      specimen,
    ]
      .join(' ')
      .toLocaleLowerCase()
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.zoneSlug ||
        filters.zoneSlug === 'all' ||
        zoneSlug === filters.zoneSlug) &&
      (!filters.growth ||
        filters.growth === 'all' ||
        greenhouseGrowthForStatus(entry.status) === filters.growth) &&
      (!filters.health ||
        filters.health === 'all' ||
        greenhouseHealthForStaleness(entry.staleness) === filters.health) &&
      (!filters.entryType ||
        filters.entryType === 'all' ||
        entry.type === filters.entryType) &&
      (!filters.status ||
        filters.status === 'all' ||
        entry.status === filters.status) &&
      (filters.hasProjectEvidence === undefined ||
        filters.hasProjectEvidence === 'all' ||
        (entry.relatedProjectSlugs.length > 0) ===
          filters.hasProjectEvidence)
    )
  })
}

type Disposable = { dispose: () => void }

export function disposeDeveloperGreenhouseResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

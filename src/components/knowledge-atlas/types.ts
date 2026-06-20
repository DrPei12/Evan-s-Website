import type { BlogPostSummary } from '@/lib/blog'
import type {
  AtlasRecentUpdate,
  AtlasIndexPlanetGroup,
  AtlasEntry,
  AtlasLabelMap,
  AtlasPlanet,
  AtlasPlanetSlug,
  AtlasStatus,
  AtlasStaleness,
  AtlasEntryType,
  SignalPriority,
} from '@/lib/knowledgeAtlasTypes'
import type {
  AtlasCrossDomainConnection,
  AtlasOrbitLayout,
  AtlasVisualEncoding,
  AtlasVisualMetrics,
} from '@/lib/knowledgeAtlasVisuals'
import type { ProjectSummary } from '@/lib/projects'

export type AtlasLocale = 'en' | 'zh'

export type AtlasVisualDatum = {
  planet: AtlasPlanet
  metrics: AtlasVisualMetrics
  encoding: AtlasVisualEncoding
  layout: AtlasOrbitLayout
}

export type { AtlasCrossDomainConnection }

export type AtlasUiLabels = {
  orbit: {
    title: { en: string; zh: string }
    subtitle: { en: string; zh: string }
    core: { en: string; zh: string }
  }
  legend: Array<{
    key: string
    label: { en: string; zh: string }
  }>
}

export type AtlasLabels = {
  status: AtlasLabelMap<AtlasStatus>
  staleness: AtlasLabelMap<AtlasStaleness>
  priority: AtlasLabelMap<SignalPriority>
  entryType: AtlasLabelMap<AtlasEntryType>
  ui: AtlasUiLabels
}

export type AtlasRouteState =
  | { mode: 'orbit'; invalidReason?: string }
  | {
      mode: 'planet'
      planetSlug: AtlasPlanetSlug
      continentSlug: string
      stopSlug?: string
      entrySlug?: string
      invalidReason?: string
    }

export type KnowledgeAtlasPageProps = {
  planets: AtlasPlanet[]
  entries: AtlasEntry[]
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  recentUpdates: AtlasRecentUpdate[]
  indexGroups: AtlasIndexPlanetGroup[]
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}

export type AtlasNavigationTarget = {
  planetSlug: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
}

import type { BlogPostSummary } from '@/lib/blog'
import type {
  AtlasRecentUpdate,
  AtlasIndexPlanetGroup,
  AtlasEntry,
  AtlasLabelMap,
  AtlasMergedClaim,
  AtlasPlanet,
  AtlasPlanetSlug,
  AtlasQuestion,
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
      entrySlug?: string
      // v2: `claim=` opens a claim detail; `question=` focuses a partition.
      // `continent=` stays valid as a legacy alias (old links never break).
      claimSlug?: string
      questionSlug?: string
      invalidReason?: string
    }

export type KnowledgeAtlasPageProps = {
  initialWarning?: string
  planets: AtlasPlanet[]
  entries: AtlasEntry[]
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  recentUpdates: AtlasRecentUpdate[]
  indexGroups: AtlasIndexPlanetGroup[]
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  // v2 claim layer (published, already merged with entry-derived evidence on the
  // server). The client never imports atlasClaims (it links to fs); it receives
  // these and uses pure helpers in atlasClientUtils to gate/filter.
  claims: AtlasMergedClaim[]
  questions: AtlasQuestion[]
}

export type AtlasNavigationTarget = {
  planetSlug: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
}

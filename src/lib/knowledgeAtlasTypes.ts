export type LocaleText = {
  en: string
  zh: string
}

export type AtlasPlanetSlug =
  | 'ai-research'
  | 'ai-agents'
  | 'rag'
  | 'developer-tools'
  | 'product-judgment'
  | 'personal-systems'

export type AtlasStatus =
  | 'observing'
  | 'working-hypothesis'
  | 'in-practice'
  | 'verified'
  | 'revised'
  | 'draft'
  | 'needs-review'

export type AtlasStaleness = 'fresh' | 'needs-review' | 'stale' | 'archived'

export type AtlasVisibility = 'public' | 'internal' | 'deferred'

export type SignalPriority =
  | 'major'
  | 'industry-reference'
  | 'discussion-worthy'

export type AtlasEntryType =
  | 'signal'
  | 'thesis'
  | 'explainer'
  | 'case-study'
  | 'project-evidence'
  | 'practice-note'
  | 'open-question'
  | 'revision'
  | 'resource'
  | 'tool-evaluation'

export type AtlasSourceType =
  | 'official'
  | 'paper'
  | 'repo'
  | 'article'
  | 'interview'
  | 'internal'

export type AtlasSourceLink = {
  title: string
  url: string
  sourceType: AtlasSourceType
}

export type AtlasRevisionNote = {
  date: string
  summary: LocaleText
  reason: LocaleText
  evidenceLinks: string[]
  previousStatus?: AtlasStatus
  nextStatus?: AtlasStatus
}

export type AtlasContinent = {
  slug: string
  title: LocaleText
  description: LocaleText
}

export type AtlasPlanet = {
  slug: AtlasPlanetSlug
  title: LocaleText
  shortTitle: LocaleText
  description: LocaleText
  defaultContinentSlug: string
  continents: AtlasContinent[]
  visualSeed: {
    color: string
    accent: string
    orbitRank: number
  }
}

export type AtlasEntry = {
  slug: string
  type: AtlasEntryType
  title: LocaleText
  summary: LocaleText
  judgment?: LocaleText
  status: AtlasStatus
  staleness: AtlasStaleness
  visibility: AtlasVisibility
  priority?: SignalPriority
  planetSlugs: AtlasPlanetSlug[]
  continentSlugs: string[]
  relatedPostSlugs: string[]
  relatedProjectSlugs: string[]
  sourceLinks: AtlasSourceLink[]
  createdAt: string
  lastUpdated: string
  lastReviewed?: string
  nextReviewDue?: string
  revisionNotes?: AtlasRevisionNote[]
  placeholder?: boolean
}

export type AtlasLabelMap<T extends string> = Record<T, LocaleText>

export type AtlasSearchResultType = 'planet' | 'continent' | 'entry'

export type AtlasSearchResult = {
  type: AtlasSearchResultType
  slug: string
  title: LocaleText
  summary: LocaleText
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
  href: string
  score: number
}

export type AtlasRecentUpdate = {
  type: 'entry' | 'post' | 'project' | 'revision'
  slug: string
  title: LocaleText
  summary: LocaleText
  date: string
  href: string
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
}

export type AtlasIndexContinentGroup = AtlasContinent & {
  entries: AtlasEntry[]
}

export type AtlasIndexPlanetGroup = AtlasPlanet & {
  continentGroups: AtlasIndexContinentGroup[]
}

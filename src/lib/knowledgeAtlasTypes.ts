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

export type AtlasSearchResultType = 'planet' | 'continent' | 'entry' | 'claim'

export type AtlasSearchResult = {
  type: AtlasSearchResultType
  slug: string
  title: LocaleText
  summary: LocaleText
  planetSlug?: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
  claimSlug?: string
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

export type AtlasRouteState =
  | { mode: 'orbit'; invalidReason?: string }
  | {
      mode: 'planet'
      planetSlug: AtlasPlanetSlug
      continentSlug: string
      entrySlug?: string
      invalidReason?: string
    }

export type AtlasNavigationTarget = {
  planetSlug: AtlasPlanetSlug
  continentSlug?: string
  entrySlug?: string
}

// ---- v2 Claim ontology (判断地图 / claim-as-atom) ----

export type EpistemicStatus =
  | 'open-question'
  | 'tentative'
  | 'confident'
  | 'overturned'

export const EPISTEMIC_STATUSES: readonly EpistemicStatus[] = [
  'open-question',
  'tentative',
  'confident',
  'overturned',
] as const

export type ClaimDraftState = 'inbox' | 'published'

export type ClaimOrigin = 'authored' | 'extracted'

export type ClaimRelationType = 'supports' | 'refutes' | 'derives'

export type AtlasClaimLink = {
  toSlug: string
  relation: ClaimRelationType
}

export type AtlasQuestion = {
  slug: string
  planetSlug: AtlasPlanetSlug
  title: LocaleText
  intro: LocaleText
}

export type AtlasClaim = {
  slug: string
  conclusion: LocaleText
  epistemicStatus: EpistemicStatus
  reasoning: LocaleText
  entrySlug?: string
  planetSlugs: AtlasPlanetSlug[]
  homePlanetSlug: AtlasPlanetSlug
  homeQuestionSlug: string
  links: AtlasClaimLink[]
  origin: ClaimOrigin
  draftState: ClaimDraftState
  reviewedAt?: string
  createdAt: string
  lastUpdated: string
  evolution?: AtlasRevisionNote[]
}

export type AtlasEvidence = {
  relatedPostSlugs: string[]
  relatedProjectSlugs: string[]
  sourceLinks: AtlasSourceLink[]
}

export type AtlasMergedClaim = AtlasClaim & {
  entry: AtlasEntry | null
  evidence: AtlasEvidence
}

export type PlanetRenderMode = 'claim-map' | 'under-construction' | 'legacy-dashboard'

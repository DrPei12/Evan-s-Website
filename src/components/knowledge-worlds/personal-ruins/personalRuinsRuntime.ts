import {
  PERSONAL_DEPTHS,
  type PersonalDepthSlug,
  type PersonalMemoryNode,
  type ResolvedPersonalMemoryNode,
} from '../../../lib/knowledge-worlds/personalRuinsData.ts'
import type {
  AtlasEntryType,
  AtlasStatus,
} from '../../../lib/knowledgeAtlasTypes.ts'

export type PersonalRuinsPresentation = 'scene' | 'sonar' | 'recovery-sonar'

export function cameraYForPersonalDepth(depthSlug: PersonalDepthSlug) {
  const depth = PERSONAL_DEPTHS.find((candidate) => candidate.slug === depthSlug)
  return 6 - (depth?.meters ?? 0) * 0.08
}

export function filterPersonalMemories(
  memories: ResolvedPersonalMemoryNode[],
  filters: {
    query?: string
    depthSlug?: PersonalDepthSlug | 'all'
    form?: PersonalMemoryNode['form'] | 'all'
    entryType?: AtlasEntryType | 'all'
    status?: AtlasStatus | 'all'
    revisionState?: 'all' | 'revised' | 'unrevised'
    createdBefore?: string
    updatedAfter?: string
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return memories.filter(({ entry, form, depthSlug }) => {
    const searchable = [entry.slug, entry.title.en, entry.title.zh, entry.summary.en, entry.summary.zh, form]
      .join(' ')
      .toLocaleLowerCase()
    const revised = (entry.revisionNotes?.length ?? 0) > 0 || entry.status === 'revised'
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.depthSlug || filters.depthSlug === 'all' || depthSlug === filters.depthSlug) &&
      (!filters.form || filters.form === 'all' || form === filters.form) &&
      (!filters.entryType || filters.entryType === 'all' || entry.type === filters.entryType) &&
      (!filters.status || filters.status === 'all' || entry.status === filters.status) &&
      (!filters.revisionState || filters.revisionState === 'all' ||
        (filters.revisionState === 'revised') === revised) &&
      (!filters.createdBefore || entry.createdAt <= filters.createdBefore) &&
      (!filters.updatedAfter || entry.lastUpdated >= filters.updatedAfter)
    )
  })
}

export function selectPersonalRuinsPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): PersonalRuinsPresentation {
  if (input.webglUnavailable) return 'recovery-sonar'
  if (input.compact || input.reducedMotion) return 'sonar'
  return 'scene'
}

type Disposable = { dispose: () => void }

export function disposePersonalRuinsResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

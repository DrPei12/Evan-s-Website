import type {
  AtlasSourceType,
  AtlasStatus,
} from '../../../lib/knowledgeAtlasTypes.ts'
import {
  ATRIUM_STOPS,
  type AtriumNode,
  type AtriumStopSlug,
  type ResolvedAtriumNode,
} from '../../../lib/knowledge-worlds/libraryAtriumData.ts'

export type LibraryAtriumPresentation =
  | 'scene'
  | 'floor-plan'
  | 'catalog-recovery'

export type LibraryCatalogFilters = {
  query?: string
  stopSlug?: AtriumStopSlug | 'all'
  status?: AtlasStatus | 'all'
  sourceType?: AtlasSourceType | 'all'
  form?: AtriumNode['form'] | 'all'
  reviewState?: 'all' | 'reviewed' | 'unreviewed' | 'due'
  asOf: string
}

function normalizeCatalogText(value: string) {
  return value
    .toLocaleLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function atriumCameraZForStop(stopSlug: AtriumStopSlug) {
  const stop = ATRIUM_STOPS.find((candidate) => candidate.slug === stopSlug)
  if (!stop) {
    return 8
  }
  return 8 - stop.order * 6
}

export function interpolateAtriumCamera(
  fromZ: number,
  toZ: number,
  progress: number
) {
  const clamped = Math.min(1, Math.max(0, progress))
  return fromZ + (toZ - fromZ) * clamped
}

export function shouldSyncAtriumStop(input: {
  currentStopSlug: AtriumStopSlug
  observedStopSlug: AtriumStopSlug
  observerSuppressed: boolean
  nodeOpen: boolean
}) {
  return (
    !input.observerSuppressed &&
    !input.nodeOpen &&
    input.observedStopSlug !== input.currentStopSlug
  )
}

export function scrollAtriumTargetImmediately(
  target: {
    scrollIntoView(options: { block: 'center'; behavior: 'auto' }): void
  },
  scrollRoot: { style: { scrollBehavior: string } }
) {
  const previousBehavior = scrollRoot.style.scrollBehavior
  scrollRoot.style.scrollBehavior = 'auto'
  try {
    target.scrollIntoView({ block: 'center', behavior: 'auto' })
  } finally {
    scrollRoot.style.scrollBehavior = previousBehavior
  }
}

export function filterLibraryAtriumNodes(
  nodes: ResolvedAtriumNode[],
  filters: LibraryCatalogFilters
) {
  const needle = normalizeCatalogText(filters.query ?? '')

  return nodes.filter(({ entry, form, stopSlug }) => {
    const searchable = normalizeCatalogText(
      [
        entry.slug,
        entry.title.en,
        entry.title.zh,
        entry.summary.en,
        entry.summary.zh,
        form,
        ...entry.sourceLinks.map((source) => source.title),
      ].join(' ')
    )
    const reviewState = filters.reviewState ?? 'all'
    const reviewMatches =
      reviewState === 'all' ||
      (reviewState === 'reviewed' && Boolean(entry.lastReviewed)) ||
      (reviewState === 'unreviewed' && !entry.lastReviewed) ||
      (reviewState === 'due' &&
        Boolean(entry.nextReviewDue) &&
        entry.nextReviewDue! <= filters.asOf)

    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.stopSlug ||
        filters.stopSlug === 'all' ||
        stopSlug === filters.stopSlug) &&
      (!filters.status ||
        filters.status === 'all' ||
        entry.status === filters.status) &&
      (!filters.sourceType ||
        filters.sourceType === 'all' ||
        entry.sourceLinks.some(
          (source) => source.sourceType === filters.sourceType
        )) &&
      (!filters.form || filters.form === 'all' || form === filters.form) &&
      reviewMatches
    )
  })
}

export function selectLibraryAtriumPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): LibraryAtriumPresentation {
  if (input.webglUnavailable) {
    return 'catalog-recovery'
  }
  if (input.compact || input.reducedMotion) {
    return 'floor-plan'
  }
  return 'scene'
}

type Disposable = { dispose: () => void }

export function disposeLibraryAtriumResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

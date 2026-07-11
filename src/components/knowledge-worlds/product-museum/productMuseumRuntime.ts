import type { AtlasStatus } from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  MuseumComparisonGroup,
  MuseumExhibit,
  MuseumGallerySlug,
  ResolvedMuseumExhibit,
} from '../../../lib/knowledge-worlds/productMuseumData.ts'

export type ProductMuseumPresentation =
  | 'scene'
  | 'directory'
  | 'recovery-directory'

export function getComparableMuseumExhibits(
  exhibits: ResolvedMuseumExhibit[],
  exhibitId: string
) {
  const active = exhibits.find((item) => item.id === exhibitId)
  if (!active) return []
  return exhibits.filter(
    (item) =>
      item.id !== active.id &&
      item.entrySlug !== active.entrySlug &&
      item.comparisonGroup === active.comparisonGroup
  )
}

export function filterMuseumExhibits(
  exhibits: ResolvedMuseumExhibit[],
  filters: {
    query?: string
    gallerySlug?: MuseumGallerySlug | 'all'
    form?: MuseumExhibit['form'] | 'all'
    comparisonGroup?: MuseumComparisonGroup | 'all'
    status?: AtlasStatus | 'all'
    revisionState?: 'all' | 'revised' | 'unrevised'
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return exhibits.filter(({ entry, form, comparisonGroup, gallerySlug }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
      form,
      comparisonGroup,
    ]
      .join(' ')
      .toLocaleLowerCase()
    const revised =
      (entry.revisionNotes?.length ?? 0) > 0 || entry.status === 'revised'
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.gallerySlug ||
        filters.gallerySlug === 'all' ||
        gallerySlug === filters.gallerySlug) &&
      (!filters.form || filters.form === 'all' || form === filters.form) &&
      (!filters.comparisonGroup ||
        filters.comparisonGroup === 'all' ||
        comparisonGroup === filters.comparisonGroup) &&
      (!filters.status ||
        filters.status === 'all' ||
        entry.status === filters.status) &&
      (!filters.revisionState ||
        filters.revisionState === 'all' ||
        (filters.revisionState === 'revised') === revised)
    )
  })
}

export function selectProductMuseumPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): ProductMuseumPresentation {
  if (input.webglUnavailable) return 'recovery-directory'
  if (input.compact || input.reducedMotion) return 'directory'
  return 'scene'
}

type Disposable = { dispose: () => void }
export function disposeProductMuseumResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}

import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERIES,
  type MuseumGallerySlug,
} from '../../../lib/knowledge-worlds/productMuseumData.ts'

export type ProductMuseumState = {
  gallerySlug: MuseumGallerySlug
  exhibitSlug?: string
  invalidReason?: string
}

export function parseProductMuseumState(
  input: string | URLSearchParams
): ProductMuseumState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const requestedGallery = params.get('gallery')?.trim()
  const requestedExhibit = params.get('exhibit')?.trim()
  const gallery = MUSEUM_GALLERIES.find(
    (item) => item.slug === requestedGallery
  )
  if (requestedGallery && !gallery) {
    return {
      gallerySlug: 'orientation-hall',
      invalidReason: `Unknown museum gallery ${requestedGallery}.`,
    }
  }
  const gallerySlug = gallery?.slug ?? 'orientation-hall'
  if (!requestedExhibit) {
    return { gallerySlug, invalidReason: undefined }
  }
  const exhibit = MUSEUM_EXHIBITS.find(
    (item) =>
      item.gallerySlug === gallerySlug && item.entrySlug === requestedExhibit
  )
  return exhibit
    ? {
        gallerySlug,
        exhibitSlug: exhibit.entrySlug,
        invalidReason: undefined,
      }
    : {
        gallerySlug,
        invalidReason: `Exhibit ${requestedExhibit} is not available in ${gallerySlug}.`,
      }
}

export function serializeProductMuseumState(
  state: Pick<ProductMuseumState, 'gallerySlug' | 'exhibitSlug'>
) {
  const params = new URLSearchParams({ gallery: state.gallerySlug })
  if (state.exhibitSlug) params.set('exhibit', state.exhibitSlug)
  return `/knowledge/product-judgment?${params.toString()}`
}

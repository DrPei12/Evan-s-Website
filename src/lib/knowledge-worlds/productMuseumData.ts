import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type MuseumGallerySlug =
  | 'orientation-hall'
  | 'case-gallery'
  | 'user-problems-wing'
  | 'framework-cabinet'
  | 'feature-studio'
  | 'retrospective-archive'

export type MuseumGallery = {
  slug: MuseumGallerySlug
  title: LocaleText
  routeOrder: number
  legacyContinentSlugs: string[]
}

export type MuseumComparisonGroup =
  | 'market-product'
  | 'decision-system'
  | 'retrospective'

export type MuseumExhibit = {
  id: string
  gallerySlug: MuseumGallerySlug
  entrySlug: string
  form:
    | 'orientation-map'
    | 'case-plaque'
    | 'problem-study'
    | 'framework-drawer'
    | 'prototype'
    | 'retrospective-record'
  comparisonGroup: MuseumComparisonGroup
  position: readonly [number, number, number]
}

export const MUSEUM_GALLERIES: MuseumGallery[] = [
  { slug: 'orientation-hall', title: { en: 'Orientation Hall', zh: '导览大厅' }, routeOrder: 0, legacyContinentSlugs: ['pm-skill-stack'] },
  { slug: 'case-gallery', title: { en: 'Case Gallery', zh: '案例展厅' }, routeOrder: 1, legacyContinentSlugs: ['ai-product-case-studies', 'growth-monetization-observations'] },
  { slug: 'user-problems-wing', title: { en: 'User Problems Wing', zh: '用户问题展翼' }, routeOrder: 2, legacyContinentSlugs: ['user-problems-use-cases'] },
  { slug: 'framework-cabinet', title: { en: 'Framework Cabinet', zh: '框架陈列柜' }, routeOrder: 3, legacyContinentSlugs: ['product-judgment-frameworks'] },
  { slug: 'feature-studio', title: { en: 'Feature Studio', zh: '功能工作室' }, routeOrder: 4, legacyContinentSlugs: ['ai-feature-design'] },
  { slug: 'retrospective-archive', title: { en: 'Retrospective Archive', zh: '复盘档案馆' }, routeOrder: 5, legacyContinentSlugs: ['product-retrospectives'] },
]

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  { id: 'orientation-product-framework', gallerySlug: 'orientation-hall', entrySlug: 'product-judgment-frameworks-workflow', form: 'orientation-map', comparisonGroup: 'decision-system', position: [0, 1.2, 0] },
  { id: 'case-workflow-products', gallerySlug: 'case-gallery', entrySlug: 'thin-wrapper-to-workflow-products', form: 'case-plaque', comparisonGroup: 'market-product', position: [-4, 1.2, -5] },
  { id: 'problem-frontier-deployment', gallerySlug: 'user-problems-wing', entrySlug: 'frontier-deployment-engineer-signal', form: 'problem-study', comparisonGroup: 'market-product', position: [4, 1.2, -5] },
  { id: 'drawer-product-framework', gallerySlug: 'framework-cabinet', entrySlug: 'product-judgment-frameworks-workflow', form: 'framework-drawer', comparisonGroup: 'decision-system', position: [-4, 1.2, -10] },
  { id: 'prototype-model-catalog', gallerySlug: 'feature-studio', entrySlug: 'model-catalog-builder-evidence', form: 'prototype', comparisonGroup: 'decision-system', position: [4, 1.2, -10] },
  { id: 'archive-clothingrecycler', gallerySlug: 'retrospective-archive', entrySlug: 'clothingrecycler-retrospective', form: 'retrospective-record', comparisonGroup: 'retrospective', position: [0, 1.2, -15] },
]

export type ResolvedMuseumExhibit = MuseumExhibit & { entry: AtlasEntry }

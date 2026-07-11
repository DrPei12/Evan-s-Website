import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  disposeProductMuseumResources,
  filterMuseumExhibits,
  getComparableMuseumExhibits,
  selectProductMuseumPresentation,
} from '../src/components/knowledge-worlds/product-museum/productMuseumRuntime.ts'
import {
  parseProductMuseumState,
  serializeProductMuseumState,
} from '../src/components/knowledge-worlds/product-museum/productMuseumRouting.ts'
import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERIES,
} from '../src/lib/knowledge-worlds/productMuseumData.ts'
import { getProductMuseumProjection } from '../src/lib/knowledge-worlds/productMuseumProjection.ts'

test('museum defines the six approved galleries', () => {
  assert.deepEqual(
    MUSEUM_GALLERIES.map((gallery) => gallery.slug),
    [
      'orientation-hall',
      'case-gallery',
      'user-problems-wing',
      'framework-cabinet',
      'feature-studio',
      'retrospective-archive',
    ]
  )
})

test('museum places every public Product Judgment entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('product-judgment').map((entry) => entry.slug)
  )
  const placed = new Set(MUSEUM_EXHIBITS.map((exhibit) => exhibit.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('museum exhibit ids are unique and resolve canonical content', () => {
  const projection = getProductMuseumProjection()
  assert.equal(
    new Set(projection.exhibits.map((item) => item.id)).size,
    projection.exhibits.length
  )
  assert.ok(
    projection.exhibits.every((item) => item.entry.slug === item.entrySlug)
  )
})

test('every legacy Product Judgment continent maps to a gallery', () => {
  const legacy =
    getAtlasPlanet('product-judgment')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    MUSEUM_GALLERIES.flatMap((gallery) => gallery.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

test('museum compares compatible exhibits without comparing an entry to itself', () => {
  const comparable = getComparableMuseumExhibits(
    getProductMuseumProjection().exhibits,
    'orientation-product-framework'
  )
  assert.deepEqual(comparable.map((item) => item.id), ['prototype-model-catalog'])
})

test('museum pairs market signal and workflow case', () => {
  assert.deepEqual(
    getComparableMuseumExhibits(
      getProductMuseumProjection().exhibits,
      'case-workflow-products'
    ).map((item) => item.id),
    ['problem-frontier-deployment']
  )
})

test('museum directory searches canonical exhibit content', () => {
  const matches = filterMuseumExhibits(
    getProductMuseumProjection().exhibits,
    {
      query: 'ClothingRecycler',
      form: 'retrospective-record',
      status: 'draft',
      revisionState: 'unrevised',
    }
  )
  assert.deepEqual(
    matches.map((item) => item.entrySlug),
    ['clothingrecycler-retrospective']
  )
})

test('museum selects independent fallback and disposes resources', () => {
  assert.equal(selectProductMuseumPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }), 'scene')
  assert.equal(selectProductMuseumPresentation({ compact: true, reducedMotion: false, webglUnavailable: false }), 'directory')
  assert.equal(selectProductMuseumPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }), 'recovery-directory')
  const calls: string[] = []
  disposeProductMuseumResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

test('museum routing restores a valid exhibit in its gallery', () => {
  assert.deepEqual(
    parseProductMuseumState(
      '?gallery=case-gallery&exhibit=thin-wrapper-to-workflow-products'
    ),
    {
      gallerySlug: 'case-gallery',
      exhibitSlug: 'thin-wrapper-to-workflow-products',
      invalidReason: undefined,
    }
  )
})

test('museum routing keeps a valid gallery for a misplaced exhibit', () => {
  const state = parseProductMuseumState(
    '?gallery=case-gallery&exhibit=clothingrecycler-retrospective'
  )
  assert.equal(state.gallerySlug, 'case-gallery')
  assert.equal(state.exhibitSlug, undefined)
  assert.ok(state.invalidReason)
})

test('museum routing recovers an unknown gallery at Orientation Hall', () => {
  const state = parseProductMuseumState('?gallery=missing&exhibit=missing')
  assert.equal(state.gallerySlug, 'orientation-hall')
  assert.equal(state.exhibitSlug, undefined)
  assert.ok(state.invalidReason)
})

test('museum routing serializes only gallery and exhibit', () => {
  assert.equal(
    serializeProductMuseumState({
      gallerySlug: 'feature-studio',
      exhibitSlug: 'model-catalog-builder-evidence',
    }),
    '/knowledge/product-judgment?gallery=feature-studio&exhibit=model-catalog-builder-evidence'
  )
})

test('museum directory, detail, and comparison keep canonical content semantic', () => {
  const fallback = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/ProductMuseumFallback.tsx', import.meta.url), 'utf8')
  const detail = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/MuseumExhibitDetail.tsx', import.meta.url), 'utf8')
  const comparison = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/MuseumComparison.tsx', import.meta.url), 'utf8')
  assert.match(fallback, /MUSEUM_GALLERIES/)
  assert.match(fallback, /filterMuseumExhibits/)
  assert.match(fallback, /data-museum-exhibit-id/)
  assert.match(fallback, /onCompare/)
  assert.match(detail, /getComparableMuseumExhibits/)
  assert.match(detail, /entry\.sourceLinks/)
  assert.match(detail, /entry\.revisionNotes/)
  assert.match(comparison, /comparisonColumn/)
  assert.match(comparison, /exhibit\.entry\.summary/)
  assert.match(comparison, /column\(left\)/)
  assert.match(comparison, /column\(right\)/)
  assert.match(comparison, /Escape/)
})

test('museum scene owns its curated rooms and WebGL lifecycle', () => {
  const scene = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/ProductMuseumScene.tsx', import.meta.url), 'utf8')
  assert.match(scene, /MUSEUM_GALLERIES/)
  assert.match(scene, /getContext\('webgl2'/)
  assert.match(scene, /Math\.min\(window\.devicePixelRatio, 1\.6\)/)
  assert.match(scene, /IntersectionObserver/)
  assert.match(scene, /disposeProductMuseumResources/)
  assert.match(scene, /aria-hidden="true"/)
})

test('museum skip link stays hidden until focus under reduced motion', () => {
  const css = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/productMuseum.module.css', import.meta.url), 'utf8')
  assert.match(css, /\.skipLink\{[^}]*top:-\d/)
  assert.match(css, /\.skipLink:focus\{[^}]*top:\.75rem/)
  assert.doesNotMatch(css, /\.skipLink\{[^}]*transform:/)
})

test('Product Judgment route owns local comparison and client-safe data', () => {
  const world = readFileSync(new URL('../src/components/knowledge-worlds/product-museum/ProductMuseumWorld.tsx', import.meta.url), 'utf8')
  const page = readFileSync(new URL('../src/app/knowledge/product-judgment/page.tsx', import.meta.url), 'utf8')
  const data = readFileSync(new URL('../src/lib/knowledge-worlds/productMuseumData.ts', import.meta.url), 'utf8')
  assert.match(world, /data-atlas-world="product-judgment"/)
  assert.match(world, /parseProductMuseumState/)
  assert.match(world, /selectProductMuseumPresentation/)
  assert.match(world, /comparisonPair/)
  assert.match(world, /<MuseumComparison/)
  assert.match(world, /presentation === 'scene'/)
  assert.match(world, /<ProductMuseumFallback/)
  assert.match(page, /productMuseumProjection/)
  assert.doesNotMatch(data, /knowledgeAtlas\.ts/)
  assert.doesNotMatch(data, /node:fs|child_process/)
})

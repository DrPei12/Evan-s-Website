# Product Judgment Knowledge Museum Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/product-judgment` as an independent knowledge museum with six galleries, curated case navigation, compatible exhibit comparison, and complete semantic and recovery experiences.

**Architecture:** Canonical Product Judgment entries are projected into museum exhibits with curation-only placement and comparison metadata. This route owns `gallery` and `exhibit` state, comparison behavior, a gallery Three.js runtime, a semantic museum directory, and its own fallback, error, and cleanup paths.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define the museum projection and comparison groups

**Files:**
- Create: `src/lib/knowledge-worlds/productMuseumData.ts`
- Create: `tests/productMuseum.test.ts`

- [ ] **Step 1: Write failing projection tests**

Create `tests/productMuseum.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  MUSEUM_EXHIBITS,
  MUSEUM_GALLERIES,
  getProductMuseumProjection,
} from '../src/lib/knowledge-worlds/productMuseumData.ts'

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
  assert.equal(new Set(projection.exhibits.map((item) => item.id)).size, projection.exhibits.length)
  assert.ok(projection.exhibits.every((item) => item.entry.slug === item.entrySlug))
})

test('every legacy Product Judgment continent maps to a gallery', () => {
  const legacy = getAtlasPlanet('product-judgment')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(MUSEUM_GALLERIES.flatMap((gallery) => gallery.legacyContinentSlugs))
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/productMuseum.test.ts
```

Expected: FAIL because the museum data module does not exist.

- [ ] **Step 3: Implement museum-owned projection data**

Create `src/lib/knowledge-worlds/productMuseumData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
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
  form: 'orientation-map' | 'case-plaque' | 'problem-study' | 'framework-drawer' | 'prototype' | 'retrospective-record'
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

export function getProductMuseumProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('product-judgment').map((entry) => [entry.slug, entry])
  )
  const exhibits: ResolvedMuseumExhibit[] = MUSEUM_EXHIBITS.map((exhibit) => {
    const entry = entryBySlug.get(exhibit.entrySlug)
    if (!entry) throw new Error(`Missing Product Judgment entry ${exhibit.entrySlug}`)
    return { ...exhibit, entry }
  })
  return { galleries: MUSEUM_GALLERIES, exhibits }
}
```

- [ ] **Step 4: Verify projection integrity**

```powershell
node --test tests/productMuseum.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/productMuseumData.ts tests/productMuseum.test.ts
git commit -m "Curate Product Judgment knowledge into museum exhibits"
```

### Task 2: Test compatible exhibit comparison and route-local runtime

**Files:**
- Create: `src/components/knowledge-worlds/product-museum/productMuseumRuntime.ts`
- Modify: `tests/productMuseum.test.ts`

- [ ] **Step 1: Add failing comparison tests**

Append:

```ts
import {
  disposeProductMuseumResources,
  filterMuseumExhibits,
  getComparableMuseumExhibits,
  selectProductMuseumPresentation,
} from '../src/components/knowledge-worlds/product-museum/productMuseumRuntime.ts'

test('museum compares compatible exhibits without comparing an entry to itself', () => {
  const projection = getProductMuseumProjection()
  const comparable = getComparableMuseumExhibits(
    projection.exhibits,
    'orientation-product-framework'
  )

  assert.deepEqual(comparable.map((item) => item.id), ['prototype-model-catalog'])
})

test('museum pairs market signal and workflow case', () => {
  const projection = getProductMuseumProjection()
  assert.deepEqual(
    getComparableMuseumExhibits(projection.exhibits, 'case-workflow-products').map((item) => item.id),
    ['problem-frontier-deployment']
  )
})

test('museum directory searches canonical exhibit content', () => {
  const matches = filterMuseumExhibits(getProductMuseumProjection().exhibits, {
    query: 'ClothingRecycler',
    form: 'retrospective-record',
    status: 'draft',
    revisionState: 'unrevised',
  })
  assert.deepEqual(matches.map((item) => item.entrySlug), ['clothingrecycler-retrospective'])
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
```

- [ ] **Step 2: Implement museum-only runtime functions**

Create `productMuseumRuntime.ts`:

```ts
import type { AtlasStatus } from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  MuseumComparisonGroup,
  MuseumExhibit,
  MuseumGallerySlug,
  ResolvedMuseumExhibit,
} from '../../../lib/knowledge-worlds/productMuseumData.ts'

export type ProductMuseumPresentation = 'scene' | 'directory' | 'recovery-directory'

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
    const searchable = [entry.slug, entry.title.en, entry.title.zh, entry.summary.en, entry.summary.zh, form, comparisonGroup]
      .join(' ')
      .toLocaleLowerCase()
    const revised = (entry.revisionNotes?.length ?? 0) > 0 || entry.status === 'revised'
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.gallerySlug || filters.gallerySlug === 'all' || gallerySlug === filters.gallerySlug) &&
      (!filters.form || filters.form === 'all' || form === filters.form) &&
      (!filters.comparisonGroup || filters.comparisonGroup === 'all' || comparisonGroup === filters.comparisonGroup) &&
      (!filters.status || filters.status === 'all' || entry.status === filters.status) &&
      (!filters.revisionState || filters.revisionState === 'all' ||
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
```

- [ ] **Step 3: Verify comparison and runtime tests**

```powershell
node --test tests/productMuseum.test.ts
```

Expected: 8 tests pass.

- [ ] **Step 4: Commit the runtime**

```powershell
git add src/components/knowledge-worlds/product-museum/productMuseumRuntime.ts tests/productMuseum.test.ts
git commit -m "Define museum comparison and recovery behavior"
```

### Task 3: Implement independent gallery and exhibit routing

**Files:**
- Create: `src/components/knowledge-worlds/product-museum/productMuseumRouting.ts`
- Modify: `tests/productMuseum.test.ts`

- [ ] **Step 1: Add failing routing tests**

Append:

```ts
import {
  parseProductMuseumState,
  serializeProductMuseumState,
} from '../src/components/knowledge-worlds/product-museum/productMuseumRouting.ts'

test('museum routing restores a valid exhibit in its gallery', () => {
  assert.deepEqual(
    parseProductMuseumState('?gallery=case-gallery&exhibit=thin-wrapper-to-workflow-products'),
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
```

- [ ] **Step 2: Implement routing**

Create `productMuseumRouting.ts` with `ProductMuseumState`. Parse only `gallery` and `exhibit` against the museum arrays. Unknown gallery returns `orientation-hall`, no exhibit, and a warning. Unknown or misplaced exhibit preserves the valid gallery, closes detail, and returns a warning. Every successful parse explicitly returns `invalidReason: undefined` so it satisfies the exact deep-equality contract above. Serialization always includes `gallery` and includes `exhibit` only when defined. Comparison selection remains component-local and must not introduce a third URL parameter.

- [ ] **Step 3: Verify routing**

```powershell
node --test tests/productMuseum.test.ts
```

Expected: 12 tests pass.

- [ ] **Step 4: Commit routing**

```powershell
git add src/components/knowledge-worlds/product-museum/productMuseumRouting.ts tests/productMuseum.test.ts
git commit -m "Give the product museum independent URL state"
```

### Task 4: Build the semantic directory, exhibit detail, and comparison view

**Files:**
- Create: `src/components/knowledge-worlds/product-museum/ProductMuseumFallback.tsx`
- Create: `src/components/knowledge-worlds/product-museum/MuseumExhibitDetail.tsx`
- Create: `src/components/knowledge-worlds/product-museum/MuseumComparison.tsx`
- Create: `src/components/knowledge-worlds/product-museum/productMuseum.module.css`

- [ ] **Step 1: Implement the museum directory**

`ProductMuseumFallback.tsx` renders a curated-route list in `routeOrder`, a free gallery directory, and query, exhibit-form/user-job, comparison-group/framework, product-stage status, and revision-state controls powered by `filterMuseumExhibits`. With all controls at defaults, results belong to the active gallery; any active query or category filter spans all galleries. Every link serializes its owning gallery and entry. The no-WebGL presentation displays a recovery notice while preserving all content and actions.

Use this prop contract:

```tsx
export function ProductMuseumFallback({
  activeGallerySlug,
  exhibits,
  language,
  recovery,
  onCompare,
}: {
  activeGallerySlug: MuseumGallerySlug
  exhibits: ResolvedMuseumExhibit[]
  language: 'en' | 'zh'
  recovery: boolean
  onCompare: (exhibitId: string) => void
})
```

- [ ] **Step 2: Implement canonical exhibit detail**

`MuseumExhibitDetail.tsx` renders an `article` with canonical title, summary, judgment, status, source links, related posts/projects, update/review dates, and revision notes. It offers a Compare button only when `getComparableMuseumExhibits` returns a candidate. Closing preserves `gallery` and removes `exhibit`; focus returns to the exhibit trigger.

- [ ] **Step 3: Implement accessible side-by-side comparison**

`MuseumComparison.tsx` accepts two distinct `ResolvedMuseumExhibit` values and renders a labeled two-column comparison of canonical summaries, judgments, status, evidence counts, update dates, and sources. On mobile it becomes a single-column sequence. Escape and a Close button return focus to the Compare trigger. It never copies canonical text into museum data and never writes comparison state to the URL.

- [ ] **Step 4: Add museum-exclusive styles**

Create `productMuseum.module.css` with `.world`, `.museumHeader`, `.curatedRoute`, `.galleryDirectory`, `.exhibitGrid`, `.plaque`, `.detail`, `.comparison`, `.comparisonColumn`, `.scene`, `.warning`, and `.recovery`. Use limestone, charcoal, gallery-white, and curator-red accents. Provide visible focus, high-contrast dark mode, touch targets, and zero transform animation under reduced motion.

- [ ] **Step 5: Verify compilation and commit**

```powershell
npm run lint
npm run build
git add src/components/knowledge-worlds/product-museum
git commit -m "Build the museum directory and exhibit comparison"
```

Expected: lint and build exit `0` after Task 6 imports the components.

### Task 5: Build the curated Three.js museum scene

**Files:**
- Create: `src/components/knowledge-worlds/product-museum/ProductMuseumScene.tsx`

- [ ] **Step 1: Implement the independent scene API**

```tsx
export function ProductMuseumScene({
  activeGallerySlug,
  exhibits,
  onSelectGallery,
  onSelectExhibit,
  onUnavailable,
}: {
  activeGallerySlug: MuseumGallerySlug
  exhibits: ResolvedMuseumExhibit[]
  onSelectGallery: (slug: MuseumGallerySlug) => void
  onSelectExhibit: (exhibit: ResolvedMuseumExhibit) => void
  onUnavailable: () => void
})
```

Build six distinct rooms along a curated path, with walls, thresholds, plaques, cabinet drawers, prototype plinth, and archive shelving derived from gallery/form. Provide previous/next gallery controls in semantic DOM and raycast room thresholds and exhibit objects. Emphasize the active gallery without relying on color alone. Cap pixel ratio at `1.6`, pause when hidden or offscreen, and contain every event listener in the effect. On unmount cancel the frame, remove handlers, disconnect the observer, dispose through `disposeProductMuseumResources`, remove the renderer canvas, and clear the host. Renderer construction failure invokes `onUnavailable`.

- [ ] **Step 2: Keep content semantic**

Mark the canvas `aria-hidden`. Exhibit names, route order, comparison, details, and sources remain keyboard-operable HTML beside the scene.

- [ ] **Step 3: Verify and commit the scene**

```powershell
npm run lint
npm run build
git add src/components/knowledge-worlds/product-museum/ProductMuseumScene.tsx
git commit -m "Render the Product Judgment museum"
```

Expected: lint and build exit `0` with no hook or Three.js errors.

### Task 6: Integrate the Product Judgment route

**Files:**
- Create: `src/components/knowledge-worlds/product-museum/ProductMuseumWorld.tsx`
- Create: `src/app/knowledge/product-judgment/page.tsx`
- Create: `src/app/knowledge/product-judgment/error.tsx`
- Create: `src/app/knowledge/product-judgment/loading.tsx`

- [ ] **Step 1: Build the world owner**

`ProductMuseumWorld.tsx` renders one root `<main data-atlas-world="product-judgment">` with a first-focusable “Skip spatial navigation” link targeting the museum directory, parses independent URL state, owns compact/reduced-motion/WebGL state, selected comparison pair, and focus restoration. Define `navigate(state: Pick<ProductMuseumState, 'gallerySlug' | 'exhibitSlug'>)` to call `router.push(serializeProductMuseumState(state), { scroll: false })`; gallery actions pass `{ gallerySlug }` and exhibit actions pass `{ gallerySlug: exhibit.gallerySlug, exhibitSlug: exhibit.entrySlug }`. Compare actions update only local state. Render the scene only for desktop spatial mode, the directory in semantic/recovery modes, exhibit detail for a resolved exhibit, and comparison only for two valid distinct compatible exhibits. Display `invalidReason` in `role="status"` and expose `/knowledge` plus `/knowledge/judgments?planet=product-judgment`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/product-judgment/page.tsx`:

```tsx
import type { Metadata } from 'next'

import ProductMuseumWorld from '@/components/knowledge-worlds/product-museum/ProductMuseumWorld'
import { getProductMuseumProjection } from '@/lib/knowledge-worlds/productMuseumData'

export const metadata: Metadata = {
  title: 'Product Judgment Museum | Knowledge Atlas',
  description: 'Explore product cases, user problems, frameworks, feature decisions, and retrospectives.',
  alternates: { canonical: '/knowledge/product-judgment' },
}

export default function ProductJudgmentWorldPage() {
  return <ProductMuseumWorld projection={getProductMuseumProjection()} />
}
```

- [ ] **Step 3: Add route-local loading and error states**

`loading.tsx` renders an accessible “Preparing galleries” panel. `error.tsx` is a client component with Retry, Orientation Hall, Orbit, and Judgment Map actions. It uses museum-only copy and styles.

- [ ] **Step 4: Verify route integration**

```powershell
node --test tests/productMuseum.test.ts
npm run lint
npm run build
```

Expected: 12 targeted tests pass and `/knowledge/product-judgment` appears in the production route list.

- [ ] **Step 5: Commit the route**

```powershell
git add src/app/knowledge/product-judgment src/components/knowledge-worlds/product-museum
git commit -m "Open the Product Judgment museum route"
```

### Task 7: Complete browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/product-judgment-*.png`

- [ ] **Step 1: Verify a valid case deep link**

Open `http://127.0.0.1:3001/knowledge/product-judgment?gallery=case-gallery&exhibit=thin-wrapper-to-workflow-products` at 1440 by 1000. Confirm Case Gallery is active, detail is semantic, and Compare opens the Frontier Deployment pairing without changing the URL.

- [ ] **Step 2: Verify comparison accessibility**

Tab through both columns, close with Escape, and confirm focus returns to Compare. At 390 by 844 confirm the two exhibits stack in a readable order and neither source list is clipped.

- [ ] **Step 3: Verify invalid and fallback paths**

Open `?gallery=missing&exhibit=missing` and confirm Orientation Hall remains usable with a warning. Capture desktop, mobile, reduced-motion, and no-WebGL screenshots; all six galleries and five unique entries must remain reachable.

- [ ] **Step 4: Verify cleanup and console**

Navigate Product Judgment → Orbit → Product Judgment three times. Confirm one canvas, one response per exhibit click, and zero console errors.

- [ ] **Step 5: Run final route gates**

```powershell
node --test tests/productMuseum.test.ts
npm run lint
npm run build
```

Expected: every command exits `0`.

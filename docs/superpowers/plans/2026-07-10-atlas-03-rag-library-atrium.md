# RAG Library Atrium Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/rag` as an independent library atrium whose scroll depth, floor plan, catalog, and evidence-oriented details express knowledge compilation and persistent memory.

**Architecture:** Canonical RAG entries are projected into six ordered library stops. This route alone owns `stop` and `node` state, scroll-to-stop behavior, a sticky Three.js atrium, a semantic floor-plan experience, a no-WebGL catalog, and route-local cleanup and recovery.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define the Library Atrium projection

**Files:**
- Create: `src/lib/knowledge-worlds/libraryAtriumData.ts`
- Create: `tests/libraryAtrium.test.ts`

- [ ] **Step 1: Write failing projection tests**

Create `tests/libraryAtrium.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  ATRIUM_NODES,
  ATRIUM_STOPS,
  getLibraryAtriumProjection,
} from '../src/lib/knowledge-worlds/libraryAtriumData.ts'

test('Library Atrium defines six ordered stops', () => {
  assert.deepEqual(
    ATRIUM_STOPS.map((stop) => stop.slug),
    [
      'entry-hall',
      'index-wall',
      'source-archive',
      'compilation-desk',
      'evidence-stacks',
      'memory-dome',
    ]
  )
  assert.deepEqual(ATRIUM_STOPS.map((stop) => stop.order), [0, 1, 2, 3, 4, 5])
})

test('Library Atrium places every public RAG entry', () => {
  const canonical = new Set(getEntriesForPlanet('rag').map((entry) => entry.slug))
  const placed = new Set(ATRIUM_NODES.map((node) => node.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('Library Atrium resolves canonical content and unique shelf ids', () => {
  const projection = getLibraryAtriumProjection()
  assert.equal(new Set(projection.nodes.map((node) => node.id)).size, projection.nodes.length)
  assert.ok(projection.nodes.every((node) => node.entry.slug === node.entrySlug))
})

test('every legacy RAG continent maps to an atrium stop', () => {
  const legacy = getAtlasPlanet('rag')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(ATRIUM_STOPS.flatMap((stop) => stop.legacyContinentSlugs))
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Verify the tests fail**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: FAIL because the atrium data module does not exist.

- [ ] **Step 3: Implement the independent projection**

Create `src/lib/knowledge-worlds/libraryAtriumData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type AtriumStopSlug =
  | 'entry-hall'
  | 'index-wall'
  | 'source-archive'
  | 'compilation-desk'
  | 'evidence-stacks'
  | 'memory-dome'

export type AtriumStop = {
  slug: AtriumStopSlug
  title: LocaleText
  order: number
  legacyContinentSlugs: string[]
}

export type AtriumNode = {
  id: string
  stopSlug: AtriumStopSlug
  entrySlug: string
  form: 'catalog-card' | 'index-card' | 'archive-box' | 'draft' | 'evidence-spine' | 'memory-record'
  shelf: readonly [number, number, number]
}

export const ATRIUM_STOPS: AtriumStop[] = [
  { slug: 'entry-hall', title: { en: 'Entry Hall', zh: '入口大厅' }, order: 0, legacyContinentSlugs: ['rag-basics'] },
  { slug: 'index-wall', title: { en: 'Index Wall', zh: '索引墙' }, order: 1, legacyContinentSlugs: ['retrieval-indexing'] },
  { slug: 'source-archive', title: { en: 'Source Archive', zh: '来源档案馆' }, order: 2, legacyContinentSlugs: ['trust-hallucination-control'] },
  { slug: 'compilation-desk', title: { en: 'Compilation Desk', zh: '知识编译台' }, order: 3, legacyContinentSlugs: ['knowledge-compilation'] },
  { slug: 'evidence-stacks', title: { en: 'Evidence Stacks', zh: '证据书库' }, order: 4, legacyContinentSlugs: ['local-first-wiki-workflow'] },
  { slug: 'memory-dome', title: { en: 'Memory Dome', zh: '记忆穹顶' }, order: 5, legacyContinentSlugs: ['long-term-memory-agent-context', 'personal-practice-projects'] },
]

export const ATRIUM_NODES: AtriumNode[] = [
  { id: 'catalog-knowledge-compilation', stopSlug: 'entry-hall', entrySlug: 'rag-as-knowledge-compilation', form: 'catalog-card', shelf: [-2.4, 1.2, 0] },
  { id: 'index-knowledge-compilation', stopSlug: 'index-wall', entrySlug: 'rag-as-knowledge-compilation', form: 'index-card', shelf: [2.5, 1.7, -6] },
  { id: 'archive-local-first-wiki', stopSlug: 'source-archive', entrySlug: 'local-first-wiki-second-brain', form: 'archive-box', shelf: [-2.2, 1.1, -12] },
  { id: 'draft-knowledge-compilation', stopSlug: 'compilation-desk', entrySlug: 'rag-as-knowledge-compilation', form: 'draft', shelf: [0, 1, -18] },
  { id: 'evidence-local-first-wiki', stopSlug: 'evidence-stacks', entrySlug: 'local-first-wiki-second-brain', form: 'evidence-spine', shelf: [2.3, 1.5, -24] },
  { id: 'memory-creative-output', stopSlug: 'memory-dome', entrySlug: 'creative-output-loop', form: 'memory-record', shelf: [0, 2.4, -30] },
]

export type ResolvedAtriumNode = AtriumNode & { entry: AtlasEntry }

export function getLibraryAtriumProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('rag').map((entry) => [entry.slug, entry])
  )
  const nodes: ResolvedAtriumNode[] = ATRIUM_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) throw new Error(`Missing RAG entry ${node.entrySlug}`)
    return { ...node, entry }
  })
  return { stops: ATRIUM_STOPS, nodes }
}
```

- [ ] **Step 4: Verify the projection**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/libraryAtriumData.ts tests/libraryAtrium.test.ts
git commit -m "Project RAG knowledge into the Library Atrium"
```

### Task 2: Implement independent stop and node URL state

**Files:**
- Create: `src/components/knowledge-worlds/library-atrium/libraryAtriumRouting.ts`
- Modify: `tests/libraryAtrium.test.ts`

- [ ] **Step 1: Add failing routing tests**

Append:

```ts
import {
  parseLibraryAtriumState,
  serializeLibraryAtriumState,
} from '../src/components/knowledge-worlds/library-atrium/libraryAtriumRouting.ts'

test('atrium routing restores a node at its requested stop', () => {
  assert.deepEqual(
    parseLibraryAtriumState('?stop=memory-dome&node=creative-output-loop'),
    {
      stopSlug: 'memory-dome',
      nodeSlug: 'creative-output-loop',
      invalidReason: undefined,
    }
  )
})

test('atrium routing keeps a valid stop when its node is missing there', () => {
  const state = parseLibraryAtriumState(
    '?stop=source-archive&node=creative-output-loop'
  )
  assert.equal(state.stopSlug, 'source-archive')
  assert.equal(state.nodeSlug, undefined)
  assert.ok(state.invalidReason)
})

test('atrium routing recovers an invalid stop inside Entry Hall', () => {
  const state = parseLibraryAtriumState('?stop=unknown&node=unknown')
  assert.equal(state.stopSlug, 'entry-hall')
  assert.equal(state.nodeSlug, undefined)
  assert.ok(state.invalidReason)
})

test('atrium routing serializes stop and node vocabulary', () => {
  assert.equal(
    serializeLibraryAtriumState({
      stopSlug: 'compilation-desk',
      nodeSlug: 'rag-as-knowledge-compilation',
    }),
    '/knowledge/rag?stop=compilation-desk&node=rag-as-knowledge-compilation'
  )
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: FAIL because `libraryAtriumRouting.ts` does not exist.

- [ ] **Step 3: Implement the parser and serializer**

Create `libraryAtriumRouting.ts` with a `LibraryAtriumState` containing `stopSlug`, optional `nodeSlug`, and optional `invalidReason`. Parse only `stop` and `node`. An unknown stop returns `entry-hall` and ignores the node. A known stop plus unknown or misplaced node keeps the stop, closes detail, and reports a reason. Every successful parse explicitly returns `invalidReason: undefined` so it satisfies the exact deep-equality contract above. Serialize with this exact shape:

```ts
export function serializeLibraryAtriumState(
  state: Pick<LibraryAtriumState, 'stopSlug' | 'nodeSlug'>
) {
  const params = new URLSearchParams({ stop: state.stopSlug })
  if (state.nodeSlug) params.set('node', state.nodeSlug)
  return `/knowledge/rag?${params.toString()}`
}
```

Use relative imports from `../../../lib/knowledge-worlds/libraryAtriumData.ts` so the Node test runner can load the module without a path-alias loader.

- [ ] **Step 4: Verify routing**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: 8 tests pass.

- [ ] **Step 5: Commit independent routing**

```powershell
git add src/components/knowledge-worlds/library-atrium/libraryAtriumRouting.ts tests/libraryAtrium.test.ts
git commit -m "Give the Library Atrium independent URL state"
```

### Task 3: Test scroll math, catalog search, mode selection, and cleanup

**Files:**
- Create: `src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts`
- Modify: `tests/libraryAtrium.test.ts`

- [ ] **Step 1: Add failing runtime tests**

Append:

```ts
import {
  atriumCameraZForStop,
  disposeLibraryAtriumResources,
  filterLibraryAtriumNodes,
  selectLibraryAtriumPresentation,
} from '../src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts'

test('atrium camera depth follows stop order', () => {
  assert.equal(atriumCameraZForStop('entry-hall'), 8)
  assert.equal(atriumCameraZForStop('compilation-desk'), -10)
  assert.equal(atriumCameraZForStop('memory-dome'), -22)
})

test('atrium catalog searches canonical source content', () => {
  const matches = filterLibraryAtriumNodes(
    getLibraryAtriumProjection().nodes,
    {
      query: 'second brain',
      form: 'archive-box',
      status: 'verified',
      reviewState: 'reviewed',
      asOf: '2026-07-10',
    }
  )
  assert.deepEqual(
    [...new Set(matches.map((node) => node.entrySlug))],
    ['local-first-wiki-second-brain']
  )
})

test('atrium chooses floor plan and recovery independently', () => {
  assert.equal(selectLibraryAtriumPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }), 'scene')
  assert.equal(selectLibraryAtriumPresentation({ compact: false, reducedMotion: true, webglUnavailable: false }), 'floor-plan')
  assert.equal(selectLibraryAtriumPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }), 'catalog-recovery')
})

test('atrium cleanup disposes its scene resources', () => {
  const calls: string[] = []
  disposeLibraryAtriumResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})
```

- [ ] **Step 2: Implement route-local runtime helpers**

Create `libraryAtriumRuntime.ts`. Define `LibraryAtriumPresentation` as `'scene' | 'floor-plan' | 'catalog-recovery'`. Mode selection returns recovery first, floor plan for compact or reduced motion, and scene otherwise. Implement the camera formula from stop order:

```ts
export function atriumCameraZForStop(stopSlug: AtriumStopSlug) {
  const stop = ATRIUM_STOPS.find((candidate) => candidate.slug === stopSlug)
  if (!stop) return 8
  return 8 - stop.order * 6
}
```

Define `LibraryCatalogFilters` with optional `query`, `stopSlug | 'all'`, `status | 'all'`, `sourceType | 'all'`, `form | 'all'`, `reviewState: 'all' | 'reviewed' | 'unreviewed' | 'due'`, and required ISO `asOf`. `filterLibraryAtriumNodes(nodes, filters)` case-insensitively searches canonical slug, English and Chinese title/summary, source-link titles, and node form, then applies every non-`all` filter. `reviewed` means `lastReviewed` exists, `unreviewed` means it does not, and `due` means `nextReviewDue` exists and is less than or equal to `asOf`. `sourceType` matches any canonical source link. `disposeLibraryAtriumResources` accepts arrays of `{ dispose(): void }` geometries and materials plus a renderer and disposes them in that order.

- [ ] **Step 3: Verify runtime behavior**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: 12 tests pass.

- [ ] **Step 4: Commit runtime contracts**

```powershell
git add src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts tests/libraryAtrium.test.ts
git commit -m "Test Library Atrium navigation and cleanup"
```

### Task 4: Re-apply only useful prior Atrium techniques

**Files:**
- Reference only: `codex/knowledge-beta-clean:src/components/knowledge-atlas/atriumScene.ts`
- Reference only: `codex/knowledge-beta-clean:src/components/knowledge-atlas/AtriumCanvas.tsx`
- Modify: `src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts`
- Modify: `tests/libraryAtrium.test.ts`

- [ ] **Step 1: Inspect the old branch without changing the worktree**

```powershell
git show codex/knowledge-beta-clean:src/components/knowledge-atlas/atriumScene.ts
git show codex/knowledge-beta-clean:src/components/knowledge-atlas/AtriumCanvas.tsx
```

Extract only camera interpolation, resize handling, and resource-disposal techniques that still fit the approved scroll-depth design. Do not cherry-pick the branch, copy its shared world types, or restore `LibraryAtriumWorld.tsx`.

- [ ] **Step 2: Add the bounded camera interpolation test**

Re-apply the bounded interpolation technique as a new route-local helper with this contract:

```ts
interpolateAtriumCamera(fromZ: number, toZ: number, progress: number): number
```

Clamp `progress` to `0..1`; test `progress=-1`, `0.5`, and `2`. Expected values for `fromZ=8` and `toZ=-4` are `8`, `2`, and `-4`. Implement it in `libraryAtriumRuntime.ts` regardless of how the old branch named its helper.

- [ ] **Step 3: Implement and verify the helper**

```powershell
node --test tests/libraryAtrium.test.ts
```

Expected: all atrium tests pass, including the three interpolation boundaries. No file from the old branch is staged.

- [ ] **Step 4: Commit the deliberate re-application**

```powershell
git add src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts tests/libraryAtrium.test.ts
git commit -m "Reapply bounded Atrium scene math"
```

### Task 5: Build the semantic floor plan, catalog, and node detail

**Files:**
- Create: `src/components/knowledge-worlds/library-atrium/LibraryAtriumFallback.tsx`
- Create: `src/components/knowledge-worlds/library-atrium/LibraryNodeDetail.tsx`
- Create: `src/components/knowledge-worlds/library-atrium/libraryAtrium.module.css`

- [ ] **Step 1: Implement the floor-plan experience**

`LibraryAtriumFallback.tsx` renders an `h2` named “Library Floor Plan”, a six-stop ordered navigation, an SVG floor plan with every region also represented by a semantic link, and query, source type, status, evidence form, and review-state catalog controls powered by `filterLibraryAtriumNodes`. When every control is at its default, results are scoped to the active stop; an active query or category filter spans all stops. Pass today's ISO date as `asOf` from the component once per render. The no-WebGL variant presents a visible recovery notice but preserves every stop, node, source, Orbit link, and Judgment Map link.

Use this prop contract:

```tsx
export function LibraryAtriumFallback({
  activeStopSlug,
  nodes,
  language,
  recovery,
}: {
  activeStopSlug: AtriumStopSlug
  nodes: ResolvedAtriumNode[]
  language: 'en' | 'zh'
  recovery: boolean
})
```

- [ ] **Step 2: Implement semantic node detail**

`LibraryNodeDetail.tsx` renders a canonical-content `article` with title, summary, judgment, status, last review/update, revision history, related posts, related projects, and direct sources. Its close link preserves `stopSlug` and removes `nodeSlug`. Focus moves to the detail heading on open; Escape closes the detail and returns focus to its floor-plan or catalog trigger.

- [ ] **Step 3: Add route-local visual design**

Create `libraryAtrium.module.css` with `.world`, `.scrollTrack`, `.stickyScene`, `.floorPlan`, `.stopNav`, `.catalog`, `.nodeList`, `.detail`, `.warning`, and `.recovery`. Use warm paper, dark wood, brass, and evidence-blue accents. Provide visible focus, high-contrast dark mode, 44-pixel touch targets, and motion-free behavior under `prefers-reduced-motion`.

- [ ] **Step 4: Verify compilation**

```powershell
npm run lint
npm run build
```

Expected: both commands exit `0` after Task 7 wires the components.

- [ ] **Step 5: Commit the semantic Atrium**

```powershell
git add src/components/knowledge-worlds/library-atrium
git commit -m "Build the Library Atrium floor plan and catalog"
```

### Task 6: Build the scroll-depth Three.js Atrium

**Files:**
- Create: `src/components/knowledge-worlds/library-atrium/LibraryAtriumScene.tsx`

- [ ] **Step 1: Implement the independent scene contract**

Use this public API:

```tsx
export function LibraryAtriumScene({
  activeStopSlug,
  onUnavailable,
}: {
  activeStopSlug: AtriumStopSlug
  onUnavailable: () => void
})
```

Build six architectural bays at six-unit Z intervals, with shelves, desk, archive boxes, evidence spines, and a dome silhouette derived from the stop. Move the camera toward `atriumCameraZForStop(activeStopSlug)` with clamped interpolation; the scene does not own global wheel events. Cap device pixel ratio at `1.6`, pause on hidden document or offscreen host, and resize from the host bounds. On renderer failure call `onUnavailable`. On unmount cancel the frame, remove resize and visibility listeners, disconnect the observer, call `disposeLibraryAtriumResources`, remove the canvas, and clear the host.

- [ ] **Step 2: Keep content outside canvas**

The canvas is `aria-hidden`. A sticky semantic stop heading and stop navigation remain visible beside it. Every node detail and source is DOM content.

- [ ] **Step 3: Verify scene compilation**

```powershell
npm run lint
npm run build
```

Expected: no hook, TypeScript, Three.js, or lint errors.

- [ ] **Step 4: Commit the scene**

```powershell
git add src/components/knowledge-worlds/library-atrium/LibraryAtriumScene.tsx
git commit -m "Render the scroll-depth Library Atrium"
```

### Task 7: Integrate the RAG route and scroll state

**Files:**
- Create: `src/components/knowledge-worlds/library-atrium/LibraryAtriumWorld.tsx`
- Create: `src/app/knowledge/rag/page.tsx`
- Create: `src/app/knowledge/rag/error.tsx`
- Create: `src/app/knowledge/rag/loading.tsx`

- [ ] **Step 1: Build the world owner**

`LibraryAtriumWorld.tsx` renders one root `<main data-atlas-world="rag">` with a first-focusable “Skip spatial navigation” link targeting the always-present stop navigation and semantic stop sections, parses URL state, owns compact/reduced-motion/WebGL state, and selects its presentation locally. In scene mode it renders six semantic stop sections inside a scroll track and observes their intersections; crossing a stop uses `router.replace(serializeLibraryAtriumState({ stopSlug }), { scroll: false })` without polluting browser history. Explicit floor-plan clicks use `router.push`. A valid direct link scrolls the matching section into view once after hydration. Invalid state displays `role="status"` without blank content. The world renders node detail when the selected entry exists at the active stop and exposes `/knowledge` and `/knowledge/judgments?planet=rag`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/rag/page.tsx`:

```tsx
import type { Metadata } from 'next'

import LibraryAtriumWorld from '@/components/knowledge-worlds/library-atrium/LibraryAtriumWorld'
import { getLibraryAtriumProjection } from '@/lib/knowledge-worlds/libraryAtriumData'

export const metadata: Metadata = {
  title: 'RAG Library Atrium | Knowledge Atlas',
  description: 'Explore indexing, evidence, knowledge compilation, and persistent memory.',
  alternates: { canonical: '/knowledge/rag' },
}

export default function RAGWorldPage() {
  return <LibraryAtriumWorld projection={getLibraryAtriumProjection()} />
}
```

- [ ] **Step 3: Add route-local loading and error states**

`loading.tsx` renders an accessible catalog-loading panel. `error.tsx` is a client component with Retry, Entry Hall, Orbit, and Judgment Map actions. It must not import any other world's fallback, styles, or error UI.

- [ ] **Step 4: Verify the route**

```powershell
node --test tests/libraryAtrium.test.ts
npm run lint
npm run build
```

Expected: all targeted tests pass and the production route list includes `/knowledge/rag`.

- [ ] **Step 5: Commit the complete route**

```powershell
git add src/app/knowledge/rag src/components/knowledge-worlds/library-atrium
git commit -m "Open the independent RAG Library Atrium"
```

### Task 8: Complete browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/rag-*.png`

- [ ] **Step 1: Verify scroll and deep-link behavior**

Open `http://127.0.0.1:3001/knowledge/rag?stop=memory-dome&node=creative-output-loop` at 1440 by 1000. Confirm the Memory Dome is active, the page reaches its section, node detail is semantic HTML, and the console has zero errors. Scroll back through all six stops and confirm URL replacement follows the active stop.

- [ ] **Step 2: Verify invalid recovery**

Open `http://127.0.0.1:3001/knowledge/rag?stop=missing&node=missing`. Confirm Entry Hall, warning, catalog, and content remain usable.

- [ ] **Step 3: Verify complete fallback paths**

Capture desktop 1440 by 1000, mobile 390 by 844, desktop reduced motion, and desktop no-WebGL screenshots. In each semantic path verify all six stops, all three unique public entries, search, sources, Orbit, and Judgment Map are reachable.

- [ ] **Step 4: Verify cleanup**

Navigate RAG → Orbit → RAG three times. Confirm one canvas after each entry, no accumulating scroll observers, and zero console errors.

- [ ] **Step 5: Run final route gates**

```powershell
node --test tests/libraryAtrium.test.ts
npm run lint
npm run build
```

Expected: every command exits `0`.

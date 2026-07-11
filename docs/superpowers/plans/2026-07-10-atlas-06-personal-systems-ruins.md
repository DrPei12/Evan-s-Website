# Personal Systems Undersea Ruins Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/personal-systems` as independent undersea ruins where vertical descent reveals accumulated ideas, learning, memory, creative output, and revision.

**Architecture:** Canonical Personal Systems entries are projected into six depth zones and sonar echoes. The route alone owns `depth` and `memory` state, scroll-controlled descent, a vertical Three.js ruin, a semantic sonar index, no-WebGL recovery, and route-local accessibility and cleanup.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define the undersea projection

**Files:**
- Create: `src/lib/knowledge-worlds/personalRuinsData.ts`
- Create: `tests/personalRuins.test.ts`

- [ ] **Step 1: Write failing projection tests**

Create `tests/personalRuins.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  PERSONAL_DEPTHS,
  PERSONAL_MEMORY_NODES,
  getPersonalRuinsProjection,
} from '../src/lib/knowledge-worlds/personalRuinsData.ts'

test('undersea ruins define six increasing depth zones', () => {
  assert.deepEqual(
    PERSONAL_DEPTHS.map((depth) => depth.slug),
    [
      'surface-gate',
      'idea-tidepool',
      'concept-ruins',
      'learning-current',
      'memory-vault',
      'review-trench',
    ]
  )
  assert.deepEqual(PERSONAL_DEPTHS.map((depth) => depth.meters), [0, 20, 45, 75, 110, 150])
})

test('undersea ruins place every public Personal Systems entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('personal-systems').map((entry) => entry.slug)
  )
  const placed = new Set(PERSONAL_MEMORY_NODES.map((node) => node.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('undersea memory ids are unique and resolve canonical content', () => {
  const projection = getPersonalRuinsProjection()
  assert.equal(new Set(projection.memories.map((item) => item.id)).size, projection.memories.length)
  assert.ok(projection.memories.every((item) => item.entry.slug === item.entrySlug))
})

test('every legacy Personal Systems continent maps to a depth zone', () => {
  const legacy = getAtlasPlanet('personal-systems')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(PERSONAL_DEPTHS.flatMap((depth) => depth.legacyContinentSlugs))
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/personalRuins.test.ts
```

Expected: FAIL because the ruins data module does not exist.

- [ ] **Step 3: Implement ruins-owned data**

Create `src/lib/knowledge-worlds/personalRuinsData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type PersonalDepthSlug =
  | 'surface-gate'
  | 'idea-tidepool'
  | 'concept-ruins'
  | 'learning-current'
  | 'memory-vault'
  | 'review-trench'

export type PersonalDepth = {
  slug: PersonalDepthSlug
  title: LocaleText
  meters: number
  legacyContinentSlugs: string[]
}

export type PersonalMemoryNode = {
  id: string
  depthSlug: PersonalDepthSlug
  entrySlug: string
  form: 'beacon' | 'idea-sediment' | 'concept-fragment' | 'learning-trace' | 'memory-monument' | 'revised-fragment'
  position: readonly [number, number, number]
}

export const PERSONAL_DEPTHS: PersonalDepth[] = [
  { slug: 'surface-gate', title: { en: 'Surface Gate', zh: '海面入口' }, meters: 0, legacyContinentSlugs: ['personal-vision'] },
  { slug: 'idea-tidepool', title: { en: 'Idea Tidepool', zh: '想法潮池' }, meters: 20, legacyContinentSlugs: ['idea-inbox'] },
  { slug: 'concept-ruins', title: { en: 'Concept Ruins', zh: '概念遗迹' }, meters: 45, legacyContinentSlugs: ['concept-prototypes', 'thinking-models'] },
  { slug: 'learning-current', title: { en: 'Learning Current', zh: '学习洋流' }, meters: 75, legacyContinentSlugs: ['learning-system'] },
  { slug: 'memory-vault', title: { en: 'Memory Vault', zh: '记忆库' }, meters: 110, legacyContinentSlugs: ['creative-output-loop'] },
  { slug: 'review-trench', title: { en: 'Review Trench', zh: '复盘海沟' }, meters: 150, legacyContinentSlugs: ['self-review'] },
]

export const PERSONAL_MEMORY_NODES: PersonalMemoryNode[] = [
  { id: 'beacon-consciousness-question', depthSlug: 'surface-gate', entrySlug: 'open-question-ai-consciousness-product', form: 'beacon', position: [0, 0, 0] },
  { id: 'sediment-consciousness-question', depthSlug: 'idea-tidepool', entrySlug: 'open-question-ai-consciousness-product', form: 'idea-sediment', position: [-2, -20, 0] },
  { id: 'fragment-clothingrecycler', depthSlug: 'concept-ruins', entrySlug: 'clothingrecycler-retrospective', form: 'concept-fragment', position: [2, -45, 0] },
  { id: 'trace-knowledge-compilation', depthSlug: 'learning-current', entrySlug: 'rag-as-knowledge-compilation', form: 'learning-trace', position: [-2, -75, 0] },
  { id: 'monument-creative-output', depthSlug: 'memory-vault', entrySlug: 'creative-output-loop', form: 'memory-monument', position: [2, -110, 0] },
  { id: 'revision-clothingrecycler', depthSlug: 'review-trench', entrySlug: 'clothingrecycler-retrospective', form: 'revised-fragment', position: [0, -150, 0] },
]

export type ResolvedPersonalMemoryNode = PersonalMemoryNode & { entry: AtlasEntry }

export function getPersonalRuinsProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('personal-systems').map((entry) => [entry.slug, entry])
  )
  const memories: ResolvedPersonalMemoryNode[] = PERSONAL_MEMORY_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) throw new Error(`Missing Personal Systems entry ${node.entrySlug}`)
    return { ...node, entry }
  })
  return { depths: PERSONAL_DEPTHS, memories }
}
```

- [ ] **Step 4: Verify projection integrity**

```powershell
node --test tests/personalRuins.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/personalRuinsData.ts tests/personalRuins.test.ts
git commit -m "Sink Personal Systems knowledge into depth zones"
```

### Task 2: Test descent math, sonar search, presentation, and cleanup

**Files:**
- Create: `src/components/knowledge-worlds/personal-ruins/personalRuinsRuntime.ts`
- Modify: `tests/personalRuins.test.ts`

- [ ] **Step 1: Add failing runtime tests**

Append:

```ts
import {
  cameraYForPersonalDepth,
  disposePersonalRuinsResources,
  filterPersonalMemories,
  selectPersonalRuinsPresentation,
} from '../src/components/knowledge-worlds/personal-ruins/personalRuinsRuntime.ts'

test('ruins camera descends with semantic depth', () => {
  assert.equal(cameraYForPersonalDepth('surface-gate'), 6)
  assert.equal(cameraYForPersonalDepth('concept-ruins'), 2.4)
  assert.equal(cameraYForPersonalDepth('review-trench'), -6)
})

test('sonar index searches canonical memory content', () => {
  const matches = filterPersonalMemories(
    getPersonalRuinsProjection().memories,
    {
      query: 'creative output',
      form: 'memory-monument',
      status: 'in-practice',
      revisionState: 'unrevised',
      updatedAfter: '2026-01-01',
    }
  )
  assert.deepEqual(matches.map((item) => item.entrySlug), ['creative-output-loop'])
})

test('ruins choose independent sonar and recovery paths', () => {
  assert.equal(selectPersonalRuinsPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }), 'scene')
  assert.equal(selectPersonalRuinsPresentation({ compact: true, reducedMotion: false, webglUnavailable: false }), 'sonar')
  assert.equal(selectPersonalRuinsPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }), 'recovery-sonar')
})

test('ruins cleanup disposes all owned resources', () => {
  const calls: string[] = []
  disposePersonalRuinsResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})
```

- [ ] **Step 2: Implement local runtime behavior**

Create `personalRuinsRuntime.ts`:

```ts
import {
  PERSONAL_DEPTHS,
  type PersonalMemoryNode,
  type PersonalDepthSlug,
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
```

- [ ] **Step 3: Verify runtime tests**

```powershell
node --test tests/personalRuins.test.ts
```

Expected: 8 tests pass.

- [ ] **Step 4: Commit runtime behavior**

```powershell
git add src/components/knowledge-worlds/personal-ruins/personalRuinsRuntime.ts tests/personalRuins.test.ts
git commit -m "Define Personal Ruins descent and sonar behavior"
```

### Task 3: Implement independent depth and memory routing

**Files:**
- Create: `src/components/knowledge-worlds/personal-ruins/personalRuinsRouting.ts`
- Modify: `tests/personalRuins.test.ts`

- [ ] **Step 1: Add failing routing tests**

Append:

```ts
import {
  parsePersonalRuinsState,
  serializePersonalRuinsState,
} from '../src/components/knowledge-worlds/personal-ruins/personalRuinsRouting.ts'

test('ruins routing restores a memory at its depth', () => {
  assert.deepEqual(
    parsePersonalRuinsState('?depth=memory-vault&memory=creative-output-loop'),
    {
      depthSlug: 'memory-vault',
      memorySlug: 'creative-output-loop',
      invalidReason: undefined,
    }
  )
})

test('ruins routing keeps a valid depth for a misplaced memory', () => {
  const state = parsePersonalRuinsState(
    '?depth=surface-gate&memory=creative-output-loop'
  )
  assert.equal(state.depthSlug, 'surface-gate')
  assert.equal(state.memorySlug, undefined)
  assert.ok(state.invalidReason)
})

test('ruins routing recovers unknown depth at Surface Gate', () => {
  const state = parsePersonalRuinsState('?depth=missing&memory=missing')
  assert.equal(state.depthSlug, 'surface-gate')
  assert.equal(state.memorySlug, undefined)
  assert.ok(state.invalidReason)
})

test('ruins routing serializes only depth and memory', () => {
  assert.equal(
    serializePersonalRuinsState({
      depthSlug: 'review-trench',
      memorySlug: 'clothingrecycler-retrospective',
    }),
    '/knowledge/personal-systems?depth=review-trench&memory=clothingrecycler-retrospective'
  )
})
```

- [ ] **Step 2: Implement routing**

Create `personalRuinsRouting.ts` with `PersonalRuinsState`. Parse only `depth` and `memory` against the ruins arrays. Unknown depth returns `surface-gate`, no memory, and a warning. Unknown or misplaced memory preserves the valid depth, closes detail, and reports a warning. Every successful parse explicitly returns `invalidReason: undefined` so it satisfies the exact deep-equality contract above. Serialize with `URLSearchParams({ depth })`, then append `memory` only when defined. Use a relative import to `personalRuinsData.ts` so the Node test runner resolves it directly.

- [ ] **Step 3: Verify routing**

```powershell
node --test tests/personalRuins.test.ts
```

Expected: 12 tests pass.

- [ ] **Step 4: Commit routing**

```powershell
git add src/components/knowledge-worlds/personal-ruins/personalRuinsRouting.ts tests/personalRuins.test.ts
git commit -m "Give Personal Ruins independent URL state"
```

### Task 4: Build the semantic sonar index and memory detail

**Files:**
- Create: `src/components/knowledge-worlds/personal-ruins/PersonalRuinsFallback.tsx`
- Create: `src/components/knowledge-worlds/personal-ruins/PersonalMemoryDetail.tsx`
- Create: `src/components/knowledge-worlds/personal-ruins/personalRuins.module.css`

- [ ] **Step 1: Implement the sonar experience**

`PersonalRuinsFallback.tsx` renders a semantic `h2` named “Personal Sonar Index”, a depth gauge from 0 to 150 meters, six depth links, query, age/date, canonical status, output type, memory form, and revision-state controls, and memory echoes. Pass every control to `filterPersonalMemories`. With all controls at defaults it shows the active depth; any active query or category filter spans all depths. Every echo exposes title, age/update date, status, form, and a coherent depth/memory URL. The no-WebGL path adds a recovery notice but preserves every depth, memory, source, Orbit link, and Judgment Map link.

Use this contract:

```tsx
export function PersonalRuinsFallback({
  activeDepthSlug,
  memories,
  language,
  recovery,
}: {
  activeDepthSlug: PersonalDepthSlug
  memories: ResolvedPersonalMemoryNode[]
  language: 'en' | 'zh'
  recovery: boolean
})
```

- [ ] **Step 2: Implement semantic memory detail**

`PersonalMemoryDetail.tsx` renders canonical title, summary, judgment, status, staleness, created/update/review dates, revision history, related posts/projects, and sources inside an `article`. Revised and overturned material must have textual status, not a broken-looking visual alone. Closing preserves depth and removes memory. Opening focuses the heading; Escape returns focus to the echo trigger.

- [ ] **Step 3: Add ruins-exclusive styles**

Create `personalRuins.module.css` with `.world`, `.descentTrack`, `.stickyScene`, `.depthGauge`, `.sonarIndex`, `.echoList`, `.memoryDetail`, `.warning`, and `.recovery`. Use deep navy, bioluminescent cyan, sediment brown, worn stone, and warning coral. Provide dark/light contrast, visible focus, 44-pixel touch targets, and a reduced-motion block that removes pulses and transitions.

- [ ] **Step 4: Verify compilation and commit**

```powershell
npm run lint
npm run build
git add src/components/knowledge-worlds/personal-ruins
git commit -m "Build the Personal Ruins sonar index"
```

Expected: lint and build exit `0` after Task 6 imports the components.

### Task 5: Build the scroll-controlled Three.js descent

**Files:**
- Create: `src/components/knowledge-worlds/personal-ruins/PersonalRuinsScene.tsx`

- [ ] **Step 1: Implement the independent scene API**

```tsx
export function PersonalRuinsScene({
  activeDepthSlug,
  memories,
  onUnavailable,
}: {
  activeDepthSlug: PersonalDepthSlug
  memories: ResolvedPersonalMemoryNode[]
  onUnavailable: () => void
})
```

Build the Surface Gate, tidepool sediment, broken concept columns, learning-current particles, memory monument, and review trench at their own Y depths. Move the camera toward `cameraYForPersonalDepth(activeDepthSlug)` while the world owner controls active depth from semantic scroll sections. The scene does not hijack wheel or touch events. Add fog and lighting that change gradually with depth but keep active depth identifiable through text outside canvas. Cap pixel ratio at `1.6`, pause on hidden document or offscreen host, and resize from host bounds. Cleanup cancels the frame, removes listeners, disconnects the observer, calls `disposePersonalRuinsResources`, removes the canvas, and clears the host. Renderer failure calls `onUnavailable`.

- [ ] **Step 2: Keep content outside WebGL**

The canvas is `aria-hidden`. Depth headings, memory links, status, revision history, and sources remain semantic HTML next to the scene.

- [ ] **Step 3: Verify and commit the scene**

```powershell
npm run lint
npm run build
git add src/components/knowledge-worlds/personal-ruins/PersonalRuinsScene.tsx
git commit -m "Render the Personal Systems undersea descent"
```

Expected: lint and build exit `0` with no Three.js, hook, or accessibility errors.

### Task 6: Integrate the Personal Systems route

**Files:**
- Create: `src/components/knowledge-worlds/personal-ruins/PersonalRuinsWorld.tsx`
- Create: `src/app/knowledge/personal-systems/page.tsx`
- Create: `src/app/knowledge/personal-systems/error.tsx`
- Create: `src/app/knowledge/personal-systems/loading.tsx`

- [ ] **Step 1: Build the client world owner**

`PersonalRuinsWorld.tsx` renders one root `<main data-atlas-world="personal-systems">` with a first-focusable “Skip spatial navigation” link targeting the always-present semantic depth navigation and memory list, parses independent state, owns compact/reduced-motion/WebGL state, and selects its route-local presentation. Scene mode renders six semantic depth sections within a descent track and uses `IntersectionObserver` to `router.replace` the active depth without adding history entries. Explicit depth and memory links use `router.push`. A direct valid depth scrolls into view once after hydration. Render memory detail only when the selected node belongs to the active depth. Display warnings in `role="status"` and expose `/knowledge` and `/knowledge/judgments?planet=personal-systems`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/personal-systems/page.tsx`:

```tsx
import type { Metadata } from 'next'

import PersonalRuinsWorld from '@/components/knowledge-worlds/personal-ruins/PersonalRuinsWorld'
import { getPersonalRuinsProjection } from '@/lib/knowledge-worlds/personalRuinsData'

export const metadata: Metadata = {
  title: 'Personal Systems Undersea Ruins | Knowledge Atlas',
  description: 'Descend through ideas, learning, memory, creative output, and self-review.',
  alternates: { canonical: '/knowledge/personal-systems' },
}

export default function PersonalSystemsWorldPage() {
  return <PersonalRuinsWorld projection={getPersonalRuinsProjection()} />
}
```

- [ ] **Step 3: Add route-local loading and error states**

`loading.tsx` renders an accessible “Calibrating sonar” panel. `error.tsx` is a client component with Retry, Surface Gate, Orbit, and Judgment Map actions. It imports only Personal Ruins styles and no shared world fallback.

- [ ] **Step 4: Verify route integration**

```powershell
node --test tests/personalRuins.test.ts
npm run lint
npm run build
```

Expected: 12 targeted tests pass and `/knowledge/personal-systems` appears in the production route list.

- [ ] **Step 5: Commit the route**

```powershell
git add src/app/knowledge/personal-systems src/components/knowledge-worlds/personal-ruins
git commit -m "Open the Personal Systems undersea ruins"
```

### Task 7: Complete browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/personal-systems-*.png`

- [ ] **Step 1: Verify valid deep descent**

Open `http://127.0.0.1:3001/knowledge/personal-systems?depth=memory-vault&memory=creative-output-loop` at 1440 by 1000. Confirm Memory Vault is active, the page reaches that semantic section, memory detail is readable HTML, and the console has zero errors.

- [ ] **Step 2: Verify scroll and revision behavior**

Descend through all six sections and confirm URL depth replacement follows the visible section. Open the ClothingRecycler record in Review Trench and confirm revision/status language is explicit rather than visual-only.

- [ ] **Step 3: Verify invalid and fallback paths**

Open `?depth=missing&memory=missing` and confirm Surface Gate remains usable with a warning. Capture desktop, mobile 390 by 844, desktop reduced motion, and no-WebGL screenshots; all six depths and four unique public entries must remain reachable.

- [ ] **Step 4: Verify lifecycle**

Navigate Personal Systems → Orbit → Personal Systems three times. Confirm one canvas, one active depth observer set, and zero console errors after each return.

- [ ] **Step 5: Run final route gates**

```powershell
node --test tests/personalRuins.test.ts
npm run lint
npm run build
```

Expected: every command exits `0`.

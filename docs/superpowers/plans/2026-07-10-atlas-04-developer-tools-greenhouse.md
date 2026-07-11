# Developer Tools Artificial Greenhouse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/developer-tools` as an independent artificial greenhouse where real tool maturity, health, automation, evaluation, and reliability evidence drive the visual state.

**Architecture:** A greenhouse projection maps canonical Developer Tools entries into six cultivation zones. This route owns `zone` and `tool` state, status-to-growth encoding, a free-inspection Three.js greenhouse, a semantic field guide, no-WebGL recovery, and its complete lifecycle.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define the greenhouse projection

**Files:**
- Create: `src/lib/knowledge-worlds/developerGreenhouseData.ts`
- Create: `tests/developerGreenhouse.test.ts`

- [ ] **Step 1: Write failing projection tests**

Create `tests/developerGreenhouse.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  GREENHOUSE_PLANTS,
  GREENHOUSE_ZONES,
  getDeveloperGreenhouseProjection,
} from '../src/lib/knowledge-worlds/developerGreenhouseData.ts'

test('greenhouse defines the six approved zones', () => {
  assert.deepEqual(
    GREENHOUSE_ZONES.map((zone) => zone.slug),
    [
      'seed-bench',
      'grafting-lab',
      'diagnostic-conservatory',
      'automation-irrigation',
      'evaluation-plot',
      'reliability-canopy',
    ]
  )
})

test('greenhouse places every public Developer Tools entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('developer-tools').map((entry) => entry.slug)
  )
  const placed = new Set(GREENHOUSE_PLANTS.map((plant) => plant.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('greenhouse plant ids are unique and resolve canonical entries', () => {
  const projection = getDeveloperGreenhouseProjection()
  assert.equal(new Set(projection.plants.map((plant) => plant.id)).size, projection.plants.length)
  assert.ok(projection.plants.every((plant) => plant.entry.slug === plant.entrySlug))
})

test('every legacy Developer Tools continent maps to a zone', () => {
  const legacy = getAtlasPlanet('developer-tools')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(GREENHOUSE_ZONES.flatMap((zone) => zone.legacyContinentSlugs))
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/developerGreenhouse.test.ts
```

Expected: FAIL because the greenhouse data module does not exist.

- [ ] **Step 3: Implement greenhouse-owned data**

Create `src/lib/knowledge-worlds/developerGreenhouseData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type GreenhouseZoneSlug =
  | 'seed-bench'
  | 'grafting-lab'
  | 'diagnostic-conservatory'
  | 'automation-irrigation'
  | 'evaluation-plot'
  | 'reliability-canopy'

export type GreenhouseZone = {
  slug: GreenhouseZoneSlug
  title: LocaleText
  legacyContinentSlugs: string[]
  bed: readonly [number, number]
}

export type GreenhousePlant = {
  id: string
  zoneSlug: GreenhouseZoneSlug
  entrySlug: string
  specimen: 'seed' | 'graft' | 'diagnostic' | 'channel' | 'evaluation' | 'canopy'
  position: readonly [number, number, number]
}

export const GREENHOUSE_ZONES: GreenhouseZone[] = [
  { slug: 'seed-bench', title: { en: 'Seed Bench', zh: '种子工作台' }, legacyContinentSlugs: ['ai-native-tool-design'], bed: [0, 0] },
  { slug: 'grafting-lab', title: { en: 'Grafting Lab', zh: '嫁接实验室' }, legacyContinentSlugs: ['prompt-agent-workflow-design'], bed: [1, 0] },
  { slug: 'diagnostic-conservatory', title: { en: 'Diagnostic Conservatory', zh: '诊断温室' }, legacyContinentSlugs: ['debugging-error-repair'], bed: [2, 0] },
  { slug: 'automation-irrigation', title: { en: 'Automation Irrigation', zh: '自动化灌溉区' }, legacyContinentSlugs: ['workflow-automation'], bed: [0, 1] },
  { slug: 'evaluation-plot', title: { en: 'Evaluation Plot', zh: '评估试验田' }, legacyContinentSlugs: ['tool-evaluation'], bed: [1, 1] },
  { slug: 'reliability-canopy', title: { en: 'Reliability Canopy', zh: '可靠性冠层' }, legacyContinentSlugs: ['ai-coding-workflow', 'devex-reliability'], bed: [2, 1] },
]

export const GREENHOUSE_PLANTS: GreenhousePlant[] = [
  { id: 'seed-model-catalog', zoneSlug: 'seed-bench', entrySlug: 'model-catalog-builder-evidence', specimen: 'seed', position: [-4, 0, 2] },
  { id: 'graft-agent-harness', zoneSlug: 'grafting-lab', entrySlug: 'agent-harness-before-autonomy', specimen: 'graft', position: [0, 0, 2] },
  { id: 'diagnostic-errorpare', zoneSlug: 'diagnostic-conservatory', entrySlug: 'errorpare-debug-loop', specimen: 'diagnostic', position: [4, 0, 2] },
  { id: 'channel-multi-agent', zoneSlug: 'automation-irrigation', entrySlug: 'multi-agent-team-patterns', specimen: 'channel', position: [-4, 0, -2] },
  { id: 'evaluation-model-catalog', zoneSlug: 'evaluation-plot', entrySlug: 'model-catalog-builder-evidence', specimen: 'evaluation', position: [0, 0, -2] },
  { id: 'canopy-human-review', zoneSlug: 'reliability-canopy', entrySlug: 'ai-coding-workflow-human-review', specimen: 'canopy', position: [4, 0, -2] },
]

export type ResolvedGreenhousePlant = GreenhousePlant & { entry: AtlasEntry }

export function getDeveloperGreenhouseProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('developer-tools').map((entry) => [entry.slug, entry])
  )
  const plants: ResolvedGreenhousePlant[] = GREENHOUSE_PLANTS.map((plant) => {
    const entry = entryBySlug.get(plant.entrySlug)
    if (!entry) throw new Error(`Missing Developer Tools entry ${plant.entrySlug}`)
    return { ...plant, entry }
  })
  return { zones: GREENHOUSE_ZONES, plants }
}
```

- [ ] **Step 4: Verify projection integrity**

```powershell
node --test tests/developerGreenhouse.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/developerGreenhouseData.ts tests/developerGreenhouse.test.ts
git commit -m "Plant Developer Tools knowledge in greenhouse zones"
```

### Task 2: Encode canonical status as local growth and health

**Files:**
- Create: `src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRuntime.ts`
- Modify: `tests/developerGreenhouse.test.ts`

- [ ] **Step 1: Add failing encoding tests**

Append:

```ts
import {
  disposeDeveloperGreenhouseResources,
  filterGreenhousePlants,
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
  selectDeveloperGreenhousePresentation,
} from '../src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRuntime.ts'

test('greenhouse growth covers every Atlas status', () => {
  assert.deepEqual(
    [
      'observing',
      'working-hypothesis',
      'in-practice',
      'verified',
      'revised',
      'draft',
      'needs-review',
    ].map((status) => greenhouseGrowthForStatus(status as Parameters<typeof greenhouseGrowthForStatus>[0])),
    ['seed', 'graft', 'growing', 'canopy', 'growing', 'seed', 'stressed']
  )
})

test('greenhouse health reflects canonical staleness', () => {
  assert.equal(greenhouseHealthForStaleness('fresh'), 'healthy')
  assert.equal(greenhouseHealthForStaleness('needs-review'), 'inspect')
  assert.equal(greenhouseHealthForStaleness('stale'), 'stressed')
  assert.equal(greenhouseHealthForStaleness('archived'), 'dormant')
})

test('field guide searches canonical tool evidence', () => {
  const matches = filterGreenhousePlants(
    getDeveloperGreenhouseProjection().plants,
    {
      query: 'Errorpare',
      growth: 'growing',
      health: 'healthy',
      hasProjectEvidence: true,
    }
  )
  assert.deepEqual(matches.map((plant) => plant.entrySlug), ['errorpare-debug-loop'])
})

test('greenhouse presentation and cleanup are route-local', () => {
  assert.equal(selectDeveloperGreenhousePresentation({ compact: false, reducedMotion: false, webglUnavailable: false }), 'scene')
  assert.equal(selectDeveloperGreenhousePresentation({ compact: true, reducedMotion: false, webglUnavailable: false }), 'field-guide')
  assert.equal(selectDeveloperGreenhousePresentation({ compact: false, reducedMotion: false, webglUnavailable: true }), 'recovery-guide')

  const calls: string[] = []
  disposeDeveloperGreenhouseResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})
```

- [ ] **Step 2: Implement the local encoding**

Create `developerGreenhouseRuntime.ts`:

```ts
import type {
  AtlasEntryType,
  AtlasStaleness,
  AtlasStatus,
} from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  GreenhouseZoneSlug,
  ResolvedGreenhousePlant,
} from '../../../lib/knowledge-worlds/developerGreenhouseData.ts'

export type GreenhouseGrowth = 'seed' | 'graft' | 'growing' | 'canopy' | 'stressed'
export type GreenhouseHealth = 'healthy' | 'inspect' | 'stressed' | 'dormant'
export type DeveloperGreenhousePresentation = 'scene' | 'field-guide' | 'recovery-guide'

export function greenhouseGrowthForStatus(status: AtlasStatus): GreenhouseGrowth {
  switch (status) {
    case 'observing':
    case 'draft':
      return 'seed'
    case 'working-hypothesis':
      return 'graft'
    case 'in-practice':
    case 'revised':
      return 'growing'
    case 'verified':
      return 'canopy'
    case 'needs-review':
      return 'stressed'
  }
}

export function greenhouseHealthForStaleness(staleness: AtlasStaleness): GreenhouseHealth {
  const healthByStaleness: Record<AtlasStaleness, GreenhouseHealth> = {
    fresh: 'healthy',
    'needs-review': 'inspect',
    stale: 'stressed',
    archived: 'dormant',
  }
  return healthByStaleness[staleness]
}

export function selectDeveloperGreenhousePresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): DeveloperGreenhousePresentation {
  if (input.webglUnavailable) return 'recovery-guide'
  if (input.compact || input.reducedMotion) return 'field-guide'
  return 'scene'
}

export function filterGreenhousePlants(
  plants: ResolvedGreenhousePlant[],
  filters: {
    query?: string
    zoneSlug?: GreenhouseZoneSlug | 'all'
    growth?: GreenhouseGrowth | 'all'
    health?: GreenhouseHealth | 'all'
    entryType?: AtlasEntryType | 'all'
    status?: AtlasStatus | 'all'
    hasProjectEvidence?: boolean | 'all'
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return plants.filter(({ entry, specimen, zoneSlug }) => {
    const searchable = [entry.slug, entry.title.en, entry.title.zh, entry.summary.en, entry.summary.zh, specimen]
      .join(' ')
      .toLocaleLowerCase()
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.zoneSlug || filters.zoneSlug === 'all' || zoneSlug === filters.zoneSlug) &&
      (!filters.growth || filters.growth === 'all' || greenhouseGrowthForStatus(entry.status) === filters.growth) &&
      (!filters.health || filters.health === 'all' || greenhouseHealthForStaleness(entry.staleness) === filters.health) &&
      (!filters.entryType || filters.entryType === 'all' || entry.type === filters.entryType) &&
      (!filters.status || filters.status === 'all' || entry.status === filters.status) &&
      (filters.hasProjectEvidence === undefined || filters.hasProjectEvidence === 'all' ||
        (entry.relatedProjectSlugs.length > 0) === filters.hasProjectEvidence)
    )
  })
}

type Disposable = { dispose: () => void }
export function disposeDeveloperGreenhouseResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}
```

- [ ] **Step 3: Verify the encoding contract**

```powershell
node --test tests/developerGreenhouse.test.ts
```

Expected: 8 tests pass.

- [ ] **Step 4: Commit the encoding**

```powershell
git add src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRuntime.ts tests/developerGreenhouse.test.ts
git commit -m "Encode tool maturity as greenhouse growth"
```

### Task 3: Implement independent zone and tool routing

**Files:**
- Create: `src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRouting.ts`
- Modify: `tests/developerGreenhouse.test.ts`

- [ ] **Step 1: Add failing routing tests**

Append:

```ts
import {
  parseDeveloperGreenhouseState,
  serializeDeveloperGreenhouseState,
} from '../src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRouting.ts'

test('greenhouse routing restores a tool in its zone', () => {
  assert.deepEqual(
    parseDeveloperGreenhouseState('?zone=reliability-canopy&tool=ai-coding-workflow-human-review'),
    {
      zoneSlug: 'reliability-canopy',
      toolSlug: 'ai-coding-workflow-human-review',
      invalidReason: undefined,
    }
  )
})

test('greenhouse routing keeps a valid zone for a misplaced tool', () => {
  const state = parseDeveloperGreenhouseState(
    '?zone=seed-bench&tool=errorpare-debug-loop'
  )
  assert.equal(state.zoneSlug, 'seed-bench')
  assert.equal(state.toolSlug, undefined)
  assert.ok(state.invalidReason)
})

test('greenhouse routing recovers an unknown zone at Seed Bench', () => {
  const state = parseDeveloperGreenhouseState('?zone=missing&tool=missing')
  assert.equal(state.zoneSlug, 'seed-bench')
  assert.equal(state.toolSlug, undefined)
  assert.ok(state.invalidReason)
})

test('greenhouse routing serializes only zone and tool', () => {
  assert.equal(
    serializeDeveloperGreenhouseState({
      zoneSlug: 'diagnostic-conservatory',
      toolSlug: 'errorpare-debug-loop',
    }),
    '/knowledge/developer-tools?zone=diagnostic-conservatory&tool=errorpare-debug-loop'
  )
})
```

- [ ] **Step 2: Implement routing**

Create `developerGreenhouseRouting.ts` with `DeveloperGreenhouseState`. Parse only `zone` and `tool` against `GREENHOUSE_ZONES` and `GREENHOUSE_PLANTS`. Unknown zone returns `seed-bench` with a warning and no tool. A missing or misplaced tool keeps the valid zone and returns a warning. Every successful parse explicitly returns `invalidReason: undefined` so it satisfies the exact deep-equality contract above. Serialize exact state with `URLSearchParams({ zone })`, then append `tool` only when defined. Use a relative import to `developerGreenhouseData.ts` for Node-test compatibility.

- [ ] **Step 3: Verify routing**

```powershell
node --test tests/developerGreenhouse.test.ts
```

Expected: 12 tests pass.

- [ ] **Step 4: Commit routing**

```powershell
git add src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRouting.ts tests/developerGreenhouse.test.ts
git commit -m "Give the greenhouse independent URL state"
```

### Task 4: Build the semantic field guide and tool detail

**Files:**
- Create: `src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseFallback.tsx`
- Create: `src/components/knowledge-worlds/developer-greenhouse/GreenhouseToolDetail.tsx`
- Create: `src/components/knowledge-worlds/developer-greenhouse/developerGreenhouse.module.css`

- [ ] **Step 1: Implement the field guide**

`DeveloperGreenhouseFallback.tsx` renders six zone links, query, growth, health, entry-type/task, canonical status/reliability, and project-evidence controls, and plant cards. Pass all controls to `filterGreenhousePlants`. Each card displays canonical title and summary plus growth from `greenhouseGrowthForStatus(entry.status)` and health from `greenhouseHealthForStaleness(entry.staleness)`. With all filters at defaults, show only the active zone; with any active filter, search every zone. The recovery guide adds a visible no-WebGL notice without losing navigation, content, sources, Orbit, or Judgment Map.

Use this prop contract:

```tsx
export function DeveloperGreenhouseFallback({
  activeZoneSlug,
  plants,
  language,
  recovery,
}: {
  activeZoneSlug: GreenhouseZoneSlug
  plants: ResolvedGreenhousePlant[]
  language: 'en' | 'zh'
  recovery: boolean
})
```

- [ ] **Step 2: Implement tool detail**

`GreenhouseToolDetail.tsx` is an `article` that renders canonical title, summary, judgment, status, staleness, related posts/projects, direct sources, last review, and revision notes. Closing preserves the zone and removes `tool`. Opening moves focus to the heading; Escape returns focus to the triggering plant card.

- [ ] **Step 3: Add exclusive greenhouse styles**

Create `developerGreenhouse.module.css` with `.world`, `.greenhouseHeader`, `.zoneNav`, `.fieldGuide`, `.plantGrid`, `.plantCard`, `.growthBadge`, `.healthBadge`, `.detail`, `.scene`, `.warning`, and `.recovery`. Use glass, chlorophyll green, irrigation cyan, soil, and safety-orange accents. Add dark mode, visible focus, touch sizing, and a motion-free media query. Do not place greenhouse styles in `globals.css`.

- [ ] **Step 4: Verify compilation**

```powershell
npm run lint
npm run build
```

Expected: both commands exit `0` after Task 6 imports these components.

- [ ] **Step 5: Commit the field guide**

```powershell
git add src/components/knowledge-worlds/developer-greenhouse
git commit -m "Build the greenhouse field guide"
```

### Task 5: Build the free-inspection Three.js greenhouse

**Files:**
- Create: `src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseScene.tsx`

- [ ] **Step 1: Implement the route-owned scene**

Use this public contract:

```tsx
export function DeveloperGreenhouseScene({
  activeZoneSlug,
  plants,
  onSelectZone,
  onSelectPlant,
  onUnavailable,
}: {
  activeZoneSlug: GreenhouseZoneSlug
  plants: ResolvedGreenhousePlant[]
  onSelectZone: (slug: GreenhouseZoneSlug) => void
  onSelectPlant: (plant: ResolvedGreenhousePlant) => void
  onUnavailable: () => void
})
```

Build a glasshouse frame and six beds from `GREENHOUSE_ZONES.bed`. Construct each specimen from its own `specimen`, canonical growth, and health: seed is a low sphere, graft is a split stem, growing is stem plus leaves, canopy is a taller branching group, and stressed uses sparse leaves. Raycasting selects beds and plants. Cap pixel ratio at `1.6`; pause when hidden or offscreen. Cleanup cancels the frame, removes resize/pointer/visibility handlers, disconnects the observer, calls `disposeDeveloperGreenhouseResources`, removes the canvas, and clears the host. Renderer failure calls `onUnavailable`.

- [ ] **Step 2: Preserve semantic parity**

The canvas is `aria-hidden`; the world owner keeps a keyboard-operable zone nav and plant list adjacent to it. Growth and health labels exist as text, not only color or geometry.

- [ ] **Step 3: Verify the scene**

```powershell
npm run lint
npm run build
```

Expected: no TypeScript, hook, Three.js, or lint errors.

- [ ] **Step 4: Commit the scene**

```powershell
git add src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseScene.tsx
git commit -m "Render the artificial tool greenhouse"
```

### Task 6: Integrate the Developer Tools route

**Files:**
- Create: `src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseWorld.tsx`
- Create: `src/app/knowledge/developer-tools/page.tsx`
- Create: `src/app/knowledge/developer-tools/error.tsx`
- Create: `src/app/knowledge/developer-tools/loading.tsx`

- [ ] **Step 1: Build the client world owner**

`DeveloperGreenhouseWorld.tsx` renders one root `<main data-atlas-world="developer-tools">` with a first-focusable “Skip spatial navigation” link targeting the always-present semantic zone and plant list, parses `zone`/`tool`, owns compact/reduced-motion/WebGL state, selects its presentation with the local helper, and pushes serialized state without scrolling. Render the scene only in `scene`, the field guide in both semantic modes, and `GreenhouseToolDetail` for a resolved plant. Always show zone navigation, textual growth and health, warning status, `/knowledge`, and `/knowledge/judgments?planet=developer-tools`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/developer-tools/page.tsx`:

```tsx
import type { Metadata } from 'next'

import DeveloperGreenhouseWorld from '@/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseWorld'
import { getDeveloperGreenhouseProjection } from '@/lib/knowledge-worlds/developerGreenhouseData'

export const metadata: Metadata = {
  title: 'Developer Tools Greenhouse | Knowledge Atlas',
  description: 'Inspect tool maturity, debugging, automation, evaluation, and reliability.',
  alternates: { canonical: '/knowledge/developer-tools' },
}

export default function DeveloperToolsWorldPage() {
  return <DeveloperGreenhouseWorld projection={getDeveloperGreenhouseProjection()} />
}
```

- [ ] **Step 3: Add route-local loading and error states**

`loading.tsx` renders a semantic greenhouse preparation panel. `error.tsx` is a client component with Retry, Seed Bench, Orbit, and Judgment Map actions. It imports only greenhouse styles and no other world's component.

- [ ] **Step 4: Verify integration**

```powershell
node --test tests/developerGreenhouse.test.ts
npm run lint
npm run build
```

Expected: 12 targeted tests pass and `/knowledge/developer-tools` appears in the production route list.

- [ ] **Step 5: Commit the route**

```powershell
git add src/app/knowledge/developer-tools src/components/knowledge-worlds/developer-greenhouse
git commit -m "Open the Developer Tools greenhouse route"
```

### Task 7: Complete browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/developer-tools-*.png`

- [ ] **Step 1: Verify valid tool state**

Open `http://127.0.0.1:3001/knowledge/developer-tools?zone=diagnostic-conservatory&tool=errorpare-debug-loop` at 1440 by 1000. Confirm Diagnostic Conservatory is active, growth and health are textual, detail is semantic, keyboard open/close works, and the console has zero errors.

- [ ] **Step 2: Verify invalid recovery**

Open `http://127.0.0.1:3001/knowledge/developer-tools?zone=missing&tool=missing`. Confirm Seed Bench remains visible with a warning and usable field guide.

- [ ] **Step 3: Verify semantic paths and encoding**

Capture desktop, mobile 390 by 844, desktop reduced motion, and no-WebGL screenshots. Confirm all six zones and five unique entries are reachable. Confirm `verified` model-catalog evidence displays canopy growth in both its Seed Bench and Evaluation Plot placements.

- [ ] **Step 4: Verify lifecycle**

Navigate Developer Tools → Orbit → Developer Tools three times. Confirm one canvas, no duplicate pointer response, and zero console errors after each return.

- [ ] **Step 5: Run final route gates**

```powershell
node --test tests/developerGreenhouse.test.ts
npm run lint
npm run build
```

Expected: every command exits `0`.

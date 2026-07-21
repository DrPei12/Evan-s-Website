# Atlas Orbit-to-Space Cutover Implementation Plan

> **For implementation agents:** Execute this plan task by task in checkbox order.

**Goal:** Turn the retained Orbit Hub into a target-lock and launch surface that hands semantic intent to a technically separate `/knowledge/space` scene shell.

**Architecture:** Keep the current Three.js orbit renderer, hoist planet selection to `OrbitStage`, and route both free and directed launch through a versioned `LaunchIntent`. Remove all six-world discovery UI from the Orbit Hub, but defer deleting legacy route code until the replacement release is complete.

**Completion handoff:** Finishing this plan starts R0 in
`docs/atlas-deep-space/plans/renderer-decision-spike.md`; it does not unlock Plan 01
directly. The required order is Plan 00 → Gate R0 capability facts → Space and
Surface Asset Readiness → ordinary Bruno-level human visual approval → Gate R1
playtest/performance/mobile/lifecycle/visual evidence → plain user renderer
decision → Plan 01.

Run `npm ci` and `npm --prefix spikes/atlas-renderer-decision ci` in a clean
checkout before the applicable renderer checks. Keep raw traces and captures
for diagnosis. The accepted Surface product scope is recorded in
`docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json#surfaceProductScope`; it
informs R1 and the renderer decision without acting as another user gate.

**Tech Stack:** Next.js App Router, React, TypeScript, Three.js, Node test runner, Playwright

---

### Task 1: Define stable space entity identities

**Files:**
- Create: `src/lib/knowledge-space/entityDefinitions.ts`
- Create: `tests/knowledgeSpaceEntities.test.ts`

- [ ] **Step 1: Write the failing identity test**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  NAVIGATION_STATION_ID,
  SPACE_ENTITY_IDS,
  SPACE_PLANET_IDS,
  isSpacePlanetId,
} from '../src/lib/knowledge-space/entityDefinitions.ts'

test('space entity IDs contain the six approved planets and navigation station', () => {
  assert.deepEqual(SPACE_PLANET_IDS, [
    'ai-research',
    'ai-agents',
    'rag',
    'developer-tools',
    'product-judgment',
    'personal-systems',
  ])
  assert.deepEqual(SPACE_ENTITY_IDS, [...SPACE_PLANET_IDS, 'atlas-navigation-station'])
  assert.equal(NAVIGATION_STATION_ID, 'atlas-navigation-station')
  assert.equal(isSpacePlanetId('rag'), true)
  assert.equal(isSpacePlanetId('atlas-navigation-station'), false)
  assert.equal(isSpacePlanetId('missing'), false)
})
```

- [ ] **Step 2: Run the test and verify the missing-module failure**

Run: `node --test tests/knowledgeSpaceEntities.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `entityDefinitions.ts`.

- [ ] **Step 3: Implement the identity registry**

```ts
import type { AtlasPlanetSlug } from '../knowledgeAtlasTypes.ts'

export const SPACE_PLANET_IDS = [
  'ai-research',
  'ai-agents',
  'rag',
  'developer-tools',
  'product-judgment',
  'personal-systems',
] as const satisfies readonly AtlasPlanetSlug[]

export type SpacePlanetId = (typeof SPACE_PLANET_IDS)[number]

export const NAVIGATION_STATION_ID = 'atlas-navigation-station' as const

export const SPACE_ENTITY_IDS = [
  ...SPACE_PLANET_IDS,
  NAVIGATION_STATION_ID,
] as const

export type SpaceEntityId = (typeof SPACE_ENTITY_IDS)[number]

const planetIds = new Set<string>(SPACE_PLANET_IDS)

export function isSpacePlanetId(value: string | null | undefined): value is SpacePlanetId {
  return typeof value === 'string' && planetIds.has(value)
}
```

- [ ] **Step 4: Run the focused test**

Run: `node --test tests/knowledgeSpaceEntities.test.ts`

Expected: PASS, 1 test.

- [ ] **Step 5: Commit the identity contract**

```powershell
git add src/lib/knowledge-space/entityDefinitions.ts tests/knowledgeSpaceEntities.test.ts
git commit -m "feat: define Atlas space entity identities"
```

### Task 2: Add the versioned LaunchIntent URL contract

**Files:**
- Create: `src/lib/knowledge-space/launchIntent.ts`
- Create: `tests/knowledgeSpaceLaunchIntent.test.ts`

- [ ] **Step 1: Write failing parse and serialization tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildSpaceHref,
  parseLaunchIntent,
} from '../src/lib/knowledge-space/launchIntent.ts'

test('free exploration serializes without a target', () => {
  assert.equal(buildSpaceHref({ mode: 'explore' }), '/knowledge/space?mode=explore')
  assert.deepEqual(parseLaunchIntent(new URLSearchParams('mode=explore')), {
    intent: { version: 1, mode: 'explore', autopilot: false, source: 'orbit-hub' },
  })
})

test('directed launch preserves a valid target and enables autopilot', () => {
  assert.equal(
    buildSpaceHref({ mode: 'targeted', targetId: 'rag' }),
    '/knowledge/space?mode=targeted&target=rag'
  )
  assert.deepEqual(parseLaunchIntent(new URLSearchParams('mode=targeted&target=rag')), {
    intent: {
      version: 1,
      mode: 'targeted',
      targetId: 'rag',
      autopilot: true,
      source: 'orbit-hub',
    },
  })
})

test('direct route entry and invalid targets recover to exploration', () => {
  assert.deepEqual(parseLaunchIntent(new URLSearchParams()), {
    intent: { version: 1, mode: 'explore', autopilot: false, source: 'orbit-hub' },
  })
  assert.deepEqual(parseLaunchIntent(new URLSearchParams('mode=targeted&target=missing')), {
    intent: { version: 1, mode: 'explore', autopilot: false, source: 'orbit-hub' },
    invalidReason: 'Unknown Atlas space target “missing”. Free exploration remains available.',
  })
})
```

- [ ] **Step 2: Verify failure before implementation**

Run: `node --test tests/knowledgeSpaceLaunchIntent.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement the route contract**

```ts
import { isSpacePlanetId, type SpacePlanetId } from './entityDefinitions.ts'

export type LaunchIntent =
  | { version: 1; mode: 'explore'; autopilot: false; source: 'orbit-hub' }
  | {
      version: 1
      mode: 'targeted'
      targetId: SpacePlanetId
      autopilot: true
      source: 'orbit-hub'
    }

export type LaunchRequest =
  | { mode: 'explore' }
  | { mode: 'targeted'; targetId: SpacePlanetId }

export function buildSpaceHref(request: LaunchRequest) {
  const params = new URLSearchParams({ mode: request.mode })
  if (request.mode === 'targeted') params.set('target', request.targetId)
  return `/knowledge/space?${params.toString()}`
}

export function parseLaunchIntent(params: URLSearchParams): {
  intent: LaunchIntent
  invalidReason?: string
} {
  const explore: LaunchIntent = {
    version: 1,
    mode: 'explore',
    autopilot: false,
    source: 'orbit-hub',
  }
  if (params.get('mode') !== 'targeted') return { intent: explore }

  const targetId = params.get('target')
  if (!isSpacePlanetId(targetId)) {
    return {
      intent: explore,
      invalidReason: `Unknown Atlas space target “${targetId ?? ''}”. Free exploration remains available.`,
    }
  }
  return {
    intent: {
      version: 1,
      mode: 'targeted',
      targetId,
      autopilot: true,
      source: 'orbit-hub',
    },
  }
}
```

- [ ] **Step 4: Run both space contract tests**

Run: `node --test tests/knowledgeSpaceEntities.test.ts tests/knowledgeSpaceLaunchIntent.test.ts`

Expected: PASS, 4 tests.

- [ ] **Step 5: Commit the launch contract**

```powershell
git add src/lib/knowledge-space/launchIntent.ts tests/knowledgeSpaceLaunchIntent.test.ts
git commit -m "feat: add Atlas launch intent contract"
```

### Task 3: Remove legacy discovery from the Orbit Hub server/client boundary

**Files:**
- Modify: `src/app/knowledge/page.tsx:1-82`
- Modify: `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx:1-118`
- Modify: `src/components/knowledge-atlas/types.ts:1-91`
- Create: `tests/knowledgeAtlasCutover.test.ts`

- [ ] **Step 1: Write the source-level cutover test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('Orbit Hub no longer exposes the revoked six-world discovery UI', () => {
  const serverPage = read('../src/app/knowledge/page.tsx')
  const clientPage = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  for (const revoked of [
    'AtlasSearch',
    'AtlasIndexMode',
    'RecentAtlasUpdates',
    'MiniPlanetNav',
    '/knowledge/judgments',
    'getKnowledgeWorldPath',
  ]) {
    assert.doesNotMatch(clientPage, new RegExp(revoked.replaceAll('/', '\\/')))
  }
  for (const revoked of [
    'getBlogPosts',
    'getProjectSummaries',
    'getRecentAtlasUpdates',
    'getAtlasIndexGroups',
    'getClaims',
  ]) {
    assert.doesNotMatch(serverPage, new RegExp(revoked))
  }
  assert.match(clientPage, /OrbitStage/)
  assert.match(serverPage, /getAtlasPlanets/)
})
```

- [ ] **Step 2: Verify the test catches current legacy imports**

Run: `node --test tests/knowledgeAtlasCutover.test.ts`

Expected: FAIL on `AtlasSearch` or another revoked symbol.

- [ ] **Step 3: Narrow the server props**

Change `KnowledgeAtlasPageProps` to:

```ts
export type KnowledgeAtlasPageProps = {
  initialWarning?: string
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
}
```

In `src/app/knowledge/page.tsx`, keep only `getAtlasPlanets()`, `getAtlasVisualSystem()`, `computeCrossDomainConnections()`, and the minimum public entries required to compute connection lines. Do not pass entries or legacy navigation data to the client.

Replace the `KnowledgeAtlasPage` invocation with:

```tsx
<KnowledgeAtlasPage
  initialWarning={resolution.invalidReason}
  visualSystem={getAtlasVisualSystem(planets)}
  connections={computeCrossDomainConnections(getPublicAtlasEntries())}
/>
```

The entries remain server-only in this phase because the retained orbit lines still derive from them.

- [ ] **Step 4: Reduce KnowledgeAtlasPage to OrbitStage plus launch orchestration slot**

Remove the Judgment Map link, side rail, search, recent updates, index, legend, and 2D planet navigation. Keep the root marker and the current `OrbitStage` contract for this checkpoint:

```tsx
return (
  <main
    data-atlas-orbit
    className="knowledge-atlas-root min-h-screen bg-[#faf8f1] pt-16 text-neutral-950 dark:bg-[#0f0f0d] dark:text-white"
  >
    {initialWarning && <p role="status">{initialWarning}</p>}
    <OrbitStage
      visualSystem={visualSystem}
      connections={connections}
      language={language}
      onSelectPlanet={ignoreLegacyEntry}
    />
  </main>
)
```

Replace the removed router callback with a typed no-op during this one checkpoint; Task 4 replaces the entire prop with launch intent:

```ts
const ignoreLegacyEntry = useCallback((_planetSlug: AtlasPlanetSlug) => {}, [])
```

- [ ] **Step 5: Run the cutover test and commit**

Run: `node --test tests/knowledgeAtlasCutover.test.ts tests/knowledgeAtlas.test.ts`

Expected: PASS. Update assertions in `tests/knowledgeAtlas.test.ts` that explicitly require search, index, or stable world links; retain canonical planet data and orbit visual tests.

```powershell
git add src/app/knowledge/page.tsx src/components/knowledge-atlas/KnowledgeAtlasPage.tsx src/components/knowledge-atlas/types.ts tests/knowledgeAtlasCutover.test.ts tests/knowledgeAtlas.test.ts
git commit -m "refactor: reduce Atlas root to the Orbit Hub"
```

### Task 4: Hoist orbit target selection and add launch controls

**Files:**
- Create: `src/components/knowledge-atlas/OrbitLaunchPanel.tsx`
- Create: `src/components/knowledge-atlas/OrbitCompatibilityError.tsx`
- Modify: `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- Modify: `src/components/knowledge-atlas/OrbitStage.tsx:25-98`
- Modify: `src/components/knowledge-atlas/AtlasOrbit3D.tsx:293-399,688-707,886-1007`
- Modify: `tests/knowledgeAtlasCutover.test.ts`

- [ ] **Step 1: Extend the cutover test with interaction markers**

```ts
test('Orbit Hub exposes free and targeted launch without entering a legacy world', () => {
  const stage = read('../src/components/knowledge-atlas/OrbitStage.tsx')
  const panel = read('../src/components/knowledge-atlas/OrbitLaunchPanel.tsx')
  assert.match(stage, /selectedPlanetSlug/)
  assert.match(stage, /onLaunch/)
  assert.match(panel, /data-enter-galaxy/)
  assert.match(panel, /data-launch-target/)
  assert.doesNotMatch(panel, /getKnowledgeWorldPath/)
})
```

- [ ] **Step 2: Verify the new component is missing**

Run: `node --test tests/knowledgeAtlasCutover.test.ts`

Expected: FAIL because `OrbitLaunchPanel.tsx` does not exist.

- [ ] **Step 3: Create OrbitLaunchPanel**

```tsx
import { Rocket } from 'lucide-react'

import type { SpacePlanetId } from '@/lib/knowledge-space/entityDefinitions'
import type { LaunchRequest } from '@/lib/knowledge-space/launchIntent'

export function OrbitLaunchPanel({
  selectedPlanetId,
  language,
  disabled,
  onLaunch,
}: {
  selectedPlanetId?: SpacePlanetId
  language: 'en' | 'zh'
  disabled: boolean
  onLaunch: (request: LaunchRequest) => void
}) {
  return (
    <div className="absolute inset-x-4 bottom-5 z-50 flex justify-center gap-3">
      <button
        data-enter-galaxy
        type="button"
        disabled={disabled}
        onClick={() => onLaunch({ mode: 'explore' })}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-cyan-200/40 bg-black/80 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(90,220,255,0.18)] backdrop-blur transition hover:border-cyan-100/70 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 disabled:cursor-progress disabled:opacity-55"
      >
        <Rocket aria-hidden="true" size={18} />
        {language === 'zh' ? '进入星系' : 'Enter Galaxy'}
      </button>
      {selectedPlanetId && (
        <button
          data-launch-target={selectedPlanetId}
          type="button"
          disabled={disabled}
          onClick={() => onLaunch({ mode: 'targeted', targetId: selectedPlanetId })}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-black shadow-[0_0_34px_rgba(255,255,255,0.24)] transition hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-progress disabled:opacity-55"
        >
          {language === 'zh' ? '启航' : 'Launch'}
        </button>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Make OrbitStage the selection owner**

Use this prop contract:

```ts
type OrbitStageProps = {
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  language: 'en' | 'zh'
  onLaunch: (request: LaunchRequest) => void
  launchDisabled?: boolean
}
```

Add:

```ts
const [selectedPlanetSlug, setSelectedPlanetSlug] = useState<SpacePlanetId>()
```

Always render `AtlasOrbit3D` on supported devices, including compact viewports and reduced-motion preferences. Pass `prefersReducedMotion` into the renderer so it reduces orbit/camera motion without replacing the scene. Remove the compact/reduced-motion branch that selects `AtlasOrbitFallback`; if renderer creation fails, render `OrbitCompatibilityError` with a clear capability message and no low-detail substitute scene.

Pass controlled `selectedPlanetSlug` and `onSelectPlanet={setSelectedPlanetSlug}` into `AtlasOrbit3D`. Replace `onEnterPlanet` with `onSelectPlanet` and `onClearSelection`. Remove the 760ms legacy enter timer, double-click-to-enter behavior, and old “Enter Planet” button. Render `OrbitLaunchPanel` once at the stage level.

`OrbitCompatibilityError.tsx`:

```tsx
export function OrbitCompatibilityError({ language }: { language: 'en' | 'zh' }) {
  return (
    <div role="alert" className="absolute inset-0 grid place-items-center bg-black p-6 text-center text-white">
      <div className="max-w-md">
        <h2 className="text-xl font-semibold">{language === 'zh' ? '此设备无法启动轨道场景' : 'This device cannot start the Orbit scene'}</h2>
        <p className="mt-3 text-sm text-white/70">{language === 'zh' ? '需要可用的 WebGL2 图形环境。' : 'A working WebGL2 graphics environment is required.'}</p>
      </div>
    </div>
  )
}
```

In `KnowledgeAtlasPage`, replace `ignoreLegacyEntry` with this compile-safe launch callback until Task 5 adds navigation:

```ts
const beginLaunch = useCallback((_request: LaunchRequest) => {}, [])
```

Pass `onLaunch={beginLaunch}` to `OrbitStage`.

- [ ] **Step 5: Run focused tests and commit**

Run: `node --test tests/knowledgeAtlasCutover.test.ts tests/knowledgeAtlas.test.ts`

Expected: PASS.

```powershell
git add src/components/knowledge-atlas/OrbitLaunchPanel.tsx src/components/knowledge-atlas/OrbitCompatibilityError.tsx src/components/knowledge-atlas/KnowledgeAtlasPage.tsx src/components/knowledge-atlas/OrbitStage.tsx src/components/knowledge-atlas/AtlasOrbit3D.tsx tests/knowledgeAtlasCutover.test.ts tests/knowledgeAtlas.test.ts
git commit -m "feat: add Orbit Hub launch controls"
```

### Task 5: Implement the scene-switch transition and space route shell

**Files:**
- Create: `src/components/knowledge-atlas/LaunchTransitionOverlay.tsx`
- Modify: `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- Create: `src/app/knowledge/space/page.tsx`
- Create: `src/app/knowledge/space/loading.tsx`
- Create: `src/app/knowledge/space/error.tsx`
- Create: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Create: `src/components/knowledge-space/knowledgeSpace.module.css`
- Create: `tests/knowledgeSpaceRoute.test.ts`

- [ ] **Step 1: Write the failing route source test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space route parses semantic launch intent and renders an independent scene', () => {
  const route = read('../src/app/knowledge/space/page.tsx')
  const host = read('../src/components/knowledge-space/KnowledgeSpacePage.tsx')
  assert.match(route, /parseLaunchIntent/)
  assert.match(host, /data-knowledge-space/)
  assert.match(host, /Space Scene/)
  assert.doesNotMatch(host, /AtlasOrbit3D/)
})

test('Orbit Hub masks route navigation with the launch transition', () => {
  const orbit = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  assert.match(orbit, /buildSpaceHref/)
  assert.match(orbit, /LaunchTransitionOverlay/)
  assert.match(orbit, /router\.push/)
})
```

- [ ] **Step 2: Verify route files are missing**

Run: `node --test tests/knowledgeSpaceRoute.test.ts`

Expected: FAIL with `ENOENT` for `/knowledge/space/page.tsx`.

- [ ] **Step 3: Implement the transition state and overlay**

Implement the complete overlay in `LaunchTransitionOverlay.tsx`:

```tsx
import type { LaunchRequest } from '@/lib/knowledge-space/launchIntent'

export type LaunchTransitionState =
  | { phase: 'idle' }
  | { phase: 'charging'; request: LaunchRequest }
  | { phase: 'handoff'; request: LaunchRequest }

export function LaunchTransitionOverlay({ state }: { state: LaunchTransitionState }) {
  if (state.phase === 'idle') return null
  return (
    <div
      data-launch-transition={state.phase}
      aria-live="polite"
      aria-label={state.phase === 'charging' ? 'Engines charging' : 'Entering deep space'}
      className="pointer-events-auto fixed inset-0 z-[100] overflow-hidden bg-black/30"
    >
      <div className="absolute inset-x-[-20%] bottom-[-35%] h-[70%] rounded-[50%] bg-cyan-100/80 blur-3xl transition-transform duration-700 motion-reduce:transition-opacity" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_7%,rgba(255,255,255,0.16)_7.2%,transparent_7.5%_14%)] opacity-70 [transform:perspective(400px)_rotateX(70deg)_scale(2)] motion-reduce:bg-none" />
      <p className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs font-semibold uppercase tracking-[0.28em] text-white">
        {state.phase === 'charging' ? 'Engine charge' : 'Deep-space handoff'}
      </p>
    </div>
  )
}
```

In `KnowledgeAtlasPage`, replace the stub with timeout-owned navigation:

```ts
const [transitionState, setTransitionState] = useState<LaunchTransitionState>({ phase: 'idle' })
const transitionTimersRef = useRef<number[]>([])

const beginLaunch = useCallback((request: LaunchRequest) => {
  for (const timer of transitionTimersRef.current) window.clearTimeout(timer)
  setTransitionState({ phase: 'charging', request })
  transitionTimersRef.current = [
    window.setTimeout(() => setTransitionState({ phase: 'handoff', request }), 420),
    window.setTimeout(() => router.push(buildSpaceHref(request)), 760),
  ]
}, [router])

useEffect(() => () => {
  for (const timer of transitionTimersRef.current) window.clearTimeout(timer)
}, [])
```

- [ ] **Step 4: Implement the independent space shell**

`src/app/knowledge/space/page.tsx`:

```tsx
import type { Metadata } from 'next'

import KnowledgeSpacePage from '@/components/knowledge-space/KnowledgeSpacePage'
import { parseLaunchIntent } from '@/lib/knowledge-space/launchIntent'

export const metadata: Metadata = {
  title: 'Deep Space | Knowledge Atlas',
  description: 'Fly through the Atlas galaxy and approach its knowledge planets.',
  alternates: { canonical: '/knowledge/space' },
}

export default async function SpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const raw = await searchParams
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value
    if (first !== undefined) params.set(key, first)
  }
  const result = parseLaunchIntent(params)
  return <KnowledgeSpacePage initialIntent={result.intent} initialWarning={result.invalidReason} />
}
```

Implement the full route shell:

```tsx
'use client'

import Link from 'next/link'

import type { LaunchIntent } from '@/lib/knowledge-space/launchIntent'

import styles from './knowledgeSpace.module.css'

export default function KnowledgeSpacePage({
  initialIntent,
  initialWarning,
}: {
  initialIntent: LaunchIntent
  initialWarning?: string
}) {
  return (
    <main data-knowledge-space data-launch-mode={initialIntent.mode} className={styles.spaceRoot}>
      <h1 className="sr-only">Space Scene</h1>
      {initialWarning && <p role="status" className={styles.warning}>{initialWarning}</p>}
      <div aria-live="polite" className={styles.initializing}>Initializing deep space…</div>
      <Link href="/knowledge" className={styles.returnLink}>Return to Orbit Hub</Link>
    </main>
  )
}
```

`knowledgeSpace.module.css` defines `.spaceRoot` as fixed/full viewport with `background: #000`, white text, and overflow hidden; `.initializing`, `.warning`, and `.returnLink` remain readable DOM overlays. It must not create a Three.js renderer; Plan 01 owns runtime initialization.

- [ ] **Step 5: Add loading and error recovery**

`loading.tsx`:

```tsx
export default function SpaceLoading() {
  return <main className="fixed inset-0 grid place-items-center bg-black text-white" aria-live="polite">Preparing deep space…</main>
}
```

`error.tsx`:

```tsx
'use client'

import Link from 'next/link'

export default function SpaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="fixed inset-0 grid place-items-center bg-black p-6 text-white">
      <section className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">Deep-space initialization failed</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset}>Retry</button>
          <Link href="/knowledge">Return to Orbit Hub</Link>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 6: Run tests, lint, and commit**

Run:

```powershell
node --test tests/knowledgeSpaceEntities.test.ts tests/knowledgeSpaceLaunchIntent.test.ts tests/knowledgeAtlasCutover.test.ts tests/knowledgeSpaceRoute.test.ts
npm run lint
```

Expected: all focused tests PASS; lint exits `0` with zero warnings.

```powershell
git add src/app/knowledge/space src/components/knowledge-atlas src/components/knowledge-space src/lib/knowledge-space tests/knowledgeSpaceRoute.test.ts
git commit -m "feat: bridge Orbit Hub into the space scene"
```

### Task 6: Verify the route seam in a real browser

**Files:**
- Create: `scripts/verify-atlas-space-seam.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add the verification script entry**

Add:

```json
"verify:atlas-space-seam": "node scripts/verify-atlas-space-seam.mjs"
```

- [ ] **Step 2: Implement the managed Playwright seam runner**

Reuse the managed Next server startup and cleanup pattern in `scripts/verify-atlas-worlds.mjs`. The new runner must:

```js
await page.goto(`${baseUrl}/knowledge`)
await page.locator('[data-atlas-orbit]').waitFor()
await page.locator('[data-enter-galaxy]').click()
await page.locator('[data-launch-transition="handoff"]').waitFor()
await page.locator('[data-knowledge-space]').waitFor()
if (new URL(page.url()).pathname !== '/knowledge/space') throw new Error('Free launch did not enter Space Scene')

await page.goto(`${baseUrl}/knowledge`)
await page.locator('[data-planet-hotspot="rag"]').click()
await page.locator('[data-launch-target="rag"]').click()
await page.locator('[data-knowledge-space]').waitFor()
const url = new URL(page.url())
if (url.searchParams.get('mode') !== 'targeted' || url.searchParams.get('target') !== 'rag') {
  throw new Error(`Directed target was not preserved: ${url}`)
}
```

Capture `output/playwright/atlas-space-seam/orbit.png` and `space-shell.png`, fail on console errors, and always close browser/server processes in `finally`.

- [ ] **Step 3: Run the route seam and production build**

Run:

```powershell
npm run verify:atlas-space-seam
npm run build
```

Expected: seam runner prints PASS; production build exits `0` and lists `/knowledge/space`.

- [ ] **Step 4: Review both screenshots**

Open both PNG files. Confirm that the Orbit Hub and Space Scene are visibly different: the former retains the manuscript/orbit composition, while the latter is true black and contains no orbit-hub canvas.

- [ ] **Step 5: Commit the seam gate**

```powershell
git add package.json scripts/verify-atlas-space-seam.mjs
git commit -m "test: verify the Atlas scene handoff"
```

### Task 7: Plan 00 final gate

**Files:**
- Verify only

- [ ] **Step 1: Run the focused and broad gates**

```powershell
node --test tests/knowledgeSpace*.test.ts tests/knowledgeAtlas*.test.ts
npm run lint
npm test
npm run build
npm run verify:atlas-space-seam
```

Expected: every command exits `0`.

- [ ] **Step 2: Confirm legacy experiences are disconnected but still available for migration**

Run:

```powershell
rg -n 'AtlasSearch|AtlasIndexMode|RecentAtlasUpdates|/knowledge/judgments|getKnowledgeWorldPath' src/components/knowledge-atlas/KnowledgeAtlasPage.tsx
rg --files src/components/knowledge-worlds src/lib/knowledge-worlds
```

Expected: first command has no output; second still lists legacy files pending Plan 05.

- [ ] **Step 3: Confirm Orbit Hub is independent of the pending renderer decision**

Run:

```powershell
rg -n '@sparkjsdev/spark|three/webgpu|knowledge-space/runtime' src/app/knowledge/page.tsx src/components/knowledge-atlas
```

Expected: no output and exit code `1`. Orbit Hub keeps its own scene, scale, camera, and lifecycle; it passes only semantic launch intent to the black Space route shell.

- [ ] **Step 4: Record the phase checkpoint**

```powershell
git status --short
git log -1 --oneline
```

Expected: clean worktree and the seam verification commit at HEAD. Record Gate R0 as the next executable plan boundary; do not begin `SpaceRuntime` or renderer-specific production work.

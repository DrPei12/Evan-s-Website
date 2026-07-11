# AI Research Orbital Observation Station Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/ai-research` as an independent orbital observation station with six decks, radar navigation, semantic signal details, and dedicated fallback paths.

**Architecture:** Server code resolves canonical AI Research entries into an orbital-station projection. A route-local client owns `deck` and `signal` state; a dedicated Three.js scene renders the station while an independent DOM radar experience handles mobile, reduced motion, and WebGL failure.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define orbital-station projection data

**Files:**
- Create: `src/lib/knowledge-worlds/frontierStationData.ts`
- Create: `tests/frontierStation.test.ts`

- [ ] **Step 1: Write failing data-integrity tests**

Create `tests/frontierStation.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  FRONTIER_DECKS,
  FRONTIER_SIGNAL_NODES,
  getFrontierStationProjection,
} from '../src/lib/knowledge-worlds/frontierStationData.ts'

test('frontier station defines six unique decks', () => {
  assert.equal(FRONTIER_DECKS.length, 6)
  assert.equal(new Set(FRONTIER_DECKS.map((deck) => deck.slug)).size, 6)
})

test('frontier station places every public AI Research entry', () => {
  const publicSlugs = new Set(
    getEntriesForPlanet('ai-research').map((entry) => entry.slug)
  )
  const placedSlugs = new Set(
    FRONTIER_SIGNAL_NODES.map((node) => node.entrySlug)
  )

  assert.deepEqual([...publicSlugs].sort(), [...placedSlugs].sort())
})

test('frontier projection resolves canonical entries and unique node ids', () => {
  const projection = getFrontierStationProjection()

  assert.equal(projection.decks.length, 6)
  assert.equal(
    new Set(projection.nodes.map((node) => node.id)).size,
    projection.nodes.length
  )
  assert.ok(projection.nodes.every((node) => node.entry.slug === node.entrySlug))
})

test('every legacy AI Research continent maps to a station deck', () => {
  const legacy = getAtlasPlanet('ai-research')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    FRONTIER_DECKS.flatMap((deck) => deck.legacyContinentSlugs)
  )

  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Run the test and verify failure**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: FAIL because the station data module does not exist.

- [ ] **Step 3: Implement station-specific data**

Create `src/lib/knowledge-worlds/frontierStationData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type FrontierDeckSlug =
  | 'docking-ring'
  | 'signal-observatory'
  | 'model-telescope'
  | 'compute-deck'
  | 'embodied-lab'
  | 'translation-airlock'

export type FrontierDeck = {
  slug: FrontierDeckSlug
  title: LocaleText
  legacyContinentSlugs: string[]
  orbitAngle: number
}

export type FrontierSignalNode = {
  id: string
  deckSlug: FrontierDeckSlug
  entrySlug: string
  bearing: number
  elevation: number
}

export const FRONTIER_DECKS: FrontierDeck[] = [
  { slug: 'docking-ring', title: { en: 'Docking Ring', zh: '对接环' }, legacyContinentSlugs: ['frontier-signal-log'], orbitAngle: 0 },
  { slug: 'signal-observatory', title: { en: 'Signal Observatory', zh: '信号观测台' }, legacyContinentSlugs: ['frontier-signal-log'], orbitAngle: 60 },
  { slug: 'model-telescope', title: { en: 'Model Telescope', zh: '模型望远镜' }, legacyContinentSlugs: ['frontier-models'], orbitAngle: 120 },
  { slug: 'compute-deck', title: { en: 'Compute Deck', zh: '算力甲板' }, legacyContinentSlugs: ['ai-infrastructure'], orbitAngle: 180 },
  { slug: 'embodied-lab', title: { en: 'Embodied Lab', zh: '具身实验舱' }, legacyContinentSlugs: ['embodied-intelligence', 'ai-governance'], orbitAngle: 240 },
  { slug: 'translation-airlock', title: { en: 'Translation Airlock', zh: '转化气闸' }, legacyContinentSlugs: ['research-to-product', 'business-career-signals'], orbitAngle: 300 },
]

export const FRONTIER_SIGNAL_NODES: FrontierSignalNode[] = [
  { id: 'signal-personal-agent-hardware', deckSlug: 'signal-observatory', entrySlug: 'frontier-signal-nvidia-personal-agent-pc', bearing: 24, elevation: 12 },
  { id: 'signal-frontier-deployment', deckSlug: 'translation-airlock', entrySlug: 'frontier-deployment-engineer-signal', bearing: 312, elevation: -4 },
  { id: 'signal-workflow-product-shift', deckSlug: 'model-telescope', entrySlug: 'thin-wrapper-to-workflow-products', bearing: 137, elevation: 18 },
  { id: 'signal-consciousness-boundary', deckSlug: 'embodied-lab', entrySlug: 'open-question-ai-consciousness-product', bearing: 232, elevation: -10 },
]

export type ResolvedFrontierSignalNode = FrontierSignalNode & { entry: AtlasEntry }

export function getFrontierStationProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('ai-research').map((entry) => [entry.slug, entry])
  )
  const nodes: ResolvedFrontierSignalNode[] = FRONTIER_SIGNAL_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) throw new Error(`Missing AI Research entry ${node.entrySlug}`)
    return { ...node, entry }
  })

  return { decks: FRONTIER_DECKS, nodes }
}
```

- [ ] **Step 4: Run the data tests**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/frontierStationData.ts tests/frontierStation.test.ts
git commit -m "Map frontier signals into the orbital station"
```

### Task 2: Implement independent station URL state

**Files:**
- Create: `src/components/knowledge-worlds/frontier-station/frontierStationRouting.ts`
- Modify: `tests/frontierStation.test.ts`

- [ ] **Step 1: Add failing parser tests**

Append:

```ts
import {
  parseFrontierStationState,
  serializeFrontierStationState,
} from '../src/components/knowledge-worlds/frontier-station/frontierStationRouting.ts'

test('frontier routing restores valid deck and signal', () => {
  assert.deepEqual(
    parseFrontierStationState('?deck=model-telescope&signal=thin-wrapper-to-workflow-products'),
    {
      deckSlug: 'model-telescope',
      signalSlug: 'thin-wrapper-to-workflow-products',
      invalidReason: undefined,
    }
  )
})

test('frontier routing falls back inside the station', () => {
  const state = parseFrontierStationState('?deck=missing&signal=missing')
  assert.equal(state.deckSlug, 'docking-ring')
  assert.equal(state.signalSlug, undefined)
  assert.ok(state.invalidReason)
})

test('frontier routing serializes its own URL vocabulary', () => {
  assert.equal(
    serializeFrontierStationState({ deckSlug: 'compute-deck' }),
    '/knowledge/ai-research?deck=compute-deck'
  )
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: FAIL because the route module does not exist.

- [ ] **Step 3: Implement the parser**

Create `frontierStationRouting.ts`:

```ts
import {
  FRONTIER_DECKS,
  FRONTIER_SIGNAL_NODES,
  type FrontierDeckSlug,
} from '@/lib/knowledge-worlds/frontierStationData'

export type FrontierStationState = {
  deckSlug: FrontierDeckSlug
  signalSlug?: string
  invalidReason?: string
}

export function parseFrontierStationState(
  input: string | URLSearchParams
): FrontierStationState {
  const params = typeof input === 'string'
    ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
    : input
  const requestedDeck = params.get('deck')
  const deck = FRONTIER_DECKS.find((item) => item.slug === requestedDeck)
  const requestedSignal = params.get('signal')
  const signal = FRONTIER_SIGNAL_NODES.find(
    (item) => item.entrySlug === requestedSignal
  )

  return {
    deckSlug: deck?.slug ?? signal?.deckSlug ?? 'docking-ring',
    signalSlug: signal?.entrySlug,
    invalidReason:
      requestedDeck && !deck
        ? `Unknown station deck ${requestedDeck}.`
        : requestedSignal && !signal
          ? `Unknown frontier signal ${requestedSignal}.`
          : undefined,
  }
}

export function serializeFrontierStationState(
  state: Pick<FrontierStationState, 'deckSlug' | 'signalSlug'>
): string {
  const params = new URLSearchParams({ deck: state.deckSlug })
  if (state.signalSlug) params.set('signal', state.signalSlug)
  return `/knowledge/ai-research?${params.toString()}`
}
```

- [ ] **Step 4: Verify routing tests**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: 7 tests pass.

- [ ] **Step 5: Commit station routing**

```powershell
git add src/components/knowledge-worlds/frontier-station/frontierStationRouting.ts tests/frontierStation.test.ts
git commit -m "Give the orbital station independent URL state"
```

### Task 3: Test radar filtering, presentation selection, and cleanup

**Files:**
- Create: `src/components/knowledge-worlds/frontier-station/frontierStationRuntime.ts`
- Modify: `tests/frontierStation.test.ts`

- [ ] **Step 1: Add failing runtime tests**

Append:

```ts
import {
  disposeFrontierStationResources,
  filterFrontierSignals,
  selectFrontierStationPresentation,
} from '../src/components/knowledge-worlds/frontier-station/frontierStationRuntime.ts'

test('frontier radar combines deck, query, status, and recency filters', () => {
  const matches = filterFrontierSignals(
    getFrontierStationProjection().nodes,
    {
      deckSlug: 'model-telescope',
      query: 'workflow',
      status: 'working-hypothesis',
      updatedAfter: '2026-01-01',
    }
  )
  assert.deepEqual(matches.map((node) => node.entrySlug), [
    'thin-wrapper-to-workflow-products',
  ])
})

test('frontier station selects radar and recovery paths independently', () => {
  assert.equal(
    selectFrontierStationPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }),
    'scene'
  )
  assert.equal(
    selectFrontierStationPresentation({ compact: true, reducedMotion: false, webglUnavailable: false }),
    'radar'
  )
  assert.equal(
    selectFrontierStationPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }),
    'recovery-radar'
  )
})

test('frontier station cleanup disposes every owned resource once', () => {
  const calls: string[] = []
  disposeFrontierStationResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: FAIL because `frontierStationRuntime.ts` does not exist.

- [ ] **Step 3: Implement the route-local runtime contract**

Create `frontierStationRuntime.ts`:

```ts
import type {
  AtlasStatus,
  SignalPriority,
} from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  FrontierDeckSlug,
  ResolvedFrontierSignalNode,
} from '../../../lib/knowledge-worlds/frontierStationData.ts'

export type FrontierStationPresentation =
  | 'scene'
  | 'radar'
  | 'recovery-radar'

export type FrontierRadarFilters = {
  query?: string
  deckSlug?: FrontierDeckSlug | 'all'
  status?: AtlasStatus | 'all'
  priority?: SignalPriority | 'all'
  updatedAfter?: string
}

export function filterFrontierSignals(
  nodes: ResolvedFrontierSignalNode[],
  filters: FrontierRadarFilters
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return nodes.filter(({ deckSlug, entry }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
    ].join(' ').toLocaleLowerCase()

    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.deckSlug || filters.deckSlug === 'all' || deckSlug === filters.deckSlug) &&
      (!filters.status || filters.status === 'all' || entry.status === filters.status) &&
      (!filters.priority || filters.priority === 'all' || entry.priority === filters.priority) &&
      (!filters.updatedAfter || entry.lastUpdated >= filters.updatedAfter)
    )
  })
}

export function selectFrontierStationPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): FrontierStationPresentation {
  if (input.webglUnavailable) return 'recovery-radar'
  if (input.compact || input.reducedMotion) return 'radar'
  return 'scene'
}

type Disposable = { dispose: () => void }
export function disposeFrontierStationResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}
```

- [ ] **Step 4: Verify the runtime tests**

```powershell
node --test tests/frontierStation.test.ts
```

Expected: 10 tests pass.

- [ ] **Step 5: Commit the runtime contract**

```powershell
git add src/components/knowledge-worlds/frontier-station/frontierStationRuntime.ts tests/frontierStation.test.ts
git commit -m "Test the frontier radar and scene cleanup"
```

### Task 4: Build the semantic radar fallback

**Files:**
- Create: `src/components/knowledge-worlds/frontier-station/FrontierStationFallback.tsx`
- Create: `src/components/knowledge-worlds/frontier-station/FrontierSignalDetail.tsx`
- Create: `src/components/knowledge-worlds/frontier-station/frontierStation.module.css`

- [ ] **Step 1: Implement the signal detail**

Create `FrontierSignalDetail.tsx` as a semantic `article` that renders `entry.title`, `entry.summary`, `entry.judgment`, status, last-updated date, related post links, project links, and direct sources. Its close link must serialize the active deck without `signal`.

Use this signature:

```tsx
export function FrontierSignalDetail({
  node,
  language,
}: {
  node: ResolvedFrontierSignalNode
  language: 'en' | 'zh'
})
```

The close URL is:

```ts
serializeFrontierStationState({ deckSlug: node.deckSlug })
```

- [ ] **Step 2: Implement the radar fallback**

Create `FrontierStationFallback.tsx`:

```tsx
'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import type {
  FrontierDeckSlug,
  ResolvedFrontierSignalNode,
} from '@/lib/knowledge-worlds/frontierStationData'
import { FRONTIER_DECKS } from '@/lib/knowledge-worlds/frontierStationData'
import { text } from '@/components/knowledge-atlas/atlasClientUtils'

import { serializeFrontierStationState } from './frontierStationRouting'
import { filterFrontierSignals } from './frontierStationRuntime'
import styles from './frontierStation.module.css'

export function FrontierStationFallback({
  deckSlug,
  nodes,
  language,
  recovery,
}: {
  deckSlug: FrontierDeckSlug
  nodes: ResolvedFrontierSignalNode[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [updatedAfter, setUpdatedAfter] = useState('')
  const filtered = useMemo(
    () => filterFrontierSignals(nodes, {
      deckSlug,
      query,
      status: status as Parameters<typeof filterFrontierSignals>[1]['status'],
      priority: priority as Parameters<typeof filterFrontierSignals>[1]['priority'],
      updatedAfter: updatedAfter || undefined,
    }),
    [deckSlug, nodes, priority, query, status, updatedAfter]
  )

  return (
    <section className={styles.radarFallback} aria-labelledby="frontier-radar-title">
      <h2 id="frontier-radar-title">
        {language === 'zh' ? '前沿信号雷达' : 'Frontier Signal Radar'}
      </h2>
      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '空间视图不可用，已切换到完整雷达模式。'
            : 'The spatial view is unavailable. Complete radar mode is active.'}
        </p>
      )}
      <nav aria-label={language === 'zh' ? '观测站甲板' : 'Observation decks'}>
        {FRONTIER_DECKS.map((deck) => (
          <Link
            key={deck.slug}
            aria-current={deck.slug === deckSlug ? 'page' : undefined}
            href={serializeFrontierStationState({ deckSlug: deck.slug })}
          >
            {text(deck.title, language)}
          </Link>
        ))}
      </nav>
      <form className={styles.filterForm} onSubmit={(event) => event.preventDefault()}>
        <label>
          {language === 'zh' ? '搜索' : 'Search'}
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          {language === 'zh' ? '状态' : 'Status'}
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {[...new Set(nodes.map((node) => node.entry.status))].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          {language === 'zh' ? '优先级' : 'Priority'}
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {[...new Set(nodes.flatMap((node) => node.entry.priority ? [node.entry.priority] : []))]
              .map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>
          {language === 'zh' ? '更新不早于' : 'Updated after'}
          <input
            type="date"
            value={updatedAfter}
            onChange={(event) => setUpdatedAfter(event.target.value)}
          />
        </label>
      </form>
      <ul>
        {filtered.map((node) => (
          <li key={node.id}>
            <Link href={serializeFrontierStationState({
              deckSlug: node.deckSlug,
              signalSlug: node.entrySlug,
            })}>
              {text(node.entry.title, language)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
```

- [ ] **Step 3: Add route-local fallback styles**

Create `frontierStation.module.css` with explicit styles for `.world`, `.radarFallback`, `.deckNav`, `.filterForm`, `.signalList`, `.detail`, `.canvas`, `.warning`, and `.recovery`. Use a dark teal station palette, 44-pixel touch targets, sufficient contrast in both site theme contexts, visible `:focus-visible` states, and a `prefers-reduced-motion` block that removes transitions. Do not add these rules to `globals.css`.

- [ ] **Step 4: Compile the semantic components**

```powershell
npm run lint
npm run build
```

Expected: both commands pass once the route integration task imports these components.

- [ ] **Step 5: Commit the independent fallback**

```powershell
git add src/components/knowledge-worlds/frontier-station
git commit -m "Build the frontier station semantic radar"
```

### Task 5: Build the orbital Three.js scene with cleanup

**Files:**
- Create: `src/components/knowledge-worlds/frontier-station/FrontierStationScene.tsx`

- [ ] **Step 1: Implement the independent scene lifecycle**

Create a client component with this contract:

```tsx
'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import { FRONTIER_DECKS } from '@/lib/knowledge-worlds/frontierStationData'
import type { FrontierDeckSlug } from '@/lib/knowledge-worlds/frontierStationData'

import { disposeFrontierStationResources } from './frontierStationRuntime'

export function FrontierStationScene({
  activeDeckSlug,
  onSelectDeck,
  onUnavailable,
}: {
  activeDeckSlug: FrontierDeckSlug
  onSelectDeck: (slug: FrontierDeckSlug) => void
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      onUnavailable()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x07171b, 0.035)
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100)
    camera.position.set(0, 5, 15)
    const station = new THREE.Group()
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.28, 16, 128),
      new THREE.MeshStandardMaterial({ color: 0x2f7d7e, metalness: 0.7, roughness: 0.35 })
    )
    ring.rotation.x = Math.PI / 2
    station.add(ring)
    const deckMeshes = new Map<THREE.Object3D, FrontierDeckSlug>()

    for (const deck of FRONTIER_DECKS) {
      const angle = THREE.MathUtils.degToRad(deck.orbitAngle)
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.55, 1.5),
        new THREE.MeshStandardMaterial({ color: deck.slug === activeDeckSlug ? 0xd8a052 : 0x4f8384 })
      )
      mesh.position.set(Math.cos(angle) * 4.4, 0, Math.sin(angle) * 4.4)
      mesh.lookAt(0, 0, 0)
      station.add(mesh)
      deckMeshes.set(mesh, deck.slug)
    }

    scene.add(station, new THREE.AmbientLight(0xffffff, 1.4))
    const key = new THREE.DirectionalLight(0xbdeeff, 2)
    key.position.set(5, 8, 7)
    scene.add(key)
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let frame = 0
    let hidden = document.hidden
    let inViewport = true
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry?.isIntersecting ?? false
    }, { threshold: 0.01 })

    const resize = () => {
      const width = host.clientWidth || 640
      const height = host.clientHeight || 520
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const click = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects([...deckMeshes.keys()])[0]
      const slug = hit ? deckMeshes.get(hit.object) : undefined
      if (slug) onSelectDeck(slug)
    }
    const visibility = () => { hidden = document.hidden }
    const animate = () => {
      if (!hidden && inViewport) {
        station.rotation.y += 0.0018
        camera.lookAt(0, 0, 0)
        renderer.render(scene, camera)
      }
      frame = requestAnimationFrame(animate)
    }

    resize()
    renderer.domElement.addEventListener('click', click)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', visibility)
    observer.observe(host)
    frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      renderer.domElement.removeEventListener('click', click)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visibility)
      observer.disconnect()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry)
          const owned = Array.isArray(object.material) ? object.material : [object.material]
          owned.forEach((material) => materials.add(material))
        }
      })
      disposeFrontierStationResources({
        geometries: [...geometries],
        materials: [...materials],
        renderer,
      })
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [activeDeckSlug, onSelectDeck, onUnavailable])

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />
}
```

- [ ] **Step 2: Verify scene compilation and lint**

```powershell
npm run lint
npm run build
```

Expected: no TypeScript, hook, or Three.js errors.

- [ ] **Step 3: Commit the scene**

```powershell
git add src/components/knowledge-worlds/frontier-station/FrontierStationScene.tsx
git commit -m "Render the frontier orbital observation station"
```

### Task 6: Integrate the route, independent state, and error UI

**Files:**
- Create: `src/components/knowledge-worlds/frontier-station/FrontierStationWorld.tsx`
- Create: `src/app/knowledge/ai-research/page.tsx`
- Create: `src/app/knowledge/ai-research/error.tsx`
- Create: `src/app/knowledge/ai-research/loading.tsx`

- [ ] **Step 1: Build the client world owner**

`FrontierStationWorld.tsx` must:

- render one root `<main data-atlas-world="ai-research">` marker for release verification;
- place a first-focusable “Skip spatial navigation” link that targets the radar controls;
- parse `useSearchParams()` with `parseFrontierStationState`;
- track compact and reduced-motion media queries separately and own a route-local `webglUnavailable` flag;
- call `selectFrontierStationPresentation` to choose `scene`, `radar`, or `recovery-radar`;
- push state with `serializeFrontierStationState` and `{ scroll: false }`;
- render `FrontierStationScene` only for `scene`;
- always render `FrontierStationFallback` as the semantic radar sidecar, expanding it to the primary experience in both radar modes and passing `recovery={presentation === 'recovery-radar'}`;
- render `FrontierSignalDetail` when `signalSlug` resolves;
- show `state.invalidReason` with `role="status"`;
- expose independent links to `/knowledge` and `/knowledge/judgments?planet=ai-research`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/ai-research/page.tsx`:

```tsx
import type { Metadata } from 'next'

import FrontierStationWorld from '@/components/knowledge-worlds/frontier-station/FrontierStationWorld'
import { getFrontierStationProjection } from '@/lib/knowledge-worlds/frontierStationData'

export const metadata: Metadata = {
  title: 'AI Research Orbital Station | Knowledge Atlas',
  description: 'Explore frontier AI signals through an orbital observation station.',
  alternates: { canonical: '/knowledge/ai-research' },
}

export default function AIResearchWorldPage() {
  return <FrontierStationWorld projection={getFrontierStationProjection()} />
}
```

- [ ] **Step 3: Create route-local loading and error states**

`loading.tsx` renders a dark-teal station status panel with semantic text. `error.tsx` is a client component with Retry, Station Entrance, Orbit, and Judgment Map actions. It must not import another world's error UI.

- [ ] **Step 4: Verify route build**

```powershell
node --test tests/frontierStation.test.ts
npm run lint
npm run build
```

Expected: 10 targeted tests pass and build lists `/knowledge/ai-research`.

- [ ] **Step 5: Commit the complete route**

```powershell
git add src/app/knowledge/ai-research src/components/knowledge-worlds/frontier-station
git commit -m "Open the AI Research orbital station route"
```

### Task 7: Browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/ai-research-*.png`

- [ ] **Step 1: Verify desktop scene and valid deep link**

Open:

```text
http://127.0.0.1:3001/knowledge/ai-research?deck=model-telescope&signal=thin-wrapper-to-workflow-products
```

Expected: Model Telescope is active, the matching signal detail is semantic HTML, and the console has zero errors.

- [ ] **Step 2: Verify invalid-state recovery**

Open:

```text
http://127.0.0.1:3001/knowledge/ai-research?deck=missing&signal=missing
```

Expected: station remains visible at Docking Ring with a warning and no blank content.

- [ ] **Step 3: Capture required screenshots**

Capture desktop 1440 by 1000, mobile 390 by 844, reduced-motion desktop, and no-WebGL fallback into the artifact directory.

- [ ] **Step 4: Run final route gates**

```powershell
node --test tests/frontierStation.test.ts
npm run lint
npm run build
```

Expected: 10 targeted tests, lint, and build all pass.

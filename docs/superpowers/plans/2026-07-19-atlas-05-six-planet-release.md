# Atlas Six-Planet Space Release Implementation Plan 05

> **For implementation agents:** Execute this plan task by task in checkbox order. Do not use Superpowers skills for Atlas work.

**Goal:** Expand the approved full-quality orbital slice to all six Atlas planets after the flagship AI Research 3DGS surface passes Plan 04, enforce the evidence-approved unified WebGL2 + Spark backend and one global streaming budget per active runtime, complete supported mobile/reduced-motion/recovery behavior, retire the legacy six-world implementation, and ship one verified Atlas product.

**Architecture:** Reuse the proven `SpaceRuntime`, `PlanetSurfaceRuntime`, unified WebGL2 + Spark backend, shared policy contracts, and planet pipeline without per-planet forks. Every complete orbital planet remains a sphere mesh with planetary shader and texture/material LOD. The AI Research C-level surface remains an independent route-scoped `.RAD` environment with mesh gameplay/collision layers; the other five planets ship as B-level orbital experiences until separately approved surface assets exist. Planet differences live in data and authored assets; route, navigation, flight, physics, streaming, collision, and HUD logic remain shared. Mobile changes residency and request concurrency within the same asset/material system, never scene identity. Legacy URLs become semantic redirects into Orbit or targeted Space/Surface routes, while their six old world runtimes and Judgment Map release tooling are removed.

**Tech Stack:** Next.js, React, TypeScript, evidence-approved `THREE.WebGLRenderer` + Spark, Rapier proxy colliders, glTF/KTX2, `.RAD` local environments and flagship surface, Web Audio, Worker/Wasm streaming, Node tests, Playwright, production Next build

**Release boundary:** Phase 5 ships six B-level orbital planet experiences plus the one Plan-04-approved AI Research C-level 3DGS surface. It does not generate five rushed or lower-quality surface worlds. Deep space, complete orbital planets, moving ships, satellites, interactive objects, black-hole lensing, dynamic atmosphere, lighting, and gameplay collision never become 3DGS representations.

**Prerequisite gate:** Start only after Plan 04 proves the AI Research SurfaceRuntime, Space → Surface → Space lifecycle, Bruno-level human approval, and evidence-approved unified backend. The release runner must revalidate Gate R0, the flagship-surface records in Asset Readiness, both-candidate Gate R1 evidence, the user's `primary` direction, and the final decision before testing production; it may never restore Candidate B as an automatic fallback or substitute reduced assets.

---

### Task 1: Add complete visual profiles for the remaining five planets

**Files:**
- Modify: `src/lib/knowledge-space/planetVisualProfiles.ts`
- Modify: `tests/knowledgeSpacePlanetLod.test.ts`

- [ ] **Step 1: Add the completeness test**

```ts
import { SPACE_PLANET_IDS } from '../src/lib/knowledge-space/entityDefinitions.ts'
import { PLANET_VISUAL_PROFILES } from '../src/lib/knowledge-space/planetVisualProfiles.ts'
import { REPRESENTATION_POLICY } from '../src/lib/knowledge-space/representationPolicy.ts'

test('all six space planets have independent complete visual profiles', () => {
  assert.deepEqual(Object.keys(PLANET_VISUAL_PROFILES).sort(), [...SPACE_PLANET_IDS].sort())
  const geologyKeys = new Set<string>()
  for (const id of SPACE_PLANET_IDS) {
    const profile = PLANET_VISUAL_PROFILES[id]
    assert.equal(profile.id, id)
    assert.ok(profile.surface.albedo.includes(`/planets/${id}/`))
    assert.ok(profile.surface.normal.includes(`/planets/${id}/`))
    assert.ok(profile.surface.roughness.includes(`/planets/${id}/`))
    assert.ok(profile.surface.height.includes(`/planets/${id}/`))
    assert.doesNotMatch(JSON.stringify(profile), /\.rad/i)
    geologyKeys.add(profile.geologyKey)
  }
  assert.equal(geologyKeys.size, 6)
  assert.equal(REPRESENTATION_POLICY.planet, 'planetary-mesh')
  assert.equal(REPRESENTATION_POLICY.gameplayCollision, 'rapier-proxy')
})
```

- [ ] **Step 2: Verify failure on missing profiles**

Run: `node --test tests/knowledgeSpacePlanetLod.test.ts`

Expected: FAIL because only `ai-research` exists.

- [ ] **Step 3: Add five authored profiles**

Extend `PlanetVisualProfile` with `geologyKey` and replace the partial registry with this complete record. Do not add a `.RAD` URL or renderer-specific field to a planet profile:

```ts
const planetMaps = (id: SpacePlanetId) => ({
  albedo: `/textures/knowledge-space/planets/${id}/albedo.ktx2`,
  normal: `/textures/knowledge-space/planets/${id}/normal.ktx2`,
  roughness: `/textures/knowledge-space/planets/${id}/roughness.ktx2`,
  height: `/textures/knowledge-space/planets/${id}/height.ktx2`,
})

const planetClouds = (id: SpacePlanetId) =>
  `/textures/knowledge-space/planets/${id}/clouds-alpha.ktx2`

export const PLANET_VISUAL_PROFILES: Record<SpacePlanetId, PlanetVisualProfile> = {
  'ai-research': {
    id: 'ai-research', geologyKey: 'frontier-tectonic-observatories', radius: 64, axialTilt: 0.18,
    rotationRadiansPerSecond: 0.006,
    surface: planetMaps('ai-research'),
    atmosphere: { color: '#78d8df', intensity: 1.15, falloff: 3.2 },
    clouds: { alpha: planetClouds('ai-research'), color: '#d9fbff', rotationMultiplier: 1.12 },
    nightEmission: '/textures/knowledge-space/planets/ai-research/night-emission.ktx2',
  },
  'ai-agents': {
    id: 'ai-agents', geologyKey: 'neural-archipelago', radius: 61, axialTilt: -0.11,
    rotationRadiansPerSecond: 0.007,
    surface: planetMaps('ai-agents'),
    atmosphere: { color: '#809fe8', intensity: 1.05, falloff: 3.5 },
    clouds: { alpha: planetClouds('ai-agents'), color: '#dce5ff', rotationMultiplier: 0.92 },
  },
  rag: {
    id: 'rag', geologyKey: 'verdant-index-basins', radius: 67, axialTilt: 0.24,
    rotationRadiansPerSecond: 0.0045,
    surface: planetMaps('rag'),
    atmosphere: { color: '#83c783', intensity: 0.9, falloff: 3.8 },
    clouds: { alpha: planetClouds('rag'), color: '#e8ffe3', rotationMultiplier: 1.18 },
  },
  'developer-tools': {
    id: 'developer-tools', geologyKey: 'forged-canyon-grid', radius: 58, axialTilt: 0.06,
    rotationRadiansPerSecond: 0.008,
    surface: planetMaps('developer-tools'),
    atmosphere: { color: '#e4a26d', intensity: 0.72, falloff: 4.1 },
  },
  'product-judgment': {
    id: 'product-judgment', geologyKey: 'violet-crater-terraces', radius: 65, axialTilt: -0.2,
    rotationRadiansPerSecond: 0.004,
    surface: planetMaps('product-judgment'),
    atmosphere: { color: '#b8a0d8', intensity: 0.82, falloff: 3.7 },
    clouds: { alpha: planetClouds('product-judgment'), color: '#f0e5ff', rotationMultiplier: 1.06 },
  },
  'personal-systems': {
    id: 'personal-systems', geologyKey: 'deep-rose-oceanic-rifts', radius: 70, axialTilt: 0.31,
    rotationRadiansPerSecond: 0.0035,
    surface: planetMaps('personal-systems'),
    atmosphere: { color: '#d18a94', intensity: 1, falloff: 3.25 },
    clouds: { alpha: planetClouds('personal-systems'), color: '#ffe3e6', rotationMultiplier: 0.88 },
  },
}
```

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/knowledgeSpacePlanetLod.test.ts`

Expected: PASS.

```powershell
git add src/lib/knowledge-space/planetVisualProfiles.ts tests/knowledgeSpacePlanetLod.test.ts
git commit -m "feat: define six Atlas planet visual identities"
```

### Task 2: Produce and approve the remaining planet assets

**Files:**
- Create: `public/textures/knowledge-space/planets/ai-agents/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-agents/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-agents/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-agents/height.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-agents/clouds-alpha.ktx2`
- Create: `public/textures/knowledge-space/planets/rag/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/rag/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/rag/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/rag/height.ktx2`
- Create: `public/textures/knowledge-space/planets/rag/clouds-alpha.ktx2`
- Create: `public/textures/knowledge-space/planets/developer-tools/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/developer-tools/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/developer-tools/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/developer-tools/height.ktx2`
- Create: `public/textures/knowledge-space/planets/product-judgment/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/product-judgment/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/product-judgment/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/product-judgment/height.ktx2`
- Create: `public/textures/knowledge-space/planets/product-judgment/clouds-alpha.ktx2`
- Create: `public/textures/knowledge-space/planets/personal-systems/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/personal-systems/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/personal-systems/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/personal-systems/height.ktx2`
- Create: `public/textures/knowledge-space/planets/personal-systems/clouds-alpha.ktx2`
- Modify: `scripts/verify-space-assets.mjs`
- Modify: `tests/knowledgeSpaceAssets.test.ts`
- Create: `docs/atlas-quality/six-planet-asset-review.md`

- [ ] **Step 1: Extend the asset test across every profile**

Iterate `SPACE_PLANET_IDS`, flatten each profile's surface/cloud/emission URLs, assert file existence, KTX2 magic, and no URL reuse between different planets except explicitly shared neutral utility maps.

- [ ] **Step 2: Produce each complete mesh-planet material set**

For every planet create authored 8192×4096 source maps and final mipmapped KTX2 output for albedo, normal, roughness, height, clouds when declared, and night emission when declared. Apply the same seam, pole, baked-lighting, roughness, and geology review used by the approved AI Research slice. These orbital planet assets stay KTX2-backed mesh materials under either renderer decision outcome; do not generate `.RAD` substitutes.

Each geology key must remain identifiable in unlit albedo and in near-orbit motion. Reject recolors of another planet, repeated cloud masks, or a universal normal map.

- [ ] **Step 3: Run automated asset verification**

```powershell
node --test tests/knowledgeSpaceAssets.test.ts
node scripts/verify-space-assets.mjs
```

Expected: PASS with a dimensions/mips/bytes row for every declared asset.

- [ ] **Step 4: Complete the human asset matrix**

The review document has one row per planet and blocking columns for unique silhouette/phase, macro geology, close normal detail, roughness response, atmosphere separation, cloud behavior, night side, seams/poles, and Bruno-level material credibility. Record reviewer/date/reference GPU.

- [ ] **Step 5: Commit approved assets**

```powershell
git add public/textures/knowledge-space/planets scripts/verify-space-assets.mjs tests/knowledgeSpaceAssets.test.ts docs/atlas-quality/six-planet-asset-review.md
git commit -m "assets: complete the six Atlas planets"
```

### Task 3: Register all planets and verify shared runtime behavior

**Files:**
- Modify: `src/components/knowledge-space/runtime/entities/EntityRegistry.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/LODStreamingSystem.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts`
- Modify: `src/components/knowledge-space/runtime/navigation/NavigationSystem.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpaceSixPlanets.test.ts`

- [ ] **Step 1: Write the shared-runtime test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { SPACE_PLANET_IDS } from '../src/lib/knowledge-space/entityDefinitions.ts'
import { PLANET_VISUAL_PROFILES } from '../src/lib/knowledge-space/planetVisualProfiles.ts'
import { SPACE_RENDERER_BACKEND } from '../src/lib/knowledge-space/rendererBackend.ts'

test('six planets use one renderer and navigation implementation', () => {
  assert.equal(SPACE_PLANET_IDS.length, 6)
  assert.equal(Object.keys(PLANET_VISUAL_PROFILES).length, 6)
  assert.equal(SPACE_RENDERER_BACKEND, 'webgl2-spark')
  const runtime = readFileSync(new URL('../src/components/knowledge-space/runtime/SpaceRuntime.ts', import.meta.url), 'utf8')
  for (const id of SPACE_PLANET_IDS) assert.doesNotMatch(runtime, new RegExp(`if.*${id}|switch.*${id}`))
  assert.equal((runtime.match(/new SpaceRenderer\(/g) ?? []).length, 1)
  assert.doesNotMatch(runtime, /secondaryRenderer|overlayCanvas|fallbackRenderer/)
})
```

- [ ] **Step 2: Verify the current registry fails completeness**

Run: `node --test tests/knowledgeSpaceSixPlanets.test.ts`

Expected: FAIL until EntityRegistry instantiates every profile.

- [ ] **Step 3: Instantiate planets from data**

Map `SPACE_PLANET_IDS` to `SPACE_ENTITY_DEFINITIONS[id]` and `PLANET_VISUAL_PROFILES[id]`, create one `PlanetRenderer` per ID, and register navigation/safety/LOD through shared functions. Request only the smallest recognizable mesh representation at launch; progressively refine atmosphere, clouds, surface pages, and near detail by projected size, visual contribution, target state, and velocity/ETA priority.

All six planets, the station/local environment, ship, and later entities submit to the same `StreamingScheduler` and fixed `ResourcePagePool`. The scheduler enforces the selected platform's GPU residency, CPU decode, in-flight request, and bandwidth budgets globally; it must not reserve six independent planet budgets. Pin the active target's coarse visual, collider, approach corridor, the player ship, and pages participating in a visible cross-fade. Evict other unpinned pages by LRU.

- [ ] **Step 4: Tune travel bands from evidence**

Run deterministic autopilot captures from station spawn to every target with jump disabled. Keep AI Research within 45–90 seconds. Record remaining manual times and choose jump recommendations from measured time, not arbitrary planet-specific branches. Store tuning in entity definitions. For each route, verify that target header/root/coarse/collider requests outrank unrelated refinement, and that the forward velocity/ETA corridor moves as the ship turns.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceSixPlanets.test.ts tests/knowledgeSpaceEntities.test.ts tests/knowledgeSpacePlanetLod.test.ts tests/knowledgeSpaceStreamingCore.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime src/lib/knowledge-space tests/knowledgeSpaceSixPlanets.test.ts
git commit -m "feat: populate the Atlas flight galaxy"
```

### Task 4: Add supported mobile controls and reduced-motion tuning

**Files:**
- Create: `src/components/knowledge-space/MobileFlightControls.tsx`
- Create: `src/components/knowledge-space/runtime/input/TouchInputAdapter.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Modify: `src/components/knowledge-space/runtime/input/InputSystem.ts`
- Modify: `src/components/knowledge-space/runtime/camera/CameraSystem.ts`
- Modify: `src/components/knowledge-space/runtime/navigation/NavigationSystem.ts`
- Modify: `src/components/knowledge-space/knowledgeSpace.module.css`
- Modify: `src/lib/knowledge-space/resourceBudget.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts`
- Create: `tests/knowledgeSpaceMobile.test.ts`

- [ ] **Step 1: Write the mobile/reduced-motion source test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { REFERENCE_DESKTOP_BUDGET, SUPPORTED_MOBILE_BUDGET } from '../src/lib/knowledge-space/resourceBudget.ts'

test('mobile adapts input without selecting a reduced scene', () => {
  const page = readFileSync(new URL('../src/components/knowledge-space/KnowledgeSpacePage.tsx', import.meta.url), 'utf8')
  const controls = readFileSync(new URL('../src/components/knowledge-space/MobileFlightControls.tsx', import.meta.url), 'utf8')
  assert.match(page, /MobileFlightControls/)
  assert.match(controls, /data-mobile-flight-controls/)
  assert.doesNotMatch(page, /lowQuality|fallbackScene|reducedAssets/)
  assert.equal(SUPPORTED_MOBILE_BUDGET.sceneProfile, 'full-quality')
  assert.equal(REFERENCE_DESKTOP_BUDGET.sceneProfile, 'full-quality')
  assert.ok(SUPPORTED_MOBILE_BUDGET.gpuBytes < REFERENCE_DESKTOP_BUDGET.gpuBytes)
  assert.ok(SUPPORTED_MOBILE_BUDGET.maxConcurrentRequests < REFERENCE_DESKTOP_BUDGET.maxConcurrentRequests)
})
```

- [ ] **Step 2: Implement touch controls**

Provide a left virtual stick for pitch/yaw, right thrust/brake control, roll buttons, star-map button, and autopilot toggle. `TouchInputAdapter` emits the same `FlightInput` shape as desktop. All controls use pointer capture, support cancellation, have visible labels, and meet 44px targets.

- [ ] **Step 3: Adapt without deleting quality**

Show touch controls only for coarse-pointer devices. Do not alter entity count, texture manifest, material layers, lighting, shadows, or interactions. Autopilot remains the primary mobile reachability path but manual steering remains available.

Select `SUPPORTED_MOBILE_BUDGET` only from the tested device profile. It keeps `sceneProfile: 'full-quality'` and the same immutable asset manifest, while lowering fixed resident-page bytes, CPU decoded bytes, and concurrent network/decode work. `StreamingScheduler` responds by retaining the highest screen-contribution/central/target/velocity pages and evicting unpinned LRU pages; it never switches to alternate geometry, materials, lights, or a reduced scene.

- [ ] **Step 4: Apply reduced-motion policy**

When `prefers-reduced-motion` is true, set camera shake to zero, clamp FOV change to `44–50`, shorten spring overshoot, replace warp streak translation with opacity/brightness transition, and suppress roll-coupled camera tilt. Keep the 3D scene, physics, materials, streaming priorities, and destination access intact.

- [ ] **Step 5: Test and commit**

Run:

```powershell
node --test tests/knowledgeSpaceMobile.test.ts tests/knowledgeSpaceStreamingCore.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space src/lib/knowledge-space/resourceBudget.ts tests/knowledgeSpaceMobile.test.ts
git commit -m "feat: add full-quality mobile Atlas flight controls"
```

### Task 5: Complete compatibility, loading failure, and fatal recovery

**Files:**
- Create: `src/components/knowledge-space/SpaceCompatibilityError.tsx`
- Create: `src/lib/knowledge-space/runtimeErrors.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Modify: `src/components/knowledge-space/runtime/assets/SpaceAssetLoader.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/StreamingWorkerClient.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Modify: `src/app/knowledge/space/error.tsx`
- Create: `tests/knowledgeSpaceRecovery.test.ts`

- [ ] **Step 1: Write error-classification and lifecycle tests**

Test `classifySpaceError()` for `renderer-unsupported`, `critical-asset`, `physics-bootstrap`, `context-lost`, and `unexpected`. Verify only recoverable classes expose retry and every class preserves `/knowledge` return. Add a counted fake worker, page pool, asset loader, and renderer adapter; assert one context/device-loss recovery returns requested/decoded/resident pages, in-flight requests, event listeners, animation loops, workers, Rapier worlds, and canvases to the pre-entry baseline after route exit.

- [ ] **Step 2: Implement bounded critical loading**

Track each critical asset explicitly. Retry an individual network/decode failure twice with `250ms` then `750ms` backoff. If still failed, cancel its request generation, dispose partial decoded/resident pages, and return the exact asset path and phase to React. Never swap in an unrelated low-detail asset. A route exit or target change aborts Range fetches and Worker decodes within `500ms`; obsolete bytes received after cancellation stay at or below `1MB` in the release network profile.

- [ ] **Step 3: Implement renderer/context recovery**

Listen for WebGL context loss through each route's renderer facade. Freeze controls, persist the latest safe anchor, cancel scheduler generations, terminate streaming workers, evict every resident page, dispose the broken runtime, and allow a single clean reinitialization using WebGL2 + Spark. If capability creation fails again, render the route-specific compatibility error with detected capability information and a return-to-Orbit action; do not instantiate Candidate B.

- [ ] **Step 4: Implement fatal runtime recovery**

Catch frame-pipeline errors at the animation-loop boundary, stop the loop before publishing failure, write safe session state, and expose Retry. Retry creates a new runtime; it must never reuse a disposed renderer, physics world, loader, scheduler, page pool, worker, or listener set. Recovery succeeds only when the same coarse environment, collider proxies, post-processing, color-space configuration, and navigation state are restored within `5s` on the reference network.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceRecovery.test.ts tests/knowledgeSpaceSession.test.ts tests/knowledgeSpaceStreamingCore.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/app/knowledge/space src/components/knowledge-space src/lib/knowledge-space/runtimeErrors.ts tests/knowledgeSpaceRecovery.test.ts
git commit -m "feat: add explicit Atlas space recovery"
```

### Task 6: Retire legacy six-world routes and code

**Files:**
- Modify: `src/app/knowledge/ai-research/page.tsx`
- Modify: `src/app/knowledge/ai-agents/page.tsx`
- Modify: `src/app/knowledge/rag/page.tsx`
- Modify: `src/app/knowledge/developer-tools/page.tsx`
- Modify: `src/app/knowledge/product-judgment/page.tsx`
- Modify: `src/app/knowledge/personal-systems/page.tsx`
- Modify: `src/app/knowledge/judgments/page.tsx`
- Delete: `src/app/knowledge/ai-research/loading.tsx`
- Delete: `src/app/knowledge/ai-research/error.tsx`
- Delete: `src/app/knowledge/ai-agents/loading.tsx`
- Delete: `src/app/knowledge/ai-agents/error.tsx`
- Delete: `src/app/knowledge/rag/loading.tsx`
- Delete: `src/app/knowledge/rag/error.tsx`
- Delete: `src/app/knowledge/developer-tools/loading.tsx`
- Delete: `src/app/knowledge/developer-tools/error.tsx`
- Delete: `src/app/knowledge/product-judgment/loading.tsx`
- Delete: `src/app/knowledge/product-judgment/error.tsx`
- Delete: `src/app/knowledge/personal-systems/loading.tsx`
- Delete: `src/app/knowledge/personal-systems/error.tsx`
- Delete: `src/components/knowledge-worlds/`
- Delete: `src/lib/knowledge-worlds/`
- Delete: `src/components/knowledge-atlas/AtlasOrbitFallback.tsx`
- Delete: `src/components/knowledge-atlas/JudgmentAtlasPage.tsx`
- Delete: `src/components/knowledge-atlas/PlanetClaimMap.tsx`
- Delete: `src/components/knowledge-atlas/AtlasSearch.tsx`
- Delete: `src/components/knowledge-atlas/AtlasIndexMode.tsx`
- Delete: `src/components/knowledge-atlas/AtlasLegend.tsx`
- Delete: `src/components/knowledge-atlas/RecentAtlasUpdates.tsx`
- Delete: `src/components/knowledge-atlas/MiniPlanetNav.tsx`
- Delete: `src/lib/knowledgeWorldRoutes.ts`
- Delete: `src/lib/knowledgeWorldEntryRoutes.ts`
- Delete: `src/lib/judgmentAtlasRouting.ts`
- Modify: `src/lib/legacyKnowledgeRedirects.ts`
- Modify: `tests/legacyKnowledgeRedirects.test.ts`
- Delete: `tests/knowledgeWorldRoutes.test.ts`
- Delete: `tests/knowledgeWorldIsolation.test.ts`
- Delete: `tests/judgmentAtlasRouting.test.ts`
- Delete: `tests/frontierStation.test.ts`
- Delete: `tests/agentResearchStation.test.ts`
- Delete: `tests/libraryAtrium.test.ts`
- Delete: `tests/developerGreenhouse.test.ts`
- Delete: `tests/productMuseum.test.ts`
- Delete: `tests/personalRuins.test.ts`

- [ ] **Step 1: Rewrite legacy redirect tests first**

```ts
test('old planet and entry URLs now target the same space planet identity', () => {
  assert.deepEqual(resolveLegacyKnowledgeRequest({ planet: 'rag' }), {
    kind: 'redirect',
    href: '/knowledge/space?mode=targeted&target=rag',
  })
  assert.deepEqual(resolveLegacyKnowledgeRequest({ planet: 'rag', continent: 'retrieval-indexing', entry: 'creative-output-loop' }), {
    kind: 'redirect',
    href: '/knowledge/space?mode=targeted&target=rag',
  })
})

test('old Judgment Map requests return to Orbit with an explanation', () => {
  const result = resolveLegacyKnowledgeRequest({ planet: 'rag', claim: 'claim-rag-knowledge-compilation' })
  assert.equal(result.kind, 'orbit')
  if (result.kind === 'orbit') assert.match(result.invalidReason ?? '', /retired/i)
})
```

- [ ] **Step 2: Simplify legacy resolution**

Validate only the optional planet ID. A valid planet without a claim redirects through `buildSpaceHref({ mode: 'targeted', targetId })`; a claim returns Orbit with a retired-mode explanation; invalid/missing planet remains Orbit with a precise warning. Remove imports from old world routing/projection modules.

- [ ] **Step 3: Replace public legacy pages with permanent redirects**

Each former planet `page.tsx` contains only metadata if needed and:

```tsx
import { permanentRedirect } from 'next/navigation'

export default function LegacyPlanetRoute() {
  permanentRedirect('/knowledge/space?mode=targeted&target=rag')
}
```

Use the matching target ID in each file. `/knowledge/judgments` permanently redirects to `/knowledge` because no new Judgment Map exists.

- [ ] **Step 4: Delete the revoked runtimes and tests**

Use `apply_patch` deletions so review shows every removed file. Retain `knowledgeAtlas.ts`, `knowledgeAtlasTypes.ts`, and `knowledgeAtlasVisuals.ts` because the Orbit Hub still consumes canonical planet identity and visual data. Run `rg` after deletion and remove any remaining imports of deleted modules.

- [ ] **Step 5: Run tests/build and commit**

```powershell
node --test tests/legacyKnowledgeRedirects.test.ts tests/knowledgeSpace*.test.ts tests/knowledgeAtlas.test.ts
npm run lint
npm run build
```

Expected: PASS; old routes build as redirects and no deleted module is imported.

```powershell
git add -A src tests
git commit -m "refactor: retire the six-world Atlas implementation"
```

### Task 7: Replace Atlas SEO and release automation

**Files:**
- Modify: `src/app/sitemap.ts`
- Modify: `src/app/llms.txt/route.ts`
- Modify: `tests/knowledgeAtlasSeo.test.ts`
- Delete: `scripts/verify-atlas-worlds.mjs`
- Create: `scripts/verify-atlas-space.mjs`
- Modify: `package.json`
- Modify: `tests/atlasReleaseScreenshotGuard.test.ts`

- [ ] **Step 1: Rewrite the SEO test**

```ts
test('sitemap and llms publish Orbit, Space, and the one approved Surface route', () => {
  const sitemap = readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8')
  const llms = readFileSync(new URL('../src/app/llms.txt/route.ts', import.meta.url), 'utf8')
  for (const path of ['/knowledge', '/knowledge/space', '/knowledge/space/ai-research/surface']) {
    assert.match(sitemap, new RegExp(path.replaceAll('/', '\\/')))
    assert.match(llms, new RegExp(path.replaceAll('/', '\\/')))
  }
  for (const retired of ['/knowledge/judgments', 'stable world routes', 'Library Atrium', 'Judgment Map']) {
    assert.doesNotMatch(llms, new RegExp(retired.replaceAll('/', '\\/')))
  }
  assert.match(llms, /free flight/i)
  assert.match(llms, /autopilot/i)
  assert.match(llms, /first-person 3DGS surface/i)
})
```

- [ ] **Step 2: Update published route descriptions**

Sitemap publishes `/knowledge`, `/knowledge/space`, and `/knowledge/space/ai-research/surface` for Atlas. llms.txt describes Orbit Hub as macro selection, Space Scene as free flight/autopilot/planet approach, and the AI Research Surface as a separately loaded first-person 3DGS region; it does not advertise the other five surfaces, old worlds, or Judgment Map.

- [ ] **Step 3: Replace the release runner and package script**

Remove `verify:atlas-worlds`; add:

```json
"verify:atlas-space": "node scripts/verify-atlas-space.mjs"
```

The new managed runner first executes, in order, `node scripts/verify-atlas-renderer-r0.mjs`, `node scripts/verify-atlas-renderer-assets.mjs`, `node scripts/verify-atlas-real-mobile-evidence.mjs`, `node scripts/verify-atlas-renderer-decision.mjs`, `node scripts/verify-atlas-surface-assets.mjs`, and `npm run verify:atlas-surface-slice`, then runs only the approved production architecture. It executes reference desktop, every declared real supported mobile device, reduced-motion, current-network, throttled-slow-network, mid-load cancellation, WebGL context loss, route-exit, and re-entry scenarios. For every planet it verifies directed launch, target preservation, manual takeover, autopilot resume, screen-contribution refinement, safe observation hold, entry eligibility, star-map recovery, refresh recovery, and clean disposal. For AI Research it additionally performs Space → Surface → Space, the fixed first-person path, collision, beacon interaction, return-anchor restoration, maximum one canvas, and zero GPU-runtime overlap. It captures Orbit Hub separately from the true-black Space Scene, plus station/local environment, star map, ship states, all planet point/sphere/atmosphere/near stages, atmospheric transition, and the flagship surface.

- [ ] **Step 4: Add measured performance gates**

On the reference desktop, require a stable median of at least `60 FPS` and frame-time p95 at or below the exact Gate R1-approved threshold in Space and Surface. On each real supported mobile device, require at least `30 FPS` and frame-time p95 at or below the Gate R1-approved device threshold, with identical entities, asset manifests, material layers, lighting, and interactions.

Fail the release when any scenario exceeds its active-runtime GPU/CPU residency or bandwidth budget; first recognizable Space or Surface environment exceeds `2s` on the reference network or `5s` on the slow profile; refinement discontinuity exceeds `0.12`; cancellation takes over `500ms` or receives over `1MB` stale bytes; long-flight/walk CPU/GPU memory growth exceeds `5%`; context recovery exceeds `5s`; maximum canvas count exceeds `1`; GPU-runtime overlap is nonzero; or route exit/re-entry leaves any page, request, worker, listener, animation loop, physics world, canvas, or GPU resource above baseline. Record requested, decoded, resident, and evicted pages; bandwidth; decode time; transparent overdraw; black-edge contamination; mesh/local-environment bidirectional occlusion; transition timing; and post/color/light compatibility. Enforce the Gate R1 p95 splat sort-latency limit during rapid yaw, roll, and surface turns. Record metrics rather than changing quality automatically.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeAtlasSeo.test.ts tests/atlasReleaseScreenshotGuard.test.ts tests/knowledgeSpacePerformanceMetrics.test.ts
node scripts/verify-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-assets.mjs
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-decision.mjs
node scripts/verify-atlas-surface-assets.mjs
npm run verify:atlas-surface-slice
npm run verify:atlas-space
npm run lint
npm test
npm run build
```

Expected: every command exits `0`; the release runner prints each planet/scenario and metrics artifact.

```powershell
git add -A src/app/sitemap.ts src/app/llms.txt/route.ts tests scripts package.json
git commit -m "test: replace Atlas release gates with deep-space verification"
```

### Task 8: Final human quality and release gate

**Files:**
- Create: `docs/atlas-quality/six-planet-release-review.md`

- [ ] **Step 1: Run the complete automated gate from a clean checkout**

```powershell
npm ci
node scripts/verify-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-assets.mjs
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-decision.mjs
npm run lint
npm test
npm run build
npm run verify:atlas-space
```

Expected: all commands exit `0`; the decision verifier reports `unified-webgl2-spark`; there are no console errors, missing captures, blank canvases, runtime overlaps, budget overruns, resource growth, or alternate low-quality branches.

- [ ] **Step 2: Review every visual and motion artifact**

Reject the release for a low-detail ship/station, unresponsive thrusters, lifted black background, indistinguishable planet geology, visible LOD pop, flat atmosphere, broken night side, texture seam, unsafe approach, camera discomfort, unreadable HUD, unstable surface splats, splat/gameplay misalignment, implausible first-person scale, broken Space-to-Surface transition, or a scene materially below the approved Bruno-level slices.

- [ ] **Step 3: Confirm quality has not been traded away for performance**

Compare Space and Surface asset manifest hashes, entity count, material-layer count, lighting configuration, collider/navmesh manifests, and interaction scenarios between desktop, every supported real mobile device, reduced-motion, current/slow network, and recovery runs on WebGL2 + Spark. Differences are allowed only for resident-page count, request concurrency, input layout, and the approved reduced-motion camera/transition parameters. Review the archived Gate R1 A/B evidence separately; do not keep Candidate B in production for release comparison.

- [ ] **Step 4: Record final sign-off**

The review file records commit SHA, Gate R0/Asset Readiness/Gate R1/user-confirmation/renderer-decision artifact hashes, Surface Asset and Plan 04 evidence hashes, browser/GPU/real-device matrix, current/slow/cancel network profiles, page-residency and memory artifacts, sort/overdraw/edge/occlusion/transition metrics, screenshot/video artifact paths, reviewer/date, each blocking criterion, and explicit approval. It separately confirms that all six orbital planets remain mesh spheres, every gameplay collision comes from Rapier proxies, `.RAD` content is confined to approved local environments and the flagship surface, and no lander/rover or unapproved extra surface was smuggled into release. Do not mark complete while any criterion is unresolved.

- [ ] **Step 5: Commit the release evidence**

```powershell
git add docs/atlas-quality/six-planet-release-review.md
git commit -m "docs: approve the Atlas deep-space release"
```

# Atlas Plan 04: Flagship 3DGS Planet Surface Implementation Plan

> **For implementation agents:** Execute this plan task by task in checkbox order. Do not use Superpowers skills for Atlas work, and do not start Plan 05 until every automated and human gate in this document passes.

**Goal:** Turn the AI Research planet's approved near-orbit entry action into a complete first-person surface experience rendered as a streamable Spark `.RAD` environment with independent mesh gameplay, collision, navigation, interaction, and recovery layers.

**Architecture:** Keep the orbital planet and its surface as separate scenes, coordinate systems, routes, cameras, and lifecycles. The orbital planet remains a sphere mesh with planetary shader. Entry prefetches only network/CPU-critical surface data, covers teardown with an atmospheric transition, fully disposes `SpaceRuntime`, and then creates one `PlanetSurfaceRuntime` WebGL2 + Spark canvas. The surface visual environment is 3DGS; first-person movement, collision, interaction, dynamic props, sky, weather, and return navigation use traditional mesh/shader/Rapier systems.

**Tech Stack:** Next.js, React, TypeScript, `THREE.WebGLRenderer`, Spark 2.1.0, paged `.RAD`, glTF/KTX2, Rapier 3D, Worker/Wasm streaming, Web Audio, Node tests, Playwright, real-device browser evidence

**Prerequisite gate:** Gate R0, the flagship-surface portion of Asset Readiness, extended Gate R1, the user-confirmed `primary` environment language, and `renderer-decision.json` must select `unified-webgl2-spark`. Plans 01–03 and the AI Research orbital visual review must pass. If unified WebGL2 + Spark is blocked, this plan does not start and Candidate B is not activated automatically.

**First-release boundary:** Deliver one authored AI Research landing region and one first-person exploration loop. The region manifest and floating-origin contract must accept future adjacent regions without changing runtime architecture, but this phase does not add a visible player avatar, flyable lander, rover, procedural whole-planet terrain, or five additional surface worlds. Lander and rover work is deferred because the traversable scale, region adjacency, streaming horizon, and safe vehicle speed are not measured yet; a later plan may add them only from Plan 04–05 telemetry without replacing this first-person or region contract.

---

### Task 1: Define the surface route, intent, and return contract

**Files:**
- Create: `src/app/knowledge/space/[planetId]/surface/page.tsx`
- Create: `src/app/knowledge/space/[planetId]/surface/loading.tsx`
- Create: `src/app/knowledge/space/[planetId]/surface/error.tsx`
- Create: `src/lib/knowledge-space/surfaceIntent.ts`
- Modify: `src/lib/knowledge-space/planetEntry.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpaceHud.tsx`
- Create: `tests/knowledgeSpaceSurfaceIntent.test.ts`

- [ ] **Step 1: Write the failing surface-intent tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  createSurfaceIntent,
  parseSurfaceIntent,
  surfaceRouteFor,
} from '../src/lib/knowledge-space/surfaceIntent.ts'

test('AI Research entry creates a versioned surface intent with a near-orbit return anchor', () => {
  const intent = createSurfaceIntent({
    planetId: 'ai-research',
    regionId: 'ai-research-landing-basin',
    returnAnchor: { kind: 'near-orbit', position: { x: 0, y: 80, z: -795 } },
    rendererDecisionSha256: 'a'.repeat(64),
    surfaceAssetSetSha256: 'b'.repeat(64),
  })
  assert.deepEqual(parseSurfaceIntent(JSON.stringify(intent)), intent)
  assert.equal(surfaceRouteFor(intent), '/knowledge/space/ai-research/surface')
})

test('surface intent rejects unsupported planets, regions, hashes, and non-finite anchors', () => {
  assert.equal(parseSurfaceIntent('{"version":1}'), undefined)
  assert.throws(() => createSurfaceIntent({
    planetId: 'rag' as 'ai-research',
    regionId: 'missing' as 'ai-research-landing-basin',
    returnAnchor: { kind: 'near-orbit', position: { x: Number.NaN, y: 0, z: 0 } },
    rendererDecisionSha256: 'short',
    surfaceAssetSetSha256: 'short',
  }))
})
```

- [ ] **Step 2: Verify the missing-module failure**

Run: `node --test tests/knowledgeSpaceSurfaceIntent.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `surfaceIntent.ts`.

- [ ] **Step 3: Implement the exact intent and route types**

```ts
import type { Vec3 } from './vectorMath'

export type SurfacePlanetId = 'ai-research'
export type SurfaceRegionId = 'ai-research-landing-basin'

export type SurfaceIntent = {
  version: 1
  planetId: SurfacePlanetId
  regionId: SurfaceRegionId
  returnAnchor: { kind: 'near-orbit'; position: Vec3 }
  rendererDecisionSha256: string
  surfaceAssetSetSha256: string
}

export const SURFACE_INTENT_SESSION_KEY = 'atlas-surface-intent-v1'
```

`createSurfaceIntent()` validates finite coordinates and lowercase SHA-256 strings. `parseSurfaceIntent()` rejects unknown fields, unknown IDs, stale versions, malformed hashes, and non-finite numbers. `surfaceRouteFor()` returns only `/knowledge/space/ai-research/surface`; it never routes to a legacy world.

- [ ] **Step 4: Connect the approved entry action**

Replace the Plan 03 event-only terminal behavior. At safe observation hold, clicking `data-enter-planet="ai-research"`:

1. requests the current near-orbit return anchor from `SpaceRuntime`;
2. creates and stores `SurfaceIntent`;
3. calls `SurfaceTransitionCoordinator.begin(intent)`;
4. navigates only after the coordinator reaches `route-ready`.

Other planets retain the B-level observation action and do not show an enabled surface-entry control until separately approved surface assets exist.

- [ ] **Step 5: Add the server route boundary**

`page.tsx` validates `planetId === 'ai-research'` and renders `KnowledgePlanetSurfacePage`. Invalid IDs call `notFound()`. `loading.tsx` renders a true-black atmospheric-entry status shell without a canvas. `error.tsx` exposes retry and return-to-orbit actions without creating a renderer.

- [ ] **Step 6: Run tests, lint, and commit**

```powershell
node --test tests/knowledgeSpaceSurfaceIntent.test.ts tests/knowledgeSpacePlanetEntry.test.ts
npm run lint
git add src/app/knowledge/space/[planetId]/surface src/lib/knowledge-space/surfaceIntent.ts src/lib/knowledge-space/planetEntry.ts src/components/knowledge-space/KnowledgeSpaceHud.tsx tests/knowledgeSpaceSurfaceIntent.test.ts
git commit -m "feat: define Atlas surface entry and return intent"
```

Expected: tests pass, lint reports zero warnings, and no legacy world route appears in the new contract.

### Task 2: Build a no-overlap Space-to-Surface transition

**Files:**
- Create: `src/components/knowledge-space/runtime/transition/SurfaceTransitionCoordinator.ts`
- Create: `src/components/knowledge-space/AtmosphericEntryOverlay.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Modify: `src/components/knowledge-space/knowledgeSpace.module.css`
- Create: `tests/knowledgeSpaceSurfaceTransition.test.ts`

- [ ] **Step 1: Write the failing state-machine tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  createSurfaceTransition,
  reduceSurfaceTransition,
} from '../src/components/knowledge-space/runtime/transition/SurfaceTransitionCoordinator.ts'

test('entry prefetches CPU/network data before disposing SpaceRuntime', () => {
  let state = createSurfaceTransition()
  state = reduceSurfaceTransition(state, { type: 'BEGIN' })
  assert.equal(state.phase, 'prefetching')
  state = reduceSurfaceTransition(state, { type: 'CRITICAL_DATA_READY' })
  assert.equal(state.phase, 'committing')
  state = reduceSurfaceTransition(state, { type: 'OVERLAY_OPAQUE' })
  assert.equal(state.phase, 'disposing-space')
})

test('surface creation cannot begin until Space canvas and GPU resources reach zero', () => {
  const disposing = { phase: 'disposing-space' as const, intentId: 'entry-1' }
  assert.throws(() => reduceSurfaceTransition(disposing, {
    type: 'SPACE_DISPOSED',
    resourceCounts: { canvas: 1, renderer: 0, gpuResources: 0 },
  }))
  assert.equal(reduceSurfaceTransition(disposing, {
    type: 'SPACE_DISPOSED',
    resourceCounts: { canvas: 0, renderer: 0, gpuResources: 0 },
  }).phase, 'route-ready')
})
```

- [ ] **Step 2: Define the complete transition state**

```ts
export type SurfaceTransitionState =
  | { phase: 'idle' }
  | { phase: 'prefetching'; intentId: string; progress: number }
  | { phase: 'committing'; intentId: string }
  | { phase: 'disposing-space'; intentId: string }
  | { phase: 'route-ready'; intentId: string }
  | { phase: 'creating-surface'; intentId: string }
  | { phase: 'revealing-surface'; intentId: string }
  | { phase: 'complete'; intentId: string }
  | { phase: 'failed'; intentId: string; recoverTo: 'space' | 'orbit' }
```

The reducer rejects out-of-order events. Before `committing`, cancellation returns to the live Space scene. After Space disposal, failure routes to the saved near-orbit anchor through a clean SpaceRuntime reinitialization or to Orbit Hub; it never resurrects disposed GPU objects.

- [ ] **Step 3: Prefetch only transition-critical data**

During `prefetching`, request and verify:

- surface manifest and RAD header/root interval;
- collider GLB bytes;
- navigation mesh GLB bytes;
- gameplay mesh coarse GLB and critical KTX2 pages;
- first ambient audio buffer.

Keep these as HTTP cache entries or verified CPU buffers. Do not instantiate a second renderer, create surface GPU textures, or allocate Spark pages while the Space canvas exists. Retarget, route exit, or cancellation aborts the request group within `500ms`.

- [ ] **Step 4: Implement the atmospheric overlay**

The DOM overlay moves through authored `approach → plasma → cloud-occluded → reveal` states. It derives intensity from entry progress rather than an independent timer, honors reduced motion by removing camera shake while preserving duration and information, and remains fully opaque during renderer teardown. The transition does not pretend to simulate a continuous planet-scale coordinate system.

- [ ] **Step 5: Enforce one active canvas**

After the overlay becomes opaque:

1. stop `SpaceRuntime` animation;
2. cancel requests and terminate workers;
3. dispose Spark, mesh resources, physics, audio, listeners, renderer, and canvas;
4. assert all Space resource counts are zero;
5. perform route navigation;
6. create `PlanetSurfaceRuntime`;
7. reveal only after surface critical readiness.

At no point may `document.querySelectorAll('canvas').length` exceed `1`.

- [ ] **Step 6: Run transition tests and commit**

```powershell
node --test tests/knowledgeSpaceSurfaceTransition.test.ts
npm run lint
git add src/components/knowledge-space/runtime/transition src/components/knowledge-space/AtmosphericEntryOverlay.tsx src/components/knowledge-space/KnowledgeSpacePage.tsx src/components/knowledge-space/knowledgeSpace.module.css tests/knowledgeSpaceSurfaceTransition.test.ts
git commit -m "feat: add Atlas atmospheric surface transition"
```

Expected: transition tests pass, cancellation is bounded, and every accepted path enforces zero renderer overlap.

### Task 3: Create the unified WebGL2 + Spark PlanetSurfaceRuntime

**Files:**
- Create: `src/components/knowledge-surface/KnowledgePlanetSurfacePage.tsx`
- Create: `src/components/knowledge-surface/KnowledgePlanetSurfaceHud.tsx`
- Create: `src/components/knowledge-surface/knowledgePlanetSurface.module.css`
- Create: `src/components/knowledge-surface/runtime/PlanetSurfaceRuntime.ts`
- Create: `src/components/knowledge-surface/runtime/SurfaceRuntimeTypes.ts`
- Create: `src/components/knowledge-surface/runtime/SurfaceRuntimeBridge.ts`
- Create: `src/components/knowledge-surface/runtime/rendering/SurfaceRenderer.ts`
- Create: `tests/knowledgeSurfaceRuntime.test.ts`

- [ ] **Step 1: Write the selected-backend and lifecycle tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('PlanetSurfaceRuntime uses the evidence-approved WebGL2 Spark backend only', () => {
  const source = read('../src/components/knowledge-surface/runtime/rendering/SurfaceRenderer.ts')
  assert.match(source, /new THREE\.WebGLRenderer/)
  assert.match(source, /new SparkRenderer/)
  assert.match(source, /autoUpdate:\s*false/)
  assert.equal((source.match(/spark\.update/g) ?? []).length, 1)
  assert.equal((source.match(/renderer\.render/g) ?? []).length, 1)
  assert.doesNotMatch(source, /WebGPURenderer|three\/webgpu|fallbackRenderer|secondaryCanvas/)
})

test('surface host owns one runtime and disposes it on route exit', () => {
  const source = read('../src/components/knowledge-surface/KnowledgePlanetSurfacePage.tsx')
  assert.match(source, /PlanetSurfaceRuntime\.create/)
  assert.match(source, /runtime\.dispose/)
  assert.doesNotMatch(source, /requestAnimationFrame|new THREE|new SparkRenderer/)
})
```

- [ ] **Step 2: Define the bounded runtime snapshot**

```ts
import type { SurfaceRegionId } from '@/lib/knowledge-space/surfaceIntent'

export type SurfaceRuntimeSnapshot = {
  status: 'loading' | 'ready' | 'failed'
  regionId: SurfaceRegionId
  position: Readonly<{ x: number; y: number; z: number }>
  headingRadians: number
  speedMetersPerSecond: number
  grounded: boolean
  focusedInteractionId?: string
  streaming: {
    requestedPages: number
    decodedPages: number
    residentPages: number
    evictedPages: number
    residentBytes: number
  }
}
```

React receives immutable snapshots at no more than `10Hz`. Three.js, Spark, Rapier, page buffers, worker handles, and mutable runtime objects never cross `SurfaceRuntimeBridge`.

- [ ] **Step 3: Implement one WebGL2 + Spark renderer**

```ts
const canvas = document.createElement('canvas')
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance',
})
renderer.setClearColor(0x000000, 1)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(host.clientWidth, host.clientHeight, false)

const spark = new SparkRenderer({
  renderer,
  autoUpdate: false,
  maxPagedSplats: platformBudget.maxPagedSplats,
  numLodFetchers: 3,
})
scene.add(spark)
host.appendChild(canvas)
```

Use the same color-space, tone-mapping, exposure, and Bloom contract as SpaceRuntime, with a surface-specific authored profile. Register `webglcontextlost`, stop the frame loop, and route all recovery through full runtime disposal and reinitialization.

- [ ] **Step 4: Guarantee one Spark update per accepted frame**

```ts
async function renderFrame(frameId: number): Promise<void> {
  const started = performance.now()
  await spark.update({ scene, camera })
  telemetry.recordSparkUpdate(frameId, performance.now() - started)
  renderer.render(scene, camera)
}
```

Use the same `frameInFlight` guard as SpaceRuntime. A frame arriving while the previous Spark update is unresolved is skipped, not overlapped. No hook, composer pass, interaction system, or capture tool may call `spark.update()` again.

- [ ] **Step 5: Assemble runtime creation and disposal**

`PlanetSurfaceRuntime.create()` validates the intent and approved hashes, initializes renderer, streaming, physics, first-person controls, interaction, audio, region origin, and telemetry in that order. `dispose()` stops input and animation, aborts requests, terminates workers, frees Rapier, evicts pages, disposes Spark/Three resources, removes listeners and canvas, and is idempotent.

- [ ] **Step 6: Run source tests and commit**

```powershell
node --test tests/knowledgeSurfaceRuntime.test.ts
npm run lint
git add src/components/knowledge-surface tests/knowledgeSurfaceRuntime.test.ts
git commit -m "feat: create the Atlas planet surface runtime"
```

Expected: tests pass, lint reports zero warnings, and source inspection finds one WebGL2 renderer, one Spark update, and one canvas path.

### Task 4: Import the approved expandable surface-region asset set

**Files:**
- Create: `public/splats/knowledge-space/surfaces/ai-research/landing-basin.rad`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-collider.glb`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-navmesh.glb`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-gameplay.glb`
- Create: `public/textures/knowledge-space/surfaces/ai-research/gameplay-materials.ktx2`
- Create: `src/lib/knowledge-space/surfaceRegionManifest.ts`
- Create: `src/components/knowledge-surface/runtime/assets/SurfaceAssetLoader.ts`
- Create: `scripts/verify-atlas-surface-assets.mjs`
- Create: `tests/knowledgeSurfaceAssets.test.ts`

- [ ] **Step 1: Write the manifest and representation tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { SURFACE_REGION_MANIFEST } from '../src/lib/knowledge-space/surfaceRegionManifest.ts'

test('landing basin separates 3DGS appearance from gameplay geometry', () => {
  const region = SURFACE_REGION_MANIFEST.regions['ai-research-landing-basin']
  assert.equal(region.environment.kind, 'spark-rad')
  assert.equal(region.environment.url, '/splats/knowledge-space/surfaces/ai-research/landing-basin.rad')
  assert.equal(region.collision.kind, 'rapier-proxy')
  assert.equal(region.navigation.kind, 'mesh-nav')
  assert.equal(region.gameplay.kind, 'gltf-pbr')
  assert.equal(region.environment.authoritativeForCollision, false)
})

test('region coordinates can expand without changing the runtime contract', () => {
  const region = SURFACE_REGION_MANIFEST.regions['ai-research-landing-basin']
  assert.deepEqual(region.originMeters, { x: 0, y: 0, z: 0 })
  assert.ok(region.boundsMeters.max.x > region.boundsMeters.min.x)
  assert.deepEqual(region.adjacentRegionIds, [])
  assert.equal(SURFACE_REGION_MANIFEST.coordinateSystem, 'planet-local-meters')
})
```

- [ ] **Step 2: Define the expandable region contract**

```ts
export type SurfaceRegionRecord = {
  id: 'ai-research-landing-basin'
  planetId: 'ai-research'
  originMeters: Readonly<{ x: number; y: number; z: number }>
  boundsMeters: Readonly<{
    min: { x: number; y: number; z: number }
    max: { x: number; y: number; z: number }
  }>
  adjacentRegionIds: readonly string[]
  environment: {
    kind: 'spark-rad'
    url: string
    sha256: string
    authoritativeForCollision: false
  }
  collision: { kind: 'rapier-proxy'; url: string; sha256: string }
  navigation: { kind: 'mesh-nav'; url: string; sha256: string }
  gameplay: { kind: 'gltf-pbr'; url: string; materialUrl: string; sha256: string }
}
```

The initial manifest contains one region. Future expansion adds records and adjacency links; it does not enlarge one monolithic collider, change coordinate units, or couple gameplay to splat geometry.

- [ ] **Step 3: Copy only Surface-Asset-Readiness-approved outputs**

```powershell
New-Item -ItemType Directory -Force public/splats/knowledge-space/surfaces/ai-research | Out-Null
New-Item -ItemType Directory -Force public/models/knowledge-space/surfaces/ai-research | Out-Null
New-Item -ItemType Directory -Force public/textures/knowledge-space/surfaces/ai-research | Out-Null
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad -Destination public/splats/knowledge-space/surfaces/ai-research/landing-basin.rad
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb -Destination public/models/knowledge-space/surfaces/ai-research/landing-basin-collider.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb -Destination public/models/knowledge-space/surfaces/ai-research/landing-basin-navmesh.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb -Destination public/models/knowledge-space/surfaces/ai-research/landing-basin-gameplay.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2 -Destination public/textures/knowledge-space/surfaces/ai-research/gameplay-materials.ktx2
```

Do not retrain, simplify, recompress, resize, or substitute the approved files. Recompute every hash at the destination.

- [ ] **Step 4: Implement loader ownership**

`SurfaceAssetLoader` fetches the manifest, verifies hashes, creates `SplatMesh({ url, paged: true, raycastable: false })`, loads collider/navmesh/gameplay GLBs separately, and registers all requests/pages with the active runtime budget. Critical readiness requires RAD header/root, collision, navigation, gameplay coarse mesh, and first material page.

- [ ] **Step 5: Implement the asset verifier**

`verify-atlas-surface-assets.mjs` checks:

- approved aggregate and per-file SHA-256;
- `RAD0`, GLB, and KTX2 signatures;
- collider closure and absence of render materials;
- navigation connectivity from spawn to every first-release interaction;
- shared coordinate frame and bounds;
- required gameplay nodes `Surface.Spawn`, `Surface.Exit`, `Interaction.ResearchBeacon`, and `Interaction.ReturnBeacon`;
- RAD HTTP Range behavior and recognizable coarse interval;
- no `raycastable: true` or splat-derived gameplay collision.

- [ ] **Step 6: Run asset gates and commit**

```powershell
node --test tests/knowledgeSurfaceAssets.test.ts
node scripts/verify-atlas-surface-assets.mjs
npm run lint
git add public/splats/knowledge-space/surfaces public/models/knowledge-space/surfaces public/textures/knowledge-space/surfaces src/lib/knowledge-space/surfaceRegionManifest.ts src/components/knowledge-surface/runtime/assets scripts/verify-atlas-surface-assets.mjs tests/knowledgeSurfaceAssets.test.ts
git commit -m "assets: import the approved Atlas surface region"
```

Expected: every file matches the flagship-surface records in Asset Readiness, collision/navigation remain mesh-backed, and the region can be extended through manifest records.

### Task 5: Add first-person walking, collision, and scalable coordinates

**Files:**
- Create: `src/lib/knowledge-space/surfaceLocomotion.ts`
- Create: `src/components/knowledge-surface/runtime/input/SurfaceInputSystem.ts`
- Create: `src/components/knowledge-surface/runtime/physics/SurfacePhysicsSystem.ts`
- Create: `src/components/knowledge-surface/runtime/locomotion/FirstPersonLocomotionSystem.ts`
- Create: `src/components/knowledge-surface/runtime/camera/FirstPersonCameraSystem.ts`
- Create: `src/components/knowledge-surface/runtime/world/SurfaceOriginSystem.ts`
- Modify: `src/components/knowledge-surface/runtime/PlanetSurfaceRuntime.ts`
- Create: `tests/knowledgeSurfaceLocomotion.test.ts`

- [ ] **Step 1: Write pure locomotion tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { computeSurfaceMotion } from '../src/lib/knowledge-space/surfaceLocomotion.ts'

test('walking is camera-relative, speed-bounded, and independent of frame rate', () => {
  const motion = computeSurfaceMotion({
    input: { forward: 1, strafe: 0, sprint: false },
    yawRadians: Math.PI / 2,
    grounded: true,
    deltaSeconds: 1 / 60,
  })
  assert.ok(Math.abs(motion.desiredVelocity.x - 3.2) < 0.001)
  assert.ok(Math.abs(motion.desiredVelocity.z) < 0.001)
})

test('airborne input cannot create a second jump or exceed the air-control cap', () => {
  const motion = computeSurfaceMotion({
    input: { forward: 1, strafe: 1, sprint: true },
    yawRadians: 0,
    grounded: false,
    deltaSeconds: 1 / 30,
  })
  assert.ok(Math.hypot(motion.desiredVelocity.x, motion.desiredVelocity.z) <= 1.6)
})
```

- [ ] **Step 2: Define first-release input and comfort limits**

```ts
export type SurfaceInput = {
  forward: number
  strafe: number
  lookX: number
  lookY: number
  sprint: boolean
  interactPressed: boolean
}

export const SURFACE_MOVEMENT = {
  walkMetersPerSecond: 3.2,
  sprintMetersPerSecond: 5.4,
  airControlMetersPerSecond: 1.6,
  eyeHeightMeters: 1.72,
  capsuleRadiusMeters: 0.34,
  maxSlopeDegrees: 46,
  stepHeightMeters: 0.32,
  pitchMinRadians: -1.45,
  pitchMaxRadians: 1.45,
} as const
```

Use `WASD`, mouse/pointer look, `Shift` sprint, and `E` interaction. Pointer lock requires an explicit user gesture and Escape releases it. No jump, crouch, visible body, vehicle, or independent head-bob loop is introduced in this slice; camera motion is derived from verified locomotion and reduced-motion preference.

- [ ] **Step 3: Implement Rapier surface physics**

Create one kinematic capsule controller with downward gravity, ground probing, slope/step limits, collision recovery, and safe-spawn reset. Load only the approved collider GLB. 3DGS raycasts and rendered gameplay mesh triangles never become authoritative collision.

- [ ] **Step 4: Implement first-person camera and input**

Normalize input, apply camera-relative horizontal velocity, smooth acceleration/deceleration, clamp pitch, and derive subtle motion from actual grounded velocity. Ignore controls while UI, an interaction panel, or browser focus owns input. Dispose pointer-lock and keyboard/mouse listeners exactly once.

- [ ] **Step 5: Implement expandable coordinates**

`SurfaceOriginSystem` expresses all manifest origins in planet-local meters and rebases runtime entities when the camera exceeds `500m` from the active local origin. The first region remains centered at zero. Future adjacent regions provide absolute planet-local origins and preserve pairwise positions during a rebase.

- [ ] **Step 6: Run locomotion tests and commit**

```powershell
node --test tests/knowledgeSurfaceLocomotion.test.ts
npm run lint
git add src/lib/knowledge-space/surfaceLocomotion.ts src/components/knowledge-surface/runtime tests/knowledgeSurfaceLocomotion.test.ts
git commit -m "feat: add first-person Atlas surface exploration"
```

Expected: pure tests pass, input is frame-rate independent, and no test or source path derives collision from 3DGS.

### Task 6: Add one authored interaction loop, surface atmosphere, and return

**Files:**
- Create: `src/components/knowledge-surface/runtime/interaction/SurfaceInteractionSystem.ts`
- Create: `src/components/knowledge-surface/runtime/rendering/SurfaceAtmosphereSystem.ts`
- Create: `src/components/knowledge-surface/runtime/rendering/SurfacePostProcessingSystem.ts`
- Create: `src/components/knowledge-surface/runtime/audio/SurfaceAudioSystem.ts`
- Modify: `src/components/knowledge-surface/KnowledgePlanetSurfaceHud.tsx`
- Modify: `src/components/knowledge-surface/runtime/PlanetSurfaceRuntime.ts`
- Create: `tests/knowledgeSurfaceInteraction.test.ts`

- [ ] **Step 1: Write interaction and return tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { evaluateSurfaceInteraction } from '../src/components/knowledge-surface/runtime/interaction/SurfaceInteractionSystem.ts'

test('research beacon focuses only inside range and line of sight', () => {
  assert.equal(evaluateSurfaceInteraction({
    id: 'research-beacon',
    distanceMeters: 1.8,
    hasGameplayMeshLineOfSight: true,
  }).available, true)
  assert.equal(evaluateSurfaceInteraction({
    id: 'research-beacon',
    distanceMeters: 4.1,
    hasGameplayMeshLineOfSight: true,
  }).available, false)
})

test('return beacon emits the saved near-orbit return intent', () => {
  const result = evaluateSurfaceInteraction({
    id: 'return-beacon',
    distanceMeters: 1.5,
    hasGameplayMeshLineOfSight: true,
  })
  assert.equal(result.action, 'return-to-near-orbit')
})
```

- [ ] **Step 2: Implement mesh-backed interactions**

The gameplay GLB exposes one `ResearchBeacon` and one `ReturnBeacon`. Interaction uses gameplay mesh bounds and proxy raycasts, never splat opacity or splat raycasts. The research beacon opens a bounded DOM panel tied to the AI Research Atlas identity; it does not revive the old world information architecture.

- [ ] **Step 3: Implement surface atmosphere and post-processing**

Render shader-based sky, stellar direction, restrained aerial haze, dust particles, and authored surface exposure around the 3DGS environment. Use the same output color space and neutral tone mapping as SpaceRuntime. Spark and gameplay meshes share one depth/color pipeline; transparent overdraw and splat edge contamination remain measurable.

- [ ] **Step 4: Implement force- and state-coupled audio**

Footsteps follow grounded travel distance and approved surface types from gameplay proxies. Wind follows authored region state and camera exposure, not random intervals. Beacon and return cues fire on interaction transitions. Dispose every audio node and buffer on route exit.

- [ ] **Step 5: Implement return-to-orbit lifecycle**

Activating the return beacon:

1. stores the latest surface safe spawn;
2. renders the opaque ascent overlay;
3. stops and disposes SurfaceRuntime;
4. asserts zero surface canvas/renderer/page/physics/audio/listener resources;
5. recreates SpaceRuntime from the saved near-orbit anchor;
6. reveals only after the orbital coarse planet, ship, and collider are ready.

The returned ship has controlled zero angular velocity and does not replay the original launch intent.

- [ ] **Step 6: Run tests and commit**

```powershell
node --test tests/knowledgeSurfaceInteraction.test.ts tests/knowledgeSpaceSurfaceTransition.test.ts
npm run lint
git add src/components/knowledge-surface tests/knowledgeSurfaceInteraction.test.ts
git commit -m "feat: add Atlas surface interaction and orbit return"
```

Expected: interaction and return tests pass; every authoritative query targets gameplay mesh/proxy data.

### Task 7: Add surface streaming, performance, and recovery evidence

**Files:**
- Create: `src/components/knowledge-surface/runtime/monitoring/SurfacePerformanceMonitor.ts`
- Create: `scripts/verify-atlas-surface-slice.mjs`
- Modify: `package.json`
- Create: `tests/knowledgeSurfacePerformance.test.ts`

- [ ] **Step 1: Write the complete surface metric contract**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { REQUIRED_SURFACE_METRICS } from '../src/components/knowledge-surface/runtime/monitoring/SurfacePerformanceMonitor.ts'

test('surface evidence covers frames, RAD pages, transition, interaction, and lifecycle', () => {
  assert.deepEqual(REQUIRED_SURFACE_METRICS, [
    'frame.cpuMs', 'frame.gpuMs', 'frame.p50Ms', 'frame.p95Ms', 'frame.p99Ms',
    'spark.updateP95Ms', 'spark.sortLagFrames', 'spark.transparentOverdraw',
    'stream.recognizableMs', 'stream.requestedPages', 'stream.decodedPages',
    'stream.residentPages', 'stream.evictedPages', 'stream.residentBytes',
    'stream.bandwidthBytesPerSecond', 'stream.cancelLatencyMs', 'stream.staleBytes',
    'visual.refinementDiscontinuity', 'visual.blackEdgeLeakRatio',
    'transition.spaceDisposeMs', 'transition.surfaceReadyMs', 'transition.maxCanvasCount',
    'physics.penetrationCount', 'interaction.proxyMismatchCount',
    'memory.cpuBytes', 'memory.gpuBytes',
  ])
})
```

- [ ] **Step 2: Implement bounded telemetry**

Record one-second aggregates without per-frame React updates. Attribute Spark update latency only to the explicit awaited update. Page state changes come from public or observable Spark evidence accepted by Gate R0; unavailable exact metrics fail the surface gate rather than being inferred.

- [ ] **Step 3: Add the managed surface verification command**

Add:

```json
"verify:atlas-surface-slice": "node scripts/verify-atlas-surface-slice.mjs"
```

The runner performs:

- directed AI Research approach and entry;
- one complete atmospheric transition;
- a fixed first-person route through seven authored viewpoints;
- research-beacon interaction;
- return to near orbit;
- current, slow, and mid-entry-cancel network profiles;
- five Space → Surface → Space cycles;
- forced WebGL context loss and recovery;
- a 20-minute surface soak with repeated traversal and camera turns;
- the same run on every declared real supported mobile device.

- [ ] **Step 4: Enforce hard performance and lifecycle gates**

Require:

- reference desktop median at least `60 FPS`, frame p95 at most `18.2ms`;
- supported real mobile median at least `30 FPS`, frame p95 at most `36.7ms`;
- recognizable surface at most `2_000ms` current and `5_000ms` slow after route commit;
- refinement discontinuity at most `0.12`;
- black-edge leak ratio at most `0.005`;
- cancellation at most `500ms` and stale bytes at most `1_048_576`;
- renderer/context recovery at most `5_000ms`;
- maximum simultaneous canvas count exactly `1`;
- zero collision penetrations and interaction proxy mismatches;
- post-warm-up CPU/GPU memory growth at most `5%`;
- zero final canvas, request, worker, page, geometry, texture, Rapier, audio, and listener deltas.

- [ ] **Step 5: Run automated gates and commit**

```powershell
node scripts/verify-atlas-renderer-decision.mjs
node scripts/verify-atlas-surface-assets.mjs
node --test tests/knowledgeSurfacePerformance.test.ts
npm run verify:atlas-surface-slice
npm run lint
npm test
npm run build
git add package.json scripts/verify-atlas-surface-slice.mjs src/components/knowledge-surface/runtime/monitoring tests/knowledgeSurfacePerformance.test.ts
git commit -m "test: verify the Atlas 3DGS surface lifecycle"
```

Expected: every command exits `0`, all artifacts identify `unified-webgl2-spark`, and no alternate production backend is loaded.

### Task 8: Complete the Bruno-level surface visual gate

**Files:**
- Create: `docs/atlas-quality/ai-research-surface-review.md`

- [ ] **Step 1: Capture the fixed visual sequence**

Capture lossless frames and a motion recording for:

1. near-orbit entry readiness;
2. atmosphere plasma;
3. first recognizable coarse surface;
4. cloud reveal;
5. spawn vista;
6. close geological detail;
7. gameplay mesh in front of splats;
8. splats in front of gameplay mesh;
9. research beacon interaction;
10. return ascent.

- [ ] **Step 2: Review environmental quality**

The review records pass/fail for geological identity, silhouette, near detail, view extrapolation, splat stability, continuous LoD, lighting coherence, atmosphere, true-black transition, absence of floating edges, and absence of low-quality replacement regions. Every row cites capture and asset hashes.

- [ ] **Step 3: Review interaction and motion quality**

Reject the slice for camera discomfort, foot sliding, collision hovering, mesh/splat style mismatch, unreadable interaction affordance, abrupt exposure, visible renderer reset, uncontrolled pointer lock, or a transition materially below the approved Bruno-level motion standard.

- [ ] **Step 4: Confirm scale extensibility**

Record evidence that region bounds come from `SurfaceRegionManifest`, the runtime uses planet-local meters and floating origin, page budgets are global within the active SurfaceRuntime, and adding a second region requires a manifest record plus approved assets rather than a new renderer or physics architecture.

- [ ] **Step 5: Record approval and commit**

```powershell
git add docs/atlas-quality/ai-research-surface-review.md
git commit -m "docs: approve the Atlas AI Research surface slice"
```

Expected: every blocking row passes with reviewer, date, browser/GPU/device matrix, evidence hashes, and explicit approval. Plan 05 remains blocked otherwise.

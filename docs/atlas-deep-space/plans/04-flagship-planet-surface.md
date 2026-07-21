# Atlas Plan 04: Flagship 3DGS Planet Surface

> **For implementation agents:** Execute tasks in checkbox order. Do not start
> Plan 05 until the automated checks and ordinary human visual review here pass.

**Goal:** Turn the AI Research near-orbit entry into one complete first-person
surface region with 3DGS appearance and independent gameplay, navigation, and
collision layers.

**Architecture:** Keep the orbital mesh planet and Surface as separate routes,
scenes, cameras, scales, coordinate systems, and lifecycles. Network/CPU
prefetch may begin in Space. Surface WebGL2, Spark, RAD GPU residency, and
Surface canvas creation begin only after Space WebGPU resources and canvas
reach zero.

**Tech Stack:** Next.js, React, TypeScript, `THREE.WebGLRenderer`, Spark 2.1.0,
paged RAD, glTF/KTX2, Rapier 3D, Worker/Wasm, Web Audio, Node tests,
Playwright, real-device browser evidence

**Prerequisite:** Plans 01–03 pass; the Space and Surface Asset Readiness
reviews are approved; Gate R1 desktop/mobile/playtest/performance/lifecycle/
visual checks pass; `asset-readiness.json#surfaceProductScope.status` is
`"accepted"`; and
the plain user `renderer-decision.json` selects
`split-webgpu-space-webgl2-spark-surface` with
`environmentLanguage: "primary"`.

On a clean checkout or in CI, run `npm ci` followed by
`npm --prefix spikes/atlas-renderer-decision ci` before renderer verification.
The decision verifier checks the recorded R0, Asset, R1, ordinary human-review,
Surface-scope, and user-decision results. Plan 04 then installs the pinned
Surface dependency. Keep raw traces and captures available for diagnosis;
summary status does not replace real browser, mobile, cleanup, or visual
verification.

**First-release boundary:** One authored `ai-research-landing-basin` region,
first-person walking, research beacon, return beacon, and one complete
Space-to-Surface-to-Space lifecycle. No visible body, lander, rover, flyable
ship, whole-planet ground, or other planet Surface is added.

---

### Task 1: Define Surface intent and route ownership

**Files:**

- Create: `src/app/knowledge/space/[planetId]/surface/page.tsx`
- Create: `src/app/knowledge/space/[planetId]/surface/loading.tsx`
- Create: `src/app/knowledge/space/[planetId]/surface/error.tsx`
- Create: `src/lib/knowledge-space/surfaceIntent.ts`
- Modify: `src/lib/knowledge-space/planetEntry.ts`
- Create: `tests/knowledgeSpaceSurfaceIntent.test.ts`

- [ ] **Step 1: Write failing intent tests**

Require version, `planetId: "ai-research"`,
`regionId: "ai-research-landing-basin"`, near-orbit return anchor, renderer
decision hash, Surface asset hash, and finite coordinates.

- [ ] **Step 2: Verify missing module**

```powershell
node --test tests/knowledgeSpaceSurfaceIntent.test.ts
```

Expected: `ERR_MODULE_NOT_FOUND` for `surfaceIntent.ts`.

- [ ] **Step 3: Implement the closed contract**

```ts
export type SurfaceIntent = {
  version: 1
  planetId: 'ai-research'
  regionId: 'ai-research-landing-basin'
  returnAnchor: {
    kind: 'near-orbit'
    position: { x: number; y: number; z: number }
  }
  rendererDecisionSha256: string
  surfaceAssetSetSha256: string
}
```

Reject unknown fields, IDs, versions, malformed hashes, and non-finite anchors.
`surfaceAssetSetSha256` is copied only from
`asset-readiness.json.surface.assetSetSha256`.

- [ ] **Step 4: Add the server route**

Only AI Research resolves. Invalid IDs call `notFound()`. Loading and error
states are true-black DOM shells without canvases. Error exposes retry and
return-to-orbit.

- [ ] **Step 5: Connect safe near-orbit entry**

The Plan 03 action stores `SurfaceIntent`, begins transition, and navigates only
after Space teardown reaches `route-ready`. Other planets expose no Surface
entry.

- [ ] **Step 6: Run and commit**

```powershell
node --test tests/knowledgeSpaceSurfaceIntent.test.ts
npm run lint
git diff --check
git add src/app/knowledge/space/[planetId]/surface src/lib/knowledge-space/surfaceIntent.ts src/lib/knowledge-space/planetEntry.ts tests/knowledgeSpaceSurfaceIntent.test.ts
git commit -m "feat: define Atlas surface entry intent"
```

### Task 2: Enforce zero-overlap atmospheric handoff

**Files:**

- Create: `src/components/knowledge-space/runtime/transition/SurfaceTransitionCoordinator.ts`
- Create: `src/components/knowledge-space/AtmosphericEntryOverlay.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Create: `tests/knowledgeSpaceSurfaceTransition.test.ts`

- [ ] **Step 1: Write failing transition tests**

Require ordered phases:

```text
idle
→ prefetching
→ committing
→ disposing-space
→ route-ready
→ creating-surface
→ revealing-surface
→ complete
```

Reject Surface creation while canvas or GPU runtime count is nonzero.

- [ ] **Step 2: Prefetch network/CPU data only**

Fetch and hash Surface manifest, RAD header/root intervals, collider, navmesh,
gameplay coarse GLB/KTX2, and first audio. Do not create renderer, texture,
Spark page, Rapier world, or Surface canvas.

- [ ] **Step 3: Prove prefetch reuse**

Record fetch URLs, intervals, cache keys, response hashes, and request ledger.
Later Surface startup must prove reuse through browser network, Cache API,
ledger, and timing evidence. If Spark repeats the request without reuse, record
that capability as unsupported.

- [ ] **Step 4: Make the atmospheric mask opaque**

Use approach, plasma, cloud-occluded, and reveal states. Reduced motion removes
shake and large translations but preserves information and the ownership
barrier. The mask remains opaque during teardown.

- [ ] **Step 5: Dispose Space completely**

Stop loop, abort requests, terminate Workers, release pages, Rapier, audio,
post-processing, renderer, WebGPU device, listeners, and canvas. Require:

```text
activeCanvasCount = 0
activeGpuRuntimeCount = 0
```

Record `spaceDisposeMs`, `surfaceInitializeMs`, `surfaceRecognizableMs`,
component-consistent `totalMs`, `maxCanvasCount: 1`,
`gpuRuntimeOverlapCount: 0`, linear-sRGB relative-exposure delta, and the
evidence hash. These transition measurements do not consume the 75-second
Space or 90-second Surface route clocks and cannot delay ready content.

- [ ] **Step 6: Run and commit**

```powershell
node --test tests/knowledgeSpaceSurfaceTransition.test.ts
npm run lint
git diff --check
git add src/components/knowledge-space/runtime/transition src/components/knowledge-space/AtmosphericEntryOverlay.tsx src/components/knowledge-space/KnowledgeSpacePage.tsx tests/knowledgeSpaceSurfaceTransition.test.ts
git commit -m "feat: enforce Atlas surface runtime handoff"
```

### Task 3: Create the independent WebGL2 + Spark SurfaceRuntime

**Files:**

- Create: `src/components/knowledge-surface/KnowledgePlanetSurfacePage.tsx`
- Create: `src/components/knowledge-surface/KnowledgePlanetSurfaceHud.tsx`
- Create: `src/components/knowledge-surface/runtime/PlanetSurfaceRuntime.ts`
- Create: `src/components/knowledge-surface/runtime/SurfaceRuntimeBridge.ts`
- Create: `src/components/knowledge-surface/runtime/rendering/SurfaceRenderer.ts`
- Create: `tests/knowledgeSurfaceRuntime.test.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Write backend isolation tests**

Require one `THREE.WebGLRenderer`, one `SparkRenderer`, `autoUpdate: false`, and
no `WebGPURenderer`/`three/webgpu` import in `knowledge-surface`. Require no
Spark import under Orbit, `knowledge-space`, SpaceRuntime, WebGPU streaming, or
shared modules reachable from Space. Require the only production Spark imports
to remain under `src/components/knowledge-surface/**`. Resolve imports using
the real project `tsconfig.json`, including `@/*`; every importer of
`three/webgpu` is a permanent WebGPU root even when its filename is generic.
Reject computed module specifiers, treat root `knowledge` layouts as implicit
Orbit roots, and reject Surface reaching `three/webgpu` through any shared
module.

- [ ] **Step 2: Verify renderer decision before dependency mutation**

**Verifier phase:** `post-decision`. **Execution environment:** `clean checkout / CI`.

```powershell
npm ci
npm --prefix spikes/atlas-renderer-decision ci
node scripts/verify-atlas-renderer-decision.mjs
node --test tests/knowledgeSurfaceRuntime.test.ts
```

Expected: decision verifier passes; test fails because Surface files are absent.

- [ ] **Step 3: Install the selected Surface dependency**

```powershell
npm install @sparkjsdev/spark@2.1.0
```

Do not add a runtime backend switch. Spark is imported only from the Surface
tree.

- [ ] **Step 4: Create one renderer and one explicit update**

```ts
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
const spark = new SparkRenderer({
  renderer,
  autoUpdate: false,
  maxPagedSplats: surfaceBudget.maxPagedSplats,
})

async function renderAcceptedFrame(frameId: number) {
  const started = performance.now()
  await spark.update({ scene, camera })
  telemetry.recordSparkUpdate(frameId, performance.now() - started)
  renderer.render(scene, camera)
}
```

Use an in-flight guard. A pending frame is skipped, never overlapped.

- [ ] **Step 5: Bound React communication**

Publish immutable status, position, heading, speed, grounded state, interaction,
observable streaming metrics, and lifecycle counters at no more than 10 Hz.
Mutable Three, Spark, Rapier, Worker, and page objects stay inside runtime.

- [ ] **Step 6: Implement idempotent disposal**

Stop input/animation, abort app requests, terminate Workers, dispose Rapier,
gameplay assets, Spark, Three resources, listeners, audio, and canvas.

- [ ] **Step 7: Run and commit**

**Verifier phase:** post-decision implementation verification.

```powershell
node --test tests/knowledgeSurfaceRuntime.test.ts
node scripts/verify-atlas-renderer-decision.mjs
npm run lint
npm run build
git diff --check
git add package.json package-lock.json src/components/knowledge-surface tests/knowledgeSurfaceRuntime.test.ts
git commit -m "feat: create Atlas flagship surface runtime"
```

### Task 4: Import only approved final Surface assets

**Files:**

- Create: `public/splats/knowledge-space/surfaces/ai-research/landing-basin.rad`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-gameplay.glb`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-collider.glb`
- Create: `public/models/knowledge-space/surfaces/ai-research/landing-basin-navmesh.glb`
- Create: `public/textures/knowledge-space/surfaces/ai-research/gameplay-materials.ktx2`
- Create: `public/manifests/knowledge-space/surfaces/ai-research/region-manifest.json`
- Create: `src/lib/knowledge-space/surfaceRegionManifest.ts`
- Create: `scripts/verify-atlas-surface-assets.mjs`
- Create: `tests/knowledgeSurfaceAssets.test.ts`

- [ ] **Step 1: Write failing manifest tests**

Require `planet-local-meters`, one region, explicit bounds/adjacency, RAD
appearance, PBR gameplay, Rapier collision, mesh navigation, and non-authority
of splats for collision.

- [ ] **Step 2: Copy exact approved hashes**

Copy only outputs named by combined Asset Readiness. Re-export, recompression,
or hash mismatch blocks the plan. Copy the approved `region-manifest.json`
verbatim to the exact public manifest path; generate
`surfaceRegionManifest.ts` deterministically from that approved JSON and retain
the same `surface.assetSetSha256` binding.

- [ ] **Step 3: Validate region nodes**

Require `Spawn.Player`, `Beacon.Research`, and `Beacon.Return`, plus aligned
origin and bounds across RAD, gameplay, collider, and navmesh.

- [ ] **Step 4: Validate collider and navmesh**

Collider is closed, non-rendered, low complexity, and aligned. Navmesh is
connected from spawn to both beacons and stays inside safe region bounds.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeSurfaceAssets.test.ts
node scripts/verify-atlas-surface-assets.mjs
git diff --check
git add public/splats/knowledge-space/surfaces public/models/knowledge-space/surfaces public/textures/knowledge-space/surfaces public/manifests/knowledge-space/surfaces src/lib/knowledge-space/surfaceRegionManifest.ts scripts/verify-atlas-surface-assets.mjs tests/knowledgeSurfaceAssets.test.ts
git commit -m "assets: import Atlas flagship surface"
```

### Task 5: Add first-person locomotion and interaction

**Files:**

- Create: `src/components/knowledge-surface/runtime/input/SurfaceInputSystem.ts`
- Create: `src/components/knowledge-surface/runtime/locomotion/FirstPersonLocomotionSystem.ts`
- Create: `src/components/knowledge-surface/runtime/physics/SurfacePhysicsSystem.ts`
- Create: `src/components/knowledge-surface/runtime/interaction/SurfaceInteractionSystem.ts`
- Create: `tests/knowledgeSurfaceLocomotion.test.ts`

- [ ] **Step 1: Write pure movement tests**

Test walk, sprint, slope limit, grounded transitions, head-height, turn,
collision slide, region boundary, and reduced-motion camera response.

- [ ] **Step 2: Implement capsule authority**

Rapier capsule owns position and contact. RAD pixels never provide collision or
ground height.

- [ ] **Step 3: Implement first-person input**

Support pointer lock, keyboard, touch, accessible exit, focus loss, and route
pause. Do not render a body, vehicle, or ship.

- [ ] **Step 4: Add two beacons**

Research beacon exposes approved interaction content. Return beacon starts the
reverse no-overlap transition. Both anchors come from gameplay mesh nodes.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeSurfaceLocomotion.test.ts
npm run lint
git diff --check
git add src/components/knowledge-surface/runtime tests/knowledgeSurfaceLocomotion.test.ts
git commit -m "feat: add Atlas first-person surface traversal"
```

### Task 6: Measure Surface wall-clock streaming and visual quality

**Files:**

- Create: `src/components/knowledge-surface/runtime/monitoring/SurfacePerformanceMonitor.ts`
- Create: `scripts/run-atlas-surface-slice.mjs`
- Create: `tests/knowledgeSurfaceTiming.test.ts`

- [ ] **Step 1: Fix the route clock**

Run for `90_000ms` from monotonic elapsed time with 5,400 60 Hz control
keyframes and fixed 60 Hz physics. Rendered frames remain device-dependent.

- [ ] **Step 2: Enforce Spark frame accounting**

For every accepted rendered frame:

```text
sparkUpdateCalls === renderedFrames
framesWithZeroSparkUpdates === 0
framesWithMultipleSparkUpdates === 0
maxSparkUpdatesInOneFrame === 1
```

Write the accepted-frame ledger to
`output/playwright/atlas-surface-slice/spark-frame-ledger.json`, then bind its
actual SHA-256. The slice verifier reads that file, requires continuous indices
and monotonic update-before-render timestamps, and rederives all frame counts
and update-latency p95. Measure update latency around only the awaited update.

- [ ] **Step 3: Record observable Surface metrics**

Record Range intervals/bytes, proven prefetch reuse, configured budget, active
SplatMesh count, CPU/GPU memory trend, recognizable time, continuity, update
latency, overdraw, black-edge contamination, recovery, and resource deltas.
Never report unsupported exact Spark page counters.

Apply the immutable Gate R1 thresholds: 90-second wall clock, 5,400 control
keyframes but device-dependent rendered frames, supported-mobile 30 FPS,
Surface recognizable time at most 5 seconds, 20-minute soak, late-window
CPU/GPU growth at most 5 percent, recovery at most 5 seconds, one canvas, and
zero GPU runtime overlap.

Reuse the fixed color pipeline: linear-sRGB working space, sRGB output, and
neutral tone mapping. Record renderer configuration, texture/material color
annotations, post-processing output, and cross-runtime comparison evidence;
runtime evidence cannot supply a different color name or threshold.

- [ ] **Step 4: Run network and visual scenarios**

Run current, slow, cancellation, rapid turn, contact alignment, true-black,
context loss, route exit, and re-entry.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeSurfaceTiming.test.ts
node scripts/run-atlas-surface-slice.mjs
git diff --check
git add src/components/knowledge-surface/runtime/monitoring scripts/run-atlas-surface-slice.mjs tests/knowledgeSurfaceTiming.test.ts
git commit -m "test: measure Atlas flagship surface"
```

### Task 7: Return to orbit without runtime overlap

**Files:**

- Create: `src/components/knowledge-surface/runtime/transition/OrbitReturnCoordinator.ts`
- Modify: `src/components/knowledge-surface/KnowledgePlanetSurfacePage.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Create: `tests/knowledgeSurfaceReturn.test.ts`

- [ ] **Step 1: Write reverse transition tests**

Require opaque cover, Surface loop stop, requests/Workers cancellation, Surface
resource zero, canvas zero, then WebGPU Space initialization at the saved anchor.

- [ ] **Step 2: Persist only semantic return state**

Store planet ID, return anchor, target, and versioned intent. Do not retain
Three, Spark, Rapier, page, Worker, or canvas objects.

- [ ] **Step 3: Restore Space after zero barrier**

Create one new Space runtime and reveal after recognizable near-orbit content.
Do not reuse the disposed WebGPU device or Surface renderer.

Record the symmetric `surfaceDisposeMs`, `spaceInitializeMs`,
`spaceRecognizableMs`, component-consistent `totalMs`, one-canvas maximum, zero
GPU overlap, linear-sRGB relative-exposure delta, and evidence hash. Return
transition time remains outside both route clocks.

- [ ] **Step 4: Run five cycles**

Record maximum canvas count, overlap count, request/worker/listener/page/physics
deltas, memory trend, and anchor error.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeSurfaceReturn.test.ts
npm run lint
git diff --check
git add src/components/knowledge-surface src/components/knowledge-space tests/knowledgeSurfaceReturn.test.ts
git commit -m "feat: return Atlas surface visitors to orbit"
```

### Task 8: Complete automated and human Plan 04 gate

**Files:**

- Create: `docs/atlas-quality/flagship-surface-review.md`
- Create: `scripts/verify-atlas-surface-slice.mjs`

- [ ] **Step 1: Run automated gates**

**Verifier phase:** post-decision Surface verification.

```powershell
node scripts/verify-atlas-renderer-r1.mjs
node scripts/verify-atlas-renderer-decision.mjs
node scripts/verify-atlas-surface-assets.mjs
node scripts/verify-atlas-surface-slice.mjs
npm run lint
npm test
npm run build
git diff --check
```

- [ ] **Step 2: Review final captures**

Review basin identity, first recognizable image, continuous refinement,
first-person scale, gameplay/splat/collider/navmesh alignment, beacons,
true-black edge, dynamic lighting, transition, recovery, and orbit return.

- [ ] **Step 3: Confirm scope**

Verify one region, one first-person loop, no visible body, no lander/rover, no
planet-sized 3DGS replacement, one canvas maximum, and zero runtime overlap.

- [ ] **Step 4: Wait for user approval**

The reviewer records the ordinary human result after inspecting the captures.

- [ ] **Step 5: Commit only after approval**

```powershell
git add docs/atlas-quality/flagship-surface-review.md scripts/verify-atlas-surface-slice.mjs
git commit -m "docs: approve Atlas flagship surface"
```

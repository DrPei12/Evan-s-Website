# Atlas Full-Quality Planet Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one complete AI Research planet approach from remote pixel through near orbit, with authored geology, atmosphere, lighting, audio, explicit entry handoff, measured performance, and Bruno-level human visual approval.

**Architecture:** Keep the planet itself as point → sphere mesh → atmosphere/cloud mesh → near-orbit mesh under every renderer decision. Semantic bands follow projected size, while pages inside each band refine continuously from screen contribution, view center, flight direction, target state, ETA, and the shared global budget; local `.RAD` environments never replace the complete planet sphere.

**Tech Stack:** final-decision-selected Three.js renderer, TSL node materials or WebGL shader/material equivalents, glTF/KTX2, shared page scheduler, Web Audio, React HUD, Node tests, Playwright screenshots, browser performance/streaming telemetry

**Scope boundary:** This phase delivers the B-level orbital experience. A later C-level AI Research surface is a separately routed 3DGS world with a mesh gameplay/collision layer and its own evidence gate; it is not implemented here and can never replace this orbital sphere, atmosphere, or near-orbit representation.

**Prerequisite gate:** Start only after Plan 02 passes on the one production backend locked by `renderer-decision.json`. Asset paths and hashes remain those approved by Asset Readiness; renderer behavior and thresholds remain those proved by Gate R1. This phase does not rerun the A/B spike, change `environmentLanguage`, or introduce a second backend.

---

### Task 1: Define the planet visual profile and LOD policy

**Files:**
- Create: `src/lib/knowledge-space/planetVisualProfiles.ts`
- Create: `src/lib/knowledge-space/planetLod.ts`
- Create: `tests/knowledgeSpacePlanetLod.test.ts`

- [ ] **Step 1: Write projected-size and hysteresis tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { selectPlanetLod } from '../src/lib/knowledge-space/planetLod.ts'
import { PLANET_VISUAL_PROFILES } from '../src/lib/knowledge-space/planetVisualProfiles.ts'
import { REPRESENTATION_POLICY } from '../src/lib/knowledge-space/representationPolicy.ts'

test('AI Research profile declares every approved visual layer', () => {
  const profile = PLANET_VISUAL_PROFILES['ai-research']!
  assert.equal(profile.surface.albedo.endsWith('.ktx2'), true)
  assert.equal(profile.surface.normal.endsWith('.ktx2'), true)
  assert.equal(profile.surface.roughness.endsWith('.ktx2'), true)
  assert.equal(profile.clouds?.alpha.endsWith('.ktx2'), true)
  assert.ok(profile.atmosphere.intensity > 0)
})

test('planet LOD follows projected diameter', () => {
  assert.equal(selectPlanetLod({ projectedDiameter: 0.8, previous: 'point' }), 'point')
  assert.equal(selectPlanetLod({ projectedDiameter: 8, previous: 'point' }), 'sphere')
  assert.equal(selectPlanetLod({ projectedDiameter: 140, previous: 'sphere' }), 'atmosphere')
  assert.equal(selectPlanetLod({ projectedDiameter: 420, previous: 'atmosphere' }), 'near')
})

test('LOD hysteresis prevents boundary flicker', () => {
  assert.equal(selectPlanetLod({ projectedDiameter: 78, previous: 'atmosphere' }), 'atmosphere')
  assert.equal(selectPlanetLod({ projectedDiameter: 78, previous: 'sphere' }), 'sphere')
})

test('planet profiles remain mesh/material assets under every renderer decision', () => {
  assert.equal(REPRESENTATION_POLICY.planet, 'planetary-mesh')
  assert.equal(REPRESENTATION_POLICY.futureCLevelSurface, 'separate-3dgs-world-plus-mesh-gameplay')
  const profile = PLANET_VISUAL_PROFILES['ai-research']!
  const urls = [...Object.values(profile.surface), profile.clouds?.alpha, profile.nightEmission].filter(Boolean)
  assert.equal(urls.some((url) => url!.endsWith('.rad')), false)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpacePlanetLod.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement profile types and the representative planet**

```ts
import type { SpacePlanetId } from './entityDefinitions.ts'

export type PlanetVisualProfile = {
  id: SpacePlanetId
  radius: number
  axialTilt: number
  rotationRadiansPerSecond: number
  surface: { albedo: string; normal: string; roughness: string; height: string }
  atmosphere: { color: string; intensity: number; falloff: number }
  clouds?: { alpha: string; color: string; rotationMultiplier: number }
  nightEmission?: string
}

export const PLANET_VISUAL_PROFILES: Partial<Record<SpacePlanetId, PlanetVisualProfile>> = {
  'ai-research': {
    id: 'ai-research',
    radius: 64,
    axialTilt: 0.18,
    rotationRadiansPerSecond: 0.006,
    surface: {
      albedo: '/textures/knowledge-space/planets/ai-research/albedo.ktx2',
      normal: '/textures/knowledge-space/planets/ai-research/normal.ktx2',
      roughness: '/textures/knowledge-space/planets/ai-research/roughness.ktx2',
      height: '/textures/knowledge-space/planets/ai-research/height.ktx2',
    },
    atmosphere: { color: '#78d8df', intensity: 1.15, falloff: 3.2 },
    clouds: {
      alpha: '/textures/knowledge-space/planets/ai-research/clouds-alpha.ktx2',
      color: '#d9fbff',
      rotationMultiplier: 1.12,
    },
    nightEmission: '/textures/knowledge-space/planets/ai-research/night-emission.ktx2',
  },
}
```

- [ ] **Step 4: Implement hysteretic LOD selection**

```ts
export type PlanetLod = 'point' | 'sphere' | 'atmosphere' | 'near'

const ORDER: PlanetLod[] = ['point', 'sphere', 'atmosphere', 'near']
const ENTER: Record<Exclude<PlanetLod, 'point'>, number> = {
  sphere: 2,
  atmosphere: 96,
  near: 320,
}

export function selectPlanetLod({
  projectedDiameter,
  previous,
}: {
  projectedDiameter: number
  previous: PlanetLod
}): PlanetLod {
  const currentIndex = ORDER.indexOf(previous)
  const next = ORDER[currentIndex + 1]
  if (next && projectedDiameter >= ENTER[next as Exclude<PlanetLod, 'point'>]) return next
  if (currentIndex > 0) {
    const currentThreshold = ENTER[previous as Exclude<PlanetLod, 'point'>]
    if (projectedDiameter < currentThreshold * 0.8) return ORDER[currentIndex - 1]
  }
  return previous
}
```

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/knowledgeSpacePlanetLod.test.ts`

Expected: PASS, 4 tests.

```powershell
git add src/lib/knowledge-space/planetVisualProfiles.ts src/lib/knowledge-space/planetLod.ts tests/knowledgeSpacePlanetLod.test.ts
git commit -m "feat: define Atlas planet visual LOD contract"
```

### Task 2: Produce and verify the AI Research planet texture set

**Files:**
- Create: `public/textures/knowledge-space/planets/ai-research/albedo.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-research/normal.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-research/roughness.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-research/height.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-research/clouds-alpha.ktx2`
- Create: `public/textures/knowledge-space/planets/ai-research/night-emission.ktx2`
- Modify: `scripts/verify-space-assets.mjs`
- Modify: `tests/knowledgeSpaceAssets.test.ts`

- [ ] **Step 1: Extend the asset test to every profile path**

```ts
import { PLANET_VISUAL_PROFILES } from '../src/lib/knowledge-space/planetVisualProfiles.ts'

test('every AI Research texture exists and uses the KTX2 identifier', () => {
  const profile = PLANET_VISUAL_PROFILES['ai-research']!
  const urls = [
    ...Object.values(profile.surface),
    profile.clouds!.alpha,
    profile.nightEmission!,
  ]
  for (const url of urls) {
    const bytes = readFileSync(new URL(`../public${url}`, import.meta.url))
    assert.deepEqual([...bytes.subarray(0, 12)], [0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a])
  }
})
```

- [ ] **Step 2: Produce the authored maps**

Use an equirectangular 2:1 source at 8192×4096 and export GPU-ready KTX2 maps at a quality that retains visible near-orbit geology. The profile must show distinct macro landforms, secondary normal detail, nonuniform roughness, height continuity across the longitude seam, non-repeating cloud formations, and night emission only where the concept calls for active research infrastructure.

The review rejects visible seams, polar pinching at the approved observation distance, flat roughness, baked lighting in albedo, cloud/albedo duplication, or color noise used in place of geology.

- [ ] **Step 3: Extend the verifier**

For each profile URL, verify KTX2 magic, nonzero dimensions from the header, expected 2:1 aspect for surface maps, and declared file-size limits. Print a table of path, dimensions, mip levels, and bytes.

- [ ] **Step 4: Run asset verification and human map review**

Run:

```powershell
node --test tests/knowledgeSpaceAssets.test.ts
node scripts/verify-space-assets.mjs
```

Expected: PASS. Inspect unlit albedo, normal, roughness, height, cloud, and emission maps individually before runtime integration.

- [ ] **Step 5: Commit the texture set**

```powershell
git add public/textures/knowledge-space/planets/ai-research scripts/verify-space-assets.mjs tests/knowledgeSpaceAssets.test.ts
git commit -m "assets: add AI Research planet material set"
```

### Task 3: Implement PlanetRenderer and LOD streaming

**Files:**
- Create: `src/components/knowledge-space/runtime/rendering/PlanetRenderer.ts`
- Create: `src/components/knowledge-space/runtime/streaming/LODStreamingSystem.ts`
- Modify: `src/components/knowledge-space/runtime/assets/SpaceAssetLoader.ts`
- Modify: `src/components/knowledge-space/runtime/entities/EntityRegistry.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpacePlanetRenderer.test.ts`

- [ ] **Step 1: Write the renderer source contract**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { SPACE_RENDERER_BACKEND } from '../src/lib/knowledge-space/rendererBackend.ts'

test('planet renderer owns point, surface, atmosphere, cloud, and near layers', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/PlanetRenderer.ts', import.meta.url), 'utf8')
  for (const layer of ['pointLayer', 'surfaceLayer', 'atmosphereLayer', 'cloudLayer', 'nearLayer']) {
    assert.match(source, new RegExp(layer))
  }
  assert.doesNotMatch(source, /SplatMesh|\.rad['"]/)
  if (SPACE_RENDERER_BACKEND === 'webgpu-mesh') {
    assert.match(source, /MeshBasicNodeMaterial/)
    assert.match(source, /normalView/)
    assert.match(source, /positionViewDirection/)
    assert.doesNotMatch(source, /ShaderMaterial|onBeforeCompile/)
  } else {
    assert.match(source, /MeshStandardMaterial/)
    assert.match(source, /ShaderMaterial/)
    assert.doesNotMatch(source, /MeshBasicNodeMaterial|three\/webgpu/)
  }
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpacePlanetRenderer.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement the layered planet object**

`PlanetRenderer.create(profile, assets)` builds one root group with:

- a sub-pixel point/sprite using the planet's atmospheric color;
- a 128-segment PBR sphere with albedo, normal, roughness, height, and night emission;
- a separately rotating cloud sphere at `radius * 1.006`;
- a back-sided atmosphere shell at `radius * 1.035`;
- a near layer with the highest mip residency and increased terrain displacement.

When WebGPU is selected, create the atmosphere node material using TSL:

```ts
import { color, float, normalView, positionViewDirection } from 'three/tsl'

const fresnel = float(1)
  .sub(normalView.dot(positionViewDirection).abs())
  .pow(profile.atmosphere.falloff)
const atmosphere = new THREE.MeshBasicNodeMaterial({
  side: THREE.BackSide,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
})
atmosphere.colorNode = color(profile.atmosphere.color).mul(fresnel)
atmosphere.opacityNode = fresnel.mul(profile.atmosphere.intensity)
```

Use node/standard materials imported from `three/webgpu`; do not introduce legacy custom shaders.

When WebGL2 + Spark is selected, keep the planet as traditional mesh and implement the equivalent atmosphere in the same WebGL scene:

```ts
const atmosphere = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    atmosphereColor: { value: new THREE.Color(profile.atmosphere.color) },
    intensity: { value: profile.atmosphere.intensity },
    falloff: { value: profile.atmosphere.falloff },
  },
  vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`,
  fragmentShader: `varying vec3 vNormal; varying vec3 vView;
    uniform vec3 atmosphereColor; uniform float intensity; uniform float falloff;
    void main(){ float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), falloff);
      gl_FragColor = vec4(atmosphereColor * fresnel * intensity, fresnel * intensity); }`,
})
```

Delete the unselected material branch from production source. In both outcomes the planet, atmosphere, clouds, and night side remain mesh/shader layers and share one depth/post pipeline with the local environment.

- [ ] **Step 4: Implement LODStreamingSystem**

Compute projected diameter from radius, camera distance, vertical FOV, and viewport height, then submit page candidates to `StreamingScheduler` with center, target, velocity, and ETA weights. Preload the next semantic band at 80% of its entry threshold, but refine texture/material pages continuously inside the global budget. Transition point/sphere/atmosphere/near bands through a deterministic 600ms opacity/scale blend only after the incoming coarse page is resident; never hard-swap a visible band.

Dispose evicted textures only after no layer references them. Pin current and incoming transition pages until the blend ends, then release the old pages to global LRU. The AI Research renderer remains registered even while represented as a point.

Register the renderer and streaming system through `SpaceRuntime`; do not create a planet-specific loop. Extend the Plan 01 readiness barrier so a targeted launch cannot reveal the Space Scene until the active target's far point representation is registered and visible. Higher LOD assets remain noncritical and stream after reveal.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpacePlanetLod.test.ts tests/knowledgeSpacePlanetRenderer.test.ts tests/knowledgeSpaceAssets.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime src/lib/knowledge-space tests/knowledgeSpacePlanetRenderer.test.ts
git commit -m "feat: render progressive Atlas planets"
```

### Task 4: Establish physical lighting and restrained post-processing

**Files:**
- Create: `src/components/knowledge-space/runtime/rendering/LightingSystem.ts`
- Create: `src/components/knowledge-space/runtime/rendering/PostProcessingSystem.ts`
- Modify: `src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpaceLighting.test.ts`

- [ ] **Step 1: Write visual-system source assertions**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { SPACE_RENDERER_BACKEND } from '../src/lib/knowledge-space/rendererBackend.ts'

test('space lighting uses a stellar key, HDR output, shadows, and selected post-processing', () => {
  const renderer = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts', import.meta.url), 'utf8')
  const lighting = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/LightingSystem.ts', import.meta.url), 'utf8')
  const post = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/PostProcessingSystem.ts', import.meta.url), 'utf8')
  assert.match(renderer, /HalfFloatType/)
  assert.match(renderer, /NeutralToneMapping/)
  assert.match(lighting, /DirectionalLight/)
  assert.match(lighting, /castShadow/)
  assert.match(post, /bloom/)
  assert.doesNotMatch(lighting, /Fog/)
  if (SPACE_RENDERER_BACKEND === 'webgpu-mesh') {
    assert.match(post, /PostProcessing/)
    assert.doesNotMatch(post, /EffectComposer|UnrealBloomPass/)
  } else {
    assert.match(post, /EffectComposer/)
    assert.match(post, /UnrealBloomPass/)
    assert.doesNotMatch(post, /three\/webgpu/)
  }
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceLighting.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement LightingSystem**

Use one directional stellar key aligned with the authored system star, low-intensity hemispheric fill that does not lift the background above black, physically coherent planet phase, station/ship local lights, and shadow cameras sized only to the active near volume. Update shadow maps only when the active shadow-casting volume or key transform changes. When Spark is selected, forward the same normalized star direction, color, and exposure into the Gate R1-verified splat relighting path; gameplay mesh lighting remains authoritative for interactive surfaces.

- [ ] **Step 4: Implement selected-backend post-processing**

With WebGPU selected, create a node `PostProcessing` pipeline from a scene pass. With WebGL2 + Spark selected, create one `EffectComposer` with render and `UnrealBloomPass` passes over the unified mesh/splat scene. In both outcomes use neutral tone mapping, the same output color space/exposure, and restrained Bloom above the same emissive threshold so stars, thrusters, station lights, splat edges, and atmosphere rims glow without lifting true black. Expose one typed immutable quality profile; delete the unselected post path and do not create a reduced preset.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceLighting.test.ts tests/knowledgeSpacePlanetRenderer.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime/rendering src/components/knowledge-space/runtime/SpaceRuntime.ts tests/knowledgeSpaceLighting.test.ts
git commit -m "feat: add Atlas stellar lighting and post-processing"
```

### Task 5: Add force-coupled audio and the explicit entry boundary

**Files:**
- Create: `public/audio/knowledge-space/engine-main.ogg`
- Create: `public/audio/knowledge-space/rcs-burst.ogg`
- Create: `public/audio/knowledge-space/navigation-lock.ogg`
- Create: `public/audio/knowledge-space/approach-warning.ogg`
- Create: `public/audio/knowledge-space/collision-impact.ogg`
- Create: `public/audio/knowledge-space/autopilot-transition.ogg`
- Create: `public/audio/knowledge-space/stability-warning.ogg`
- Create: `src/components/knowledge-space/runtime/audio/AudioSystem.ts`
- Create: `src/lib/knowledge-space/planetEntry.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpaceHud.tsx`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpacePlanetEntry.test.ts`
- Create: `tests/knowledgeSpaceAudio.test.ts`

- [ ] **Step 1: Write the entry-boundary and force-coupled audio tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { createPlanetEntryRequest } from '../src/lib/knowledge-space/planetEntry.ts'

test('entry request stores a semantic planet and safe near-orbit return anchor', () => {
  assert.deepEqual(createPlanetEntryRequest({
    targetId: 'ai-research',
    returnPosition: { x: 0, y: 80, z: -795 },
  }), {
    version: 1,
    targetId: 'ai-research',
    returnAnchor: { kind: 'near-orbit', position: { x: 0, y: 80, z: -795 } },
  })
})
```

In `tests/knowledgeSpaceAudio.test.ts`:

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('audio reacts to runtime state instead of independent loops', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/audio/AudioSystem.ts', import.meta.url), 'utf8')
  for (const signal of ['appliedThrust', 'appliedTorque', 'controlMode', 'collisionImpulse', 'brakeStrength', 'angularVelocity']) {
    assert.match(source, new RegExp(signal))
  }
  assert.doesNotMatch(source, /setInterval|Math\.random/)
})
```

- [ ] **Step 2: Implement AudioSystem**

Create one Three `AudioListener` on the camera, a looping main-engine source whose gain/pitch follow normalized thrust, short RCS sources triggered by actual torque/strafe commands, navigation lock and autopilot cues on state transitions, collision gain derived from clamped contact impulse, an approach warning whose cadence follows safety brake strength, and a stability warning whose cadence follows excess angular velocity. Require a user gesture before resuming AudioContext; expose an enable-sound button when blocked. Stop, disconnect, and close owned buffers/nodes on dispose.

- [ ] **Step 3: Implement the entry request boundary**

`createPlanetEntryRequest()` validates a `SpacePlanetId` and finite return position. When `snapshot.entryReady` is true, HUD renders `data-enter-planet={targetId}`. Clicking it:

1. asks SpaceRuntime for the safe observation anchor;
2. stores the versioned request in sessionStorage key `atlas-planet-entry-v1`;
3. dispatches `window.dispatchEvent(new CustomEvent('atlas:planet-entry-requested', { detail: request }))`;
4. changes HUD state to `entry-requested` without navigating to a legacy planet page.

The later planet-interior project owns the event consumer and route. This phase delivers the approved explicit handoff contract without reviving a revoked interior.

- [ ] **Step 4: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpacePlanetEntry.test.ts tests/knowledgeSpaceAudio.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add public/audio/knowledge-space src/components/knowledge-space src/lib/knowledge-space/planetEntry.ts tests/knowledgeSpacePlanetEntry.test.ts tests/knowledgeSpaceAudio.test.ts
git commit -m "feat: add Atlas approach audio and planet entry handoff"
```

### Task 6: Add performance telemetry and the Bruno-level visual gate

**Files:**
- Create: `src/components/knowledge-space/runtime/monitoring/PerformanceMonitor.ts`
- Create: `scripts/verify-atlas-planet-slice.mjs`
- Modify: `package.json`
- Create: `docs/atlas-quality/planet-slice-review.md`
- Create: `tests/knowledgeSpacePerformanceMetrics.test.ts`

- [ ] **Step 1: Write the failing metric-contract test**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { REQUIRED_SPACE_METRICS } from '../src/components/knowledge-space/runtime/monitoring/PerformanceMonitor.ts'

test('planet-slice evidence contains render, page, sort, overdraw, network, and memory metrics', () => {
  assert.deepEqual(REQUIRED_SPACE_METRICS, [
    'frame.cpuMs', 'frame.gpuMs', 'frame.p50Ms', 'frame.p95Ms', 'frame.p99Ms',
    'stream.recognizableMs', 'stream.residentPages', 'stream.requestedPages',
    'stream.decodedPages', 'stream.evictedPages', 'stream.bandwidthBytesPerSecond',
    'stream.staleBytes', 'stream.cancelLatencyMs', 'stream.decodeMs',
    'render.sortLatencyMs', 'render.transparentOverdraw', 'render.blackEdgeLeakRatio',
    'visual.refinementDiscontinuity', 'memory.cpuBytes', 'memory.gpuBytes',
  ])
})
```

- [ ] **Step 2: Verify the missing monitor failure**

Run: `node --test tests/knowledgeSpacePerformanceMetrics.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement bounded telemetry**

Record rolling CPU/GPU frame distributions, long frames, renderer resources, JS heap when available, CPU/GPU residency, current/slow-network recognizable time, requested/decoded/resident/evicted pages, bandwidth, stale bytes, cancellation latency, decode time, refinement discontinuity, transparent overdraw, and black-edge leak. With Spark selected, measure p95 splat sort/update latency; with WebGPU selected, record `0` plus backend identity rather than omitting the field. Publish one aggregate sample per second through debug observability; do not update React per frame.

- [ ] **Step 4: Add `verify:atlas-planet-slice`**

```json
"verify:atlas-planet-slice": "node scripts/verify-atlas-planet-slice.mjs"
```

The managed Playwright runner captures deterministic states at remote point, sphere, atmosphere, and near orbit under current network, slow network, and midflight cancellation. It verifies no black/blank capture, records performance JSON to `output/playwright/atlas-planet-slice/metrics.json`, asserts the entry button is absent at unsafe speed and visible at safe observation hold, and fails on console errors, resource growth after reentry, first recognizable content over `2_000ms` current/`5_000ms` slow, refinement discontinuity over `0.12`, cancellation over `500ms`, stale transfer over `1_048_576` bytes, page-budget overflow, or the exact Gate R1 sort/black-edge threshold stored in the renderer decision evidence.

- [ ] **Step 5: Create the human review rubric**

`planet-slice-review.md` contains checkboxes for ship material detail, station/local-environment finish, force-coupled thrusters, true-black field, transparent-edge cleanliness, mesh/local-environment occlusion, continuous refinement, stellar variation, planet geological identity, seamless texture projection, atmosphere/cloud separation, night-side behavior, lighting phase, approach scale, collision recovery, audio response, and side-by-side motion comparison with Bruno Simon's current portfolio.

- [ ] **Step 6: Run the complete vertical-slice gate**

```powershell
node scripts/verify-atlas-renderer-decision.mjs
npm run verify:atlas-planet-slice
npm run verify:atlas-navigation
node --test tests/knowledgeSpacePerformanceMetrics.test.ts
npm run lint
npm test
npm run build
```

Expected: all commands exit `0`; the locked renderer and approved asset hashes remain valid, reference desktop normal flight and approach sustain the design target of 60 FPS, and no visible quality compromise is introduced to reach it.

- [ ] **Step 7: Perform and record human approval**

Open every capture and test the live motion sequence. Record reviewer, date, reference browser/GPU, each rubric result, and links to captured artifacts. Plan 04 must not start until all blocking visual items pass.

- [ ] **Step 8: Commit the quality gate**

```powershell
git add package.json src/components/knowledge-space/runtime/monitoring scripts/verify-atlas-planet-slice.mjs docs/atlas-quality/planet-slice-review.md tests/knowledgeSpacePerformanceMetrics.test.ts
git commit -m "test: gate the full-quality Atlas planet slice"
```

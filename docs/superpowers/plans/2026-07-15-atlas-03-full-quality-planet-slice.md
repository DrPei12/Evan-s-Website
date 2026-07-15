# Atlas Full-Quality Planet Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one complete AI Research planet approach from remote pixel through near orbit, with authored geology, atmosphere, lighting, audio, explicit entry handoff, measured performance, and Bruno-level human visual approval.

**Architecture:** Drive visual state from projected size and distance, not route-specific timers. `PlanetRenderer` owns point, sphere, atmosphere/cloud, and near-orbit layers behind a stable entity ID; `LODStreamingSystem` preloads the next layer and releases obsolete heavy assets without switching to a separate low-quality scene.

**Tech Stack:** Three.js WebGPURenderer, TSL/node materials, glTF/KTX2, Web Audio, React HUD, Node tests, Playwright screenshots, browser performance telemetry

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

Expected: PASS, 3 tests.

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

test('planet renderer owns point, surface, atmosphere, cloud, and near layers', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/PlanetRenderer.ts', import.meta.url), 'utf8')
  for (const layer of ['pointLayer', 'surfaceLayer', 'atmosphereLayer', 'cloudLayer', 'nearLayer']) {
    assert.match(source, new RegExp(layer))
  }
  assert.match(source, /MeshBasicNodeMaterial/)
  assert.match(source, /normalView/)
  assert.match(source, /positionViewDirection/)
  assert.doesNotMatch(source, /ShaderMaterial|onBeforeCompile/)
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

Create the atmosphere node material using TSL:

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

- [ ] **Step 4: Implement LODStreamingSystem**

Compute projected diameter from radius, camera distance, vertical FOV, and viewport height. Preload the next layer at 80% of its entry threshold, switch only after assets resolve, and apply the hysteretic `selectPlanetLod()` result. Keep the current layer visible on load failure and report the exact failed resource; never substitute an unrelated material.

Dispose evicted textures only after no layer references them. The AI Research renderer remains registered even while represented as a point.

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

test('space lighting uses a stellar key, HDR output, shadows, and node post-processing', () => {
  const renderer = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts', import.meta.url), 'utf8')
  const lighting = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/LightingSystem.ts', import.meta.url), 'utf8')
  const post = readFileSync(new URL('../src/components/knowledge-space/runtime/rendering/PostProcessingSystem.ts', import.meta.url), 'utf8')
  assert.match(renderer, /HalfFloatType/)
  assert.match(renderer, /NeutralToneMapping/)
  assert.match(lighting, /DirectionalLight/)
  assert.match(lighting, /castShadow/)
  assert.match(post, /PostProcessing/)
  assert.match(post, /bloom/)
  assert.doesNotMatch(lighting, /Fog/)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceLighting.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement LightingSystem**

Use one directional stellar key aligned with the authored system star, low-intensity hemispheric fill that does not lift the background above black, physically coherent planet phase, station/ship local lights, and shadow cameras sized only to the active near volume. Update shadow maps only when the active shadow-casting volume or key transform changes.

- [ ] **Step 4: Implement node post-processing**

Create a WebGPU `PostProcessing` pipeline from a scene pass. Apply neutral tone mapping and restrained bloom only above the emissive threshold so stars, thrusters, station lights, and atmosphere rims glow without turning black space gray. Expose bloom strength/threshold in a typed immutable quality profile; do not create a reduced preset.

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

- [ ] **Step 1: Implement bounded telemetry**

Record rolling CPU frame time, GPU frame time when timestamp queries are available, p50/p95/p99 frame time, long frames over 50ms, renderer geometry/texture/program counts, JS heap where available, and cold/warm asset load durations. Publish one aggregate sample per second through debug observability; do not update React per frame.

- [ ] **Step 2: Add `verify:atlas-planet-slice`**

```json
"verify:atlas-planet-slice": "node scripts/verify-atlas-planet-slice.mjs"
```

The managed Playwright runner captures deterministic states at remote point, sphere, atmosphere, and near orbit; verifies no black/blank capture; records performance JSON to `output/playwright/atlas-planet-slice/metrics.json`; asserts the entry button is absent at unsafe speed and visible at safe observation hold; and fails on console errors or resource growth after reentry.

- [ ] **Step 3: Create the human review rubric**

`planet-slice-review.md` contains checkboxes for ship material detail, station finish, force-coupled thrusters, true-black field, stellar variation, planet geological identity, seamless texture projection, atmosphere/cloud separation, night-side behavior, lighting phase, approach scale, collision recovery, audio response, and side-by-side motion comparison with Bruno Simon's current portfolio.

- [ ] **Step 4: Run the complete vertical-slice gate**

```powershell
npm run verify:atlas-planet-slice
npm run verify:atlas-navigation
npm run lint
npm test
npm run build
```

Expected: all commands exit `0`; reference desktop normal flight and approach sustain the design target of 60 FPS; no visible quality compromise is introduced to reach it.

- [ ] **Step 5: Perform and record human approval**

Open every capture and test the live motion sequence. Record reviewer, date, reference browser/GPU, each rubric result, and links to captured artifacts. Plan 04 must not start until all blocking visual items pass.

- [ ] **Step 6: Commit the quality gate**

```powershell
git add package.json src/components/knowledge-space/runtime/monitoring scripts/verify-atlas-planet-slice.mjs docs/atlas-quality/planet-slice-review.md
git commit -m "test: gate the full-quality Atlas planet slice"
```

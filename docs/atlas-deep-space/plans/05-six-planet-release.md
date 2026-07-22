# Atlas Plan 05: Six-Planet Orbital Release

> **For implementation agents:** Execute tasks in checkbox order. Preserve the
> selected split architecture and one approved flagship Surface.

**Goal:** Release six B-level orbital planets, the navigation station, and one
C-level AI Research Surface with PC keyboard/mouse controls, recovery,
lifecycle, and measured reference-PC performance evidence.

**Architecture:** Space remains the single WebGPU mesh-streaming runtime.
Surface remains the separately loaded WebGL2 + Spark runtime. The release runner
must prove full Orbit → Space → Surface → Space → Orbit ownership without
overlapping canvases or GPU runtimes.

**Prerequisite:** Plans 00–04 and their ordinary human reviews pass. The plain
user renderer decision selects
`split-webgpu-space-webgl2-spark-surface`, records
`environmentLanguage: "primary"`, `spaceBackend: "webgpu-mesh"`,
`surfaceBackend: "webgl2-spark"`, one canvas, and zero GPU overlap. The R0,
approved Asset Readiness, Gate R1 reference-PC/playtest/performance/visual
results, and accepted Surface product scope remain available for inspection.

**Release boundary:** Six orbital planets receive complete mesh-sphere visual
profiles. Only AI Research has a Surface. Do not create five reduced-quality
Surface worlds.

---

### Task 1: Add five final orbital planet profiles

**Files:**

- Modify: `src/lib/knowledge-space/planetVisualProfiles.ts`
- Modify: `src/lib/knowledge-space/planetLod.ts`
- Create: `public/textures/knowledge-space/planets/ai-agents/`
- Create: `public/textures/knowledge-space/planets/rag/`
- Create: `public/textures/knowledge-space/planets/developer-tools/`
- Create: `public/textures/knowledge-space/planets/product-judgment/`
- Create: `public/textures/knowledge-space/planets/personal-systems/`
- Create: `docs/atlas-quality/six-planet-orbital-assets.schema.json`
- Create: `docs/atlas-quality/six-planet-orbital-assets.json`
- Create: `scripts/verify-atlas-six-planet-assets.mjs`
- Create: `tests/knowledgeSpaceSixPlanets.test.ts`

- [ ] **Step 1: Write failing completeness tests**

Require six unique profiles with albedo, normal, roughness, height, atmosphere,
night-side identity where authored, point/sphere/atmosphere/near bands, and
final hashes.

- [ ] **Step 2: Import approved final textures**

Use only final KTX2/material assets with source, license, hash, bounds, and size
records. No planet profile may reference RAD or SPZ. Record every new texture
and a deterministic aggregate SHA-256 in
`docs/atlas-quality/six-planet-orbital-assets.json`; this release asset artifact
extends product content without rewriting the earlier renderer Asset Readiness
evidence.

- [ ] **Step 3: Tune visual identity**

Give each planet distinct geology, color, clouds, atmosphere, night side,
rotation, and axial tilt without changing representation class.

- [ ] **Step 4: Run and commit**

```powershell
node --test tests/knowledgeSpaceSixPlanets.test.ts
node scripts/verify-atlas-six-planet-assets.mjs
npm run lint
git diff --check
git add `
  src/lib/knowledge-space `
  public/textures/knowledge-space/planets `
  docs/atlas-quality/six-planet-orbital-assets.schema.json `
  docs/atlas-quality/six-planet-orbital-assets.json `
  scripts/verify-atlas-six-planet-assets.mjs `
  tests/knowledgeSpaceSixPlanets.test.ts
git commit -m "feat: complete Atlas orbital planet profiles"
```

### Task 2: Tune navigation across all targets

**Files:**

- Modify: `src/lib/knowledge-space/entityDefinitions.ts`
- Modify: `src/lib/knowledge-space/autopilot.ts`
- Modify: `src/lib/knowledge-space/approachSafety.ts`
- Modify: `src/lib/knowledge-space/prefetchPolicy.ts`
- Create: `tests/knowledgeSpaceReleaseNavigation.test.ts`

- [ ] **Step 1: Write route matrix tests**

Require manual and autopilot access, safe observation radius, non-destructive
approach, target preservation, manual takeover, resume, jump eligibility, and
return recovery for all six planets.

- [ ] **Step 2: Tune measured travel**

Use Plan 02 evidence to keep representative non-jump routes within authored
45–90 second travel bands. Do not move targets to hide streaming failures.

- [ ] **Step 3: Verify scheduler priority**

Assert target and velocity pages outrank peripheral pages, cancellation is
bounded, and exact Atlas page telemetry remains balanced.

- [ ] **Step 4: Run and commit**

```powershell
node --test tests/knowledgeSpaceReleaseNavigation.test.ts
git diff --check
git add src/lib/knowledge-space tests/knowledgeSpaceReleaseNavigation.test.ts
git commit -m "feat: tune Atlas six-planet navigation"
```

### Task 3: Complete shared effects, audio, and HUD

**Files:**

- Modify: `src/components/knowledge-space/runtime/effects/ShipEffectsSystem.ts`
- Modify: `src/components/knowledge-space/runtime/effects/StationEffectsSystem.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpaceHud.tsx`
- Modify: `src/components/knowledge-space/StarMapPanel.tsx`
- Create: `src/components/knowledge-space/runtime/audio/SpaceAudioSystem.ts`
- Create: `tests/knowledgeSpaceReleaseFeedback.test.ts`

- [ ] **Step 1: Write force-response tests**

Require main-engine, RCS pitch/yaw/roll, braking, collision, autopilot, target,
and warning states to come from simulation forces and navigation state.

- [ ] **Step 2: Add restrained visual feedback**

Use thrust-linked emissive response, particles, station motion, target markers,
and true-black-safe Bloom. Do not add a second renderer or DOM animation loop.

- [ ] **Step 3: Add route-owned audio**

Create engine, RCS, warning, target, collision, and ambience nodes. Route exit
disconnects every node and listener.

- [ ] **Step 4: Run and commit**

```powershell
node --test tests/knowledgeSpaceReleaseFeedback.test.ts
npm run lint
git diff --check
git add src/components/knowledge-space tests/knowledgeSpaceReleaseFeedback.test.ts
git commit -m "feat: finish Atlas flight feedback"
```

### Task 4: Lock the PC input and support contract

**Files:**

- Create: `src/components/knowledge-space/PcControlsGuide.tsx`
- Create: `src/lib/knowledge-space/pcSupportProfile.ts`
- Modify: `src/components/knowledge-space/runtime/input/InputSystem.ts`
- Modify: `src/components/knowledge-surface/runtime/input/SurfaceInputSystem.ts`
- Modify: `src/lib/knowledge-space/resourceBudget.ts`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Create: `tests/knowledgeSpacePcSupport.test.ts`

- [ ] **Step 1: Write the PC support-profile tests**

Require a recorded reference-PC profile, WebGPU for Space, WebGL2 for Surface,
pointer-lock capability, keyboard/mouse control mappings, and a readable
compatibility state before a launch that cannot be completed. Define support
from capabilities and the recorded test profile, not a broad claim about every
desktop browser.

- [ ] **Step 2: Finish the keyboard/mouse control guide**

Expose pitch/yaw, thrust/brake, translation, roll, pointer-lock exit, star map,
autopilot takeover/resume, Surface walk/sprint/activate, pause, and return
controls as accessible DOM help. Runtime input continues to use the normalized
`FlightInput` and Surface input contracts from Plans 01 and 04.

- [ ] **Step 3: Keep one full-quality PC resource profile**

Keep the reference-PC residency budget measured in R1. Do not add a mobile
budget, touch adapter, alternate geometry, omitted materials, fewer lights, or
a reduced planet set in the current release.

- [ ] **Step 4: Apply reduced motion**

Remove shake and large transition displacement, clamp camera overshoot, and
preserve the full 3D scene, controls, physics, assets, and destinations.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeSpacePcSupport.test.ts
npm run lint
git diff --check
git add src/components/knowledge-space src/components/knowledge-surface src/lib/knowledge-space tests/knowledgeSpacePcSupport.test.ts
git commit -m "feat: lock the Atlas PC support contract"
```

### Task 5: Complete compatibility and recovery

**Files:**

- Create: `src/components/knowledge-space/SpaceCompatibilityError.tsx`
- Create: `src/components/knowledge-surface/SurfaceCompatibilityError.tsx`
- Create: `src/lib/knowledge-space/runtimeErrors.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Modify: `src/components/knowledge-surface/runtime/PlanetSurfaceRuntime.ts`
- Create: `tests/knowledgeSpaceRecovery.test.ts`
- Create: `tests/knowledgeSurfaceRecovery.test.ts`

- [ ] **Step 1: Write error classification tests**

Cover renderer unsupported, critical asset, physics bootstrap, WebGPU device
loss, WebGL context loss, Spark update failure, and unexpected failure.

- [ ] **Step 2: Implement bounded loading failure**

Retry individual network/decode failures twice with 250 ms and 750 ms backoff.
Then cancel the generation, release partial resources, and expose the exact
asset and phase. Do not switch renderer or scene quality.

- [ ] **Step 3: Recover by full reinitialization**

Persist only safe semantic state. Dispose the failed route completely before
creating a new route runtime. Never reuse disposed GPU, Spark, Rapier, page,
Worker, or listener state.

- [ ] **Step 4: Run and commit**

```powershell
node --test tests/knowledgeSpaceRecovery.test.ts tests/knowledgeSurfaceRecovery.test.ts
npm run lint
git diff --check
git add src/components/knowledge-space src/components/knowledge-surface src/lib/knowledge-space/runtimeErrors.ts tests/knowledgeSpaceRecovery.test.ts tests/knowledgeSurfaceRecovery.test.ts
git commit -m "feat: add split Atlas runtime recovery"
```

### Task 6: Retire legacy world runtimes

**Files:**

- Modify: `src/app/knowledge/ai-research/page.tsx`
- Modify: `src/app/knowledge/ai-agents/page.tsx`
- Modify: `src/app/knowledge/rag/page.tsx`
- Modify: `src/app/knowledge/developer-tools/page.tsx`
- Modify: `src/app/knowledge/product-judgment/page.tsx`
- Modify: `src/app/knowledge/personal-systems/page.tsx`
- Modify: `src/app/knowledge/judgments/page.tsx`
- Delete: `src/components/knowledge-worlds/`
- Delete: `src/lib/knowledge-worlds/`
- Delete: `scripts/verify-atlas-worlds.mjs`
- Modify: `src/lib/legacyKnowledgeRedirects.ts`
- Create: `tests/legacyKnowledgeRedirects.test.ts`

- [ ] **Step 1: Write redirect tests first**

Valid old planet URLs redirect to targeted Space launch. Judgment claims return
to Orbit with a retired-mode explanation. Invalid IDs remain at Orbit with a
visible reason.

- [ ] **Step 2: Replace route pages**

Use permanent redirects to
`/knowledge/space?mode=targeted&target={space-entity-id}`.
`/knowledge/judgments` redirects to `/knowledge`.

- [ ] **Step 3: Delete revoked implementations**

Remove legacy world/Judgment Map runtime files and their tests only after every
replacement route passes. Retain canonical Atlas entity identity and Orbit
visual data.

- [ ] **Step 4: Run and commit**

```powershell
node --test tests/legacyKnowledgeRedirects.test.ts tests/knowledgeSpace*.test.ts tests/knowledgeSurface*.test.ts
npm run lint
npm run build
git diff --check
git add -A src tests scripts/verify-atlas-worlds.mjs
git commit -m "refactor: retire legacy Atlas worlds"
```

### Task 7: Replace SEO and release automation

**Files:**

- Modify: `src/app/sitemap.ts`
- Modify: `src/app/llms.txt/route.ts`
- Create: `scripts/verify-atlas-space.mjs`
- Modify: `package.json`
- Create: `tests/knowledgeAtlasSeo.test.ts`
- Create: `tests/atlasReleaseScreenshotGuard.test.ts`

- [ ] **Step 1: Write publication tests**

Publish `/knowledge`, `/knowledge/space`, and
`/knowledge/space/ai-research/surface`. Do not advertise old worlds, Judgment
Map, or five absent surfaces.

- [ ] **Step 2: Build the managed runner**

Run the R0 report check, R1 result check, plain renderer decision, Surface, and
six-planet release-asset verifiers, then Orbit, Space routes, one full Surface
round trip, network profiles, recovery, reference PC, reduced motion, and soak.
The R1 verifier derives metrics from the referenced PC, network, transition,
soak/recovery, frame, visual, and human-review files.
Close browsers and servers in `finally`.

- [ ] **Step 3: Enforce split lifecycle**

At every transition sample require `maxCanvasCount = 1` and
`gpuRuntimeOverlapCount = 0`. Verify route exit returns all workers, requests,
listeners, physics worlds, pages, canvases, and GPU runtimes to baseline.

- [ ] **Step 4: Capture release evidence**

Capture Orbit, station, ship states, star map, all six orbital planet LoD
stages, atmospheric transition, flagship Surface, first-person path, beacons,
return transition, and recovery. Reject blank, lifted-black, uniform-color, or
alpha-only black captures. Record the run session, test-device ID, scenario,
and source trace for each capture.

- [ ] **Step 5: Run and commit**

```powershell
node --test tests/knowledgeAtlasSeo.test.ts tests/atlasReleaseScreenshotGuard.test.ts
npm run verify:atlas-space
npm run lint
npm test
npm run build
git diff --check
git add src/app scripts/verify-atlas-space.mjs package.json tests
git commit -m "test: verify Atlas split-runtime release"
```

### Task 8: Final human release gate

**Files:**

- Create: `docs/atlas-quality/six-planet-release-review.md`

- [ ] **Step 1: Run from a clean checkout**

**Execution environment:** `clean checkout / CI`.

```powershell
npm ci
npm --prefix spikes/atlas-renderer-decision ci
node scripts/verify-atlas-renderer-r0.mjs --mode evidence
node scripts/verify-atlas-renderer-r1.mjs
node scripts/verify-atlas-renderer-decision.mjs
node scripts/verify-atlas-six-planet-assets.mjs
npm run lint
npm test
npm run build
npm run verify:atlas-space
```

Expected: R0, approved assets, real R1 reference-PC/performance/lifecycle/
visual results, the accepted Surface scope, and the plain user renderer
decision are consistent with the production tree. The release run then proves
the selected Space/Surface lifecycle and final six-planet experience directly.

- [ ] **Step 2: Review visual and motion evidence**

Reject low-detail assets, unreadable ship/station, indistinguishable planets,
LoD pop, flat atmosphere, unstable splats, gameplay/splat mismatch, broken
first-person scale, lifted black, weak controls, or broken handoff.

- [ ] **Step 3: Confirm quality parity**

Compare assets, entities, materials, lights, interactions, collider/navmesh,
and hashes across the reference PC, reduced motion, network, and recovery.

- [ ] **Step 4: Confirm release scope**

Require six B-level orbital planets, one C-level AI Research Surface, no other
Surface, no lander/rover, no dual canvas, no Spark in Space, no WebGPU in
Surface, and no legacy world/Judgment Map runtime.

- [ ] **Step 5: Wait for explicit approval and commit**

```powershell
git add docs/atlas-quality/six-planet-release-review.md
git commit -m "docs: approve Atlas deep-space release"
```

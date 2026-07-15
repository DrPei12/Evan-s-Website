# Atlas Deep-Space Flight Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the legacy six-world Atlas with the approved Orbit Hub → deep-space flight experience through five independently testable delivery plans.

**Architecture:** Preserve `/knowledge` as an abstract Orbit Hub, hand off only semantic launch intent to an independent `/knowledge/space` runtime, and grow that runtime from a route seam into a full-quality six-planet release. Each phase ends with a working browser surface and explicit tests; no phase treats the old world interiors or Judgment Map as requirements.

**Tech Stack:** Next.js 16.2.6, React 19.2.4, TypeScript, Three.js 0.184 WebGPURenderer/TSL, Rapier 3D WASM, glTF 2.0, KTX2, Web Audio, Node test runner, Playwright

---

## Source of truth

Read [`docs/superpowers/specs/2026-07-15-atlas-deep-space-flight-design.md`](../specs/2026-07-15-atlas-deep-space-flight-design.md) before executing any phase.

Only the Orbit Hub interaction is retained. Existing routes under `/knowledge/ai-research`, `/knowledge/ai-agents`, `/knowledge/rag`, `/knowledge/developer-tools`, `/knowledge/product-judgment`, `/knowledge/personal-systems`, and `/knowledge/judgments` remain migration inputs until Plan 04 replaces them with redirects and deletes their runtimes.

## Delivery order

1. [`2026-07-15-atlas-00-orbit-space-cutover.md`](./2026-07-15-atlas-00-orbit-space-cutover.md)
   - Remove six-world discovery from the Orbit Hub.
   - Add target lock, free-explore launch, directed launch, transition overlay, and `/knowledge/space` shell.
   - End state: two visibly separate scenes with a tested semantic handoff.

2. [`2026-07-15-atlas-01-space-runtime-flight-slice.md`](./2026-07-15-atlas-01-space-runtime-flight-slice.md)
   - Add route-scoped SpaceRuntime, WebGPU/WebGL2 renderer, Rapier physics, input, assisted 6DOF flight, chase camera, high-quality ship, navigation station, and black star field.
   - End state: a visitor can launch, fly around the station, and leave without leaked runtime resources.

3. [`2026-07-15-atlas-02-navigation-autopilot-approach.md`](./2026-07-15-atlas-02-navigation-autopilot-approach.md)
   - Add the star map, interruptible autopilot, compressed travel, jump, approach protection, non-destructive collision recovery, and safe session restoration.
   - End state: one representative target can be reached manually or automatically without getting lost.

4. [`2026-07-15-atlas-03-full-quality-planet-slice.md`](./2026-07-15-atlas-03-full-quality-planet-slice.md)
   - Add the first complete point → sphere → atmosphere → near-orbit planet pipeline, authored PBR/TSL materials, lighting, audio, explicit entry, performance telemetry, and visual review captures.
   - End state: one full-quality planet approach passes the Bruno-level human quality gate.

5. [`2026-07-15-atlas-04-six-planet-release.md`](./2026-07-15-atlas-04-six-planet-release.md)
   - Add five more authored planet profiles, mobile controls, reduced-motion tuning, recovery, legacy-route retirement, SEO updates, release automation, and full device profiling.
   - End state: six planets and the navigation station pass functional, visual, lifecycle, and measured performance gates.

## Phase gates

A phase may start only when the preceding phase has:

- all focused Node tests passing;
- `npm run lint` passing with zero warnings;
- `npm run build` passing;
- its Playwright smoke or release runner passing;
- a clean resource-lifecycle check for every canvas/runtime it introduces;
- a human screenshot review for any phase that changes visual output;
- a commit on the active implementation branch.

Plan 03 has an additional hard gate: do not expand from one planet to six until the representative planet, ship, station, lighting, materials, motion response, and approach sequence are approved at the required quality level.

## File ownership map

The implementation converges on this structure:

```text
src/app/knowledge/
  page.tsx                         Orbit Hub server route
  space/page.tsx                   Space Scene server route
  space/loading.tsx                bounded bootstrap UI
  space/error.tsx                  retry/return recovery UI

src/components/knowledge-atlas/
  KnowledgeAtlasPage.tsx           Orbit Hub client composition
  OrbitStage.tsx                   orbit target selection boundary
  AtlasOrbit3D.tsx                 preserved abstract orbit renderer
  OrbitLaunchPanel.tsx             free/directed launch controls
  LaunchTransitionOverlay.tsx      scene-switch masking animation

src/components/knowledge-space/
  KnowledgeSpacePage.tsx           React/runtime host boundary
  KnowledgeSpaceHud.tsx            flight and target status
  LaunchContinuationOverlay.tsx    critical-readiness transition cover
  StarMapPanel.tsx                 pull-out navigation UI
  SpaceCompatibilityError.tsx      unsupported-device explanation
  knowledgeSpace.module.css        route-scoped presentation
  runtime/
    SpaceRuntime.ts                lifecycle orchestrator
    FramePipeline.ts               ordered fixed-step phases
    RuntimeBridge.ts               bounded UI snapshots/events
    assets/SpaceAssetLoader.ts      GLB/KTX2/audio ownership
    camera/CameraSystem.ts          chase camera
    entities/EntityRegistry.ts      runtime entity instances
    effects/ShipEffectsSystem.ts    force-coupled ship feedback
    effects/StationEffectsSystem.ts authored station motion/lighting
    flight/FlightSystem.ts          assisted 6DOF forces
    input/InputSystem.ts            normalized control state
    navigation/NavigationSystem.ts  target/autopilot/jump orchestration
    physics/PhysicsSystem.ts        Rapier world and safety colliders
    rendering/SpaceRenderer.ts      WebGPU/WebGL2 renderer and scene
    rendering/PlanetRenderer.ts     planetary layers and LOD
    rendering/StarField.ts          black-field stellar points
    streaming/LODStreamingSystem.ts asset/detail transitions
    world/WorldOriginSystem.ts      floating origin

src/lib/knowledge-space/
  launchIntent.ts                  URL-safe scene handoff
  entityDefinitions.ts             six planets + station data
  flightModel.ts                   pure force/assist math
  autopilot.ts                     pure state machine
  approachSafety.ts                pure closing-speed policy
  gravityField.ts                  bounded planet gravity
  spaceSession.ts                  safe session persistence
  vectorMath.ts                    renderer-independent vectors

public/models/knowledge-space/      approved ship/station GLB assets
public/textures/knowledge-space/    KTX2 planet/material assets
public/audio/knowledge-space/       engine/navigation/impact assets

tests/knowledgeSpace*.test.ts       pure contracts and source gates
scripts/verify-atlas-space.mjs      managed Playwright release runner
scripts/verify-space-assets.mjs     asset manifest/quality contract
```

Files under `src/components/knowledge-worlds`, `src/lib/knowledge-worlds`, the old route-specific world tests, and `scripts/verify-atlas-worlds.mjs` are deleted only in Plan 04 after their replacement is proven.

## External API constraints

- Three.js WebGPURenderer must be imported through `three/webgpu`, initialized asynchronously, and may use its built-in WebGL2 backend when WebGPU is unavailable. Do not maintain two independent scene implementations.
- Custom planetary materials must use node materials/TSL; WebGPURenderer does not support legacy `ShaderMaterial`, `RawShaderMaterial`, or `onBeforeCompile()` customization.
- Rapier loads asynchronously and the physics world must not be constructed until the module is initialized.
- glTF image bitmaps and GPU resources require explicit disposal; route unmount must release them along with geometries, materials, textures, audio nodes, listeners, and the renderer.

Official references:

- [Three.js WebGPURenderer guide](https://threejs.org/manual/en/webgpurenderer)
- [Three.js WebGPURenderer API](https://threejs.org/docs/pages/WebGPURenderer.html)
- [Three.js GLTFLoader API](https://threejs.org/docs/pages/GLTFLoader.html)
- [Three.js TSL API](https://threejs.org/docs/pages/TSL.html)
- [Rapier JavaScript getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)
- [Rapier forces and impulses](https://rapier.rs/docs/user_guides/javascript/rigid_body_forces_and_impulses/)

## Roadmap verification

- [ ] **Step 1: Confirm every phase document exists**

Run:

```powershell
Get-ChildItem docs/superpowers/plans/2026-07-15-atlas-*.md | Select-Object -ExpandProperty Name
```

Expected: this roadmap plus Plans 00–04 are listed.

- [ ] **Step 2: Confirm the revoked plan family is absent**

Run:

```powershell
rg --files docs/superpowers/plans | rg '2026-07-10-(knowledge-atlas-six-worlds|atlas-0[0-7]-)'
```

Expected: no output and exit code `1`.

- [ ] **Step 3: Execute plans in order**

Do not cherry-pick later visual or release tasks ahead of their dependencies. Each phase document contains its own test-first steps and commit boundaries.

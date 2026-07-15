# Atlas Deep-Space Flight Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the legacy six-world Atlas with the approved Orbit Hub → deep-space flight experience through five independently testable delivery plans and one evidence-backed renderer decision gate.

**Architecture:** Preserve `/knowledge` as an abstract Orbit Hub, hand off only semantic launch intent to an independent `/knowledge/space` runtime, and use a hybrid representation selected by entity role. Before SpaceRuntime is implemented, a fair single-canvas spike selects either unified WebGL2 + Spark or WebGPU + mesh streaming; production then keeps only the selected backend while sharing renderer-neutral flight, physics, navigation, budget, and streaming contracts.

**Tech Stack:** Next.js 16.2.6, React 19.2.4, TypeScript, Three.js 0.184, renderer selected by Gate R, optional Spark 2.1.0 only after selection, Rapier 3D WASM, glTF 2.0, KTX2, Worker/Wasm streaming, Web Audio, Node test runner, Playwright

---

## Source of truth

Read [`docs/superpowers/specs/2026-07-15-atlas-deep-space-flight-design.md`](../specs/2026-07-15-atlas-deep-space-flight-design.md) before executing any phase.

Only the Orbit Hub interaction is retained. Existing routes under `/knowledge/ai-research`, `/knowledge/ai-agents`, `/knowledge/rag`, `/knowledge/developer-tools`, `/knowledge/product-judgment`, `/knowledge/personal-systems`, and `/knowledge/judgments` remain migration inputs until Plan 04 replaces them with redirects and deletes their runtimes.

Orbit Hub and Space Scene remain separate Three.js scenes, coordinate systems, scales, cameras, and lifecycles. They exchange semantic IDs and launch intent only. Free exploration and target-directed launch remain separate entry modes throughout every renderer outcome.

## Hybrid representation policy

| Atlas content | Production representation | Explicit boundary |
|---|---|---|
| Deep space, stars, galaxy distance field | procedural shaders and particles | never 3DGS |
| Remote point through complete planet and atmosphere | sphere mesh, planetary shader, KTX2/material LoD | never replaced by a planet-sized splat cloud |
| Player/NPC ships, satellites, interactive objects | glTF/PBR mesh | collision remains Rapier proxy geometry |
| Docking, approach safety, gameplay collision | Rapier plus invisible proxy collider | 3DGS does not provide authoritative collision |
| Navigation station, wreckage, orbital relic, local anomaly | `.RAD` 3DGS candidate only when Gate R selects WebGL2 + Spark; otherwise glTF/PBR mesh | local environment only |
| Black-hole lensing, dynamic atmosphere, physical lighting | shader and mesh | never 3DGS |
| Future C-class priority-planet surface | separate 3DGS surface world plus mesh gameplay layer when separately approved | not the Space Scene planet sphere and not first-release scope |

The representation registry is data-driven, but it cannot override these boundaries. A local 3DGS environment and its gameplay mesh/collider share one semantic entity ID without sharing render geometry.

## Delivery order

1. [`2026-07-15-atlas-00-orbit-space-cutover.md`](./2026-07-15-atlas-00-orbit-space-cutover.md)
   - Remove six-world discovery from the Orbit Hub.
   - Add target lock, free-explore launch, directed launch, transition overlay, and `/knowledge/space` shell.
   - End state: two visibly separate scenes with a tested semantic handoff.

**Gate R — mandatory before Plan 01:** [`2026-07-15-atlas-renderer-decision-spike.md`](./2026-07-15-atlas-renderer-decision-spike.md)
   - Compare unified `WebGLRenderer + Spark + mesh + Rapier` against `WebGPURenderer + mesh/shader/texture LoD` with identical content, 75-second flight, physics, network, recovery, desktop, and real-mobile evidence.
   - End state: `docs/atlas-renderer-decision/renderer-decision.json` records exactly one selected backend, or `status: blocked`. Plan 01 cannot start while blocked.

2. [`2026-07-15-atlas-01-space-runtime-flight-slice.md`](./2026-07-15-atlas-01-space-runtime-flight-slice.md)
   - Consume Gate R, add one route-scoped renderer, shared resource budget/streaming scheduler, Rapier physics, input, assisted 6DOF flight, chase camera, high-quality ship, navigation station, and black star field.
   - End state: a visitor can launch, fly around the station, and leave without leaked runtime resources.

3. [`2026-07-15-atlas-02-navigation-autopilot-approach.md`](./2026-07-15-atlas-02-navigation-autopilot-approach.md)
   - Add the star map, interruptible autopilot, target/velocity/ETA-aware prefetch, compressed travel, jump, approach protection, non-destructive collision recovery, and safe session restoration.
   - End state: one representative target can be reached manually or automatically without getting lost.

4. [`2026-07-15-atlas-03-full-quality-planet-slice.md`](./2026-07-15-atlas-03-full-quality-planet-slice.md)
   - Add the first complete point → sphere → atmosphere → near-orbit mesh planet pipeline, authored materials for the selected renderer, global-budget streaming, lighting, audio, explicit entry, performance/page/network telemetry, and visual review captures.
   - End state: one full-quality planet approach passes the Bruno-level human quality gate.

5. [`2026-07-15-atlas-04-six-planet-release.md`](./2026-07-15-atlas-04-six-planet-release.md)
   - Add five more authored mesh-planet profiles, mobile controls, platform resource budgets, reduced-motion tuning, recovery, legacy-route retirement, SEO updates, release automation, and full device profiling.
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

Plan 01 additionally requires Gate R to have `status: selected` and pass `node scripts/verify-atlas-renderer-decision.mjs`. Production may contain only the selected backend. A WebGPU main canvas plus WebGL Spark overlay is a release-blocking architecture violation.

Gate R convergence is explicit:

- When 3DGS remains a sparse accent or future option, select WebGPU + mesh/shader/texture streaming if it passes the hard gates.
- When stations, relics, and surface worlds are approved as Atlas's primary environmental language, select unified WebGL2 + Spark only if Candidate A and the Spark API capability probes pass every hard gate.
- Before evidence exists, neither renderer is the production default.
- A blocked result does not authorize a reduced scene. It pauses production renderer work until the intended candidate passes or product direction changes explicitly.

Plan 03 has an additional hard gate: do not expand from one planet to six until the representative planet, ship, station, lighting, materials, motion response, and approach sequence are approved at the required quality level.

## Shared streaming architecture

Both renderer outcomes implement the same policy layer:

- continuous LoD is scored by projected screen contribution, center-of-view weight, flight direction, target state, and ETA rather than physical distance alone;
- all six planets, station/local environment, ships, and future entities compete inside one global CPU/GPU/network budget;
- first appearance loads the smallest recognizable coarse representation and progressively refines the same entity and material identity;
- a fixed GPU page pool with LRU eviction prevents unbounded residency;
- network, decode, and LoD traversal run in Worker/Wasm boundaries appropriate to the selected backend;
- HTTP Range or randomly addressable chunks support out-of-order refinement;
- telemetry records resident, requested, decoded, and evicted pages, in-flight/stale bytes, bandwidth, decode time, and request cancellation;
- central view and velocity direction receive higher priority without removing entities, material layers, lighting, or interaction.

Spark may satisfy some mechanisms internally when selected; Candidate B implements equivalent owned mechanisms for mesh/texture pages. The common scheduler depends on a `ResourceResidencyController` contract, not Spark classes or WebGPU objects.

## Risk register

| Risk | Required evidence or containment |
|---|---|
| Spark requires `THREE.WebGLRenderer` | Gate R uses one unified WebGL2 scene; dual-canvas composition is forbidden |
| public Spark API may not expose Atlas-directed prefetch/cancel/page counters or controllable global residency | black-box API probe plus server request/resource ledger; unsupported capability blocks primary-environment selection |
| fast roll and turn can outrun splat sorting | record p95 sort latency and high-angular-velocity captures |
| transparent splats can contaminate true black | measure edge leak, halo ratio, transparent overdraw, and human captures |
| mesh/splat depth can disagree | bidirectional occlusion probes must report zero mismatches |
| 3DGS collision is unreliable | every gameplay surface uses a separate Rapier proxy/collider |
| streamed worlds can leak memory or requests | fixed page pool, five route cycles, mid-decode exit, context loss, and steady-state memory slope |
| platform tuning becomes a hidden low-quality mode | only budget and continuous residency change; entity/material/light/interaction identity stays fixed |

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
    renderer/RendererContracts.ts  renderer-neutral production boundary
    assets/SpaceAssetLoader.ts      GLB/KTX2/audio ownership
    camera/CameraSystem.ts          chase camera
    entities/EntityRegistry.ts      runtime entity instances
    effects/ShipEffectsSystem.ts    force-coupled ship feedback
    effects/StationEffectsSystem.ts authored station motion/lighting
    flight/FlightSystem.ts          assisted 6DOF forces
    input/InputSystem.ts            normalized control state
    navigation/NavigationSystem.ts  target/autopilot/jump orchestration
    physics/PhysicsSystem.ts        Rapier world and safety colliders
    rendering/SpaceRenderer.ts      the single Gate-R-selected backend
    rendering/PlanetRenderer.ts     planetary layers and LOD
    rendering/StarField.ts          black-field stellar points
    streaming/StreamingScheduler.ts global request ordering/cancellation
    streaming/GlobalResidencyController.ts one cross-representation GPU ceiling
    streaming/ResourcePagePool.ts   fixed residency pool and LRU eviction
    streaming/StreamingWorkerClient.ts network/decode worker boundary
    streaming/LODStreamingSystem.ts screen-contribution refinement
    world/WorldOriginSystem.ts      floating origin

src/lib/knowledge-space/
  launchIntent.ts                  URL-safe scene handoff
  entityDefinitions.ts             six planets + station data
  flightModel.ts                   pure force/assist math
  autopilot.ts                     pure state machine
  approachSafety.ts                pure closing-speed policy
  prefetchPolicy.ts                target/velocity/ETA prediction
  representationPolicy.ts          hybrid representation boundary
  resourceBudget.ts                desktop/mobile global budgets
  gravityField.ts                  bounded planet gravity
  spaceSession.ts                  safe session persistence
  vectorMath.ts                    renderer-independent vectors

public/models/knowledge-space/      approved ship/station GLB assets
public/textures/knowledge-space/    KTX2 planet/material assets
public/audio/knowledge-space/       engine/navigation/impact assets

docs/atlas-renderer-decision/       evidence, schema, and selected backend
spikes/atlas-renderer-decision/     isolated comparison harness; never imported by production

tests/knowledgeSpace*.test.ts       pure contracts and source gates
scripts/verify-atlas-space.mjs      managed Playwright release runner
scripts/verify-space-assets.mjs     asset manifest/quality contract
```

Files under `src/components/knowledge-worlds`, `src/lib/knowledge-worlds`, the old route-specific world tests, and `scripts/verify-atlas-worlds.mjs` are deleted only in Plan 04 after their replacement is proven.

## External API constraints

- Before Gate R, renderer-specific imports remain inside the spike candidates only.
- If WebGPU is selected, Three.js WebGPURenderer is imported through `three/webgpu`, initialized asynchronously, and planetary customization uses node materials/TSL.
- If WebGL2 + Spark is selected, production uses one `THREE.WebGLRenderer` and one Spark renderer in the same Three scene/depth buffer. Spark is visual-only and `.RAD` entities retain independent gameplay colliders.
- Spark 2.x's documented camera/foveation LoD, fixed `maxPagedSplats`, and paged `.RAD` loading do not prove Atlas-specific target/velocity prefetch, cancellation, cross-representation budget control, or complete page telemetry; only Gate R evidence can mark those capabilities available.
- Rapier loads asynchronously and the physics world must not be constructed until the module is initialized.
- glTF images, KTX2 pages, `.RAD` pages, workers, requests, and GPU resources require explicit disposal; route unmount releases them with geometries, materials, audio nodes, listeners, physics, and the selected renderer.

Official references:

- [Three.js WebGPURenderer guide](https://threejs.org/manual/en/webgpurenderer)
- [Three.js WebGPURenderer API](https://threejs.org/docs/pages/WebGPURenderer.html)
- [Three.js GLTFLoader API](https://threejs.org/docs/pages/GLTFLoader.html)
- [Three.js TSL API](https://threejs.org/docs/pages/TSL.html)
- [Rapier JavaScript getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)
- [Rapier forces and impulses](https://rapier.rs/docs/user_guides/javascript/rigid_body_forces_and_impulses/)
- [World Labs Spark 2.0 technical deep dive](https://www.worldlabs.ai/blog/spark-2.0)
- [Spark repository](https://github.com/sparkjsdev/spark/)
- [Spark LoD getting started](https://sparkjs.dev/docs/lod-getting-started/)
- [SparkRenderer API](https://sparkjs.dev/docs/spark-renderer/)
- [Spark performance tuning](https://sparkjs.dev/docs/performance/)
- [ICARE hybrid Spark/mesh case study](https://www.worldlabs.ai/case-studies/icare)

## Roadmap verification

- [ ] **Step 1: Confirm every phase document exists**

Run:

```powershell
Get-ChildItem docs/superpowers/plans/2026-07-15-atlas-*.md | Select-Object -ExpandProperty Name
```

Expected: this roadmap, Plans 00–04, and `2026-07-15-atlas-renderer-decision-spike.md` are listed.

- [ ] **Step 2: Confirm the revoked plan family is absent**

Run:

```powershell
rg --files docs/superpowers/plans | rg '2026-07-10-(knowledge-atlas-six-worlds|atlas-0[0-7]-)'
```

Expected: no output and exit code `1`.

- [ ] **Step 3: Execute plans in order**

Execute Plan 00, Gate R, then Plans 01–04. Do not cherry-pick later visual or release tasks ahead of their dependencies. Each phase document contains its own test-first steps and commit boundaries.

- [ ] **Step 4: Verify the renderer gate is selected before Plan 01**

Run: `node scripts/verify-atlas-renderer-decision.mjs`

Expected: exit `0`, one selected backend, and no second production backend or dual-canvas path.

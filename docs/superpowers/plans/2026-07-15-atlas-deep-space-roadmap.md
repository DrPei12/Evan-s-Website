# Atlas Deep-Space Flight Roadmap Implementation Plan

> **For implementation agents:** Execute this plan task by task in checkbox order. Do not use Superpowers skills for Atlas work.

**Goal:** Replace the legacy six-world Atlas with the approved Orbit Hub → deep-space flight → flagship 3DGS planet-surface experience through six independently testable delivery plans and the ordered Gate R0 → Asset Readiness → Gate R1 renderer decision sequence.

**Architecture:** Preserve `/knowledge` as an abstract Orbit Hub, hand off only semantic launch intent to an independent `/knowledge/space` runtime, and route the flagship planet surface to an independent `/knowledge/space/[planetId]/surface` runtime with its own meter-scale scene and coordinate system. Before either production runtime, Gate R0 proves Spark's public capabilities, Asset Readiness proves final Space and Surface common-source assets, and Gate R1 fairly compares the target unified WebGL2 + Spark architecture against a sequential WebGPU-Space/WebGL2-Surface comparator. The user-selected target may enter production only after evidence-bound confirmation; Candidate B never becomes an automatic fallback.

**Tech Stack:** Next.js 16.2.6, React 19.2.4, TypeScript, Three.js 0.184, target `THREE.WebGLRenderer + Spark 2.1.0` only after Gate R1 approval, Rapier 3D WASM, glTF 2.0, KTX2, `.RAD`, Worker/Wasm streaming, Web Audio, Node test runner, Playwright

---

## Source of truth

Read [`docs/superpowers/specs/2026-07-15-atlas-deep-space-flight-design.md`](../specs/2026-07-15-atlas-deep-space-flight-design.md) before executing any phase. The later 2026-07-19 decisions in this roadmap and Plans 04–05 supersede only the spec's exclusions of first-release planet-surface navigation and its WebGPU preference. All other approved product, scene-separation, interaction, quality, and representation boundaries remain in force. Do not edit the spec during plan execution to manufacture agreement.

Only the Orbit Hub interaction is retained. Existing routes under `/knowledge/ai-research`, `/knowledge/ai-agents`, `/knowledge/rag`, `/knowledge/developer-tools`, `/knowledge/product-judgment`, `/knowledge/personal-systems`, and `/knowledge/judgments` remain migration inputs until Plan 05 replaces them with redirects and deletes their runtimes.

Orbit Hub, Space Scene, and Planet Surface remain separate Three.js scenes, coordinate systems, scales, cameras, routes, and lifecycles. Orbit exchanges semantic launch intent with Space; Space exchanges a verified surface intent and safe return anchor with Surface. At most one GPU runtime and canvas may be active. Free exploration and target-directed launch remain separate entry modes throughout.

## Hybrid representation policy

| Atlas content | Production representation | Explicit boundary |
|---|---|---|
| Deep space, stars, galaxy distance field | procedural shaders and particles | never 3DGS |
| Remote point through complete planet and atmosphere | sphere mesh, planetary shader, KTX2/material LoD | never replaced by a planet-sized splat cloud |
| Player/NPC ships, satellites, interactive objects | glTF/PBR mesh | collision remains Rapier proxy geometry |
| Docking, approach safety, gameplay collision | Rapier plus invisible proxy collider | 3DGS does not provide authoritative collision |
| Navigation station, wreckage, orbital relic, local anomaly | `.RAD` 3DGS after unified target approval | local environment only; gameplay anchors and collision remain mesh/proxy |
| Black-hole lensing, dynamic atmosphere, physical lighting | shader and mesh | never 3DGS |
| First C-class AI Research surface | separate `.RAD` 3DGS surface world plus mesh gameplay, navmesh, and Rapier collider layers | Plan 04 flagship scope; not the orbital planet sphere |
| Other five future C-class surfaces | separately gated `.RAD` worlds plus mesh gameplay layers | absent from first release until each final asset set is approved |

The representation registry is data-driven, but it cannot override these boundaries. A local 3DGS environment and its gameplay mesh/collider share one semantic entity ID without sharing render geometry.

## Delivery order

1. [`2026-07-15-atlas-00-orbit-space-cutover.md`](./2026-07-15-atlas-00-orbit-space-cutover.md)
   - Remove six-world discovery from the Orbit Hub.
   - Add target lock, free-explore launch, directed launch, transition overlay, and `/knowledge/space` shell.
   - End state: two visibly separate scenes with a tested semantic handoff.

**Gate R0 capability — mandatory after Plan 00:** [`2026-07-15-atlas-renderer-decision-spike.md`](./2026-07-15-atlas-renderer-decision-spike.md)
   - With probe-only assets and public APIs, verify camera/foveation priority, target/velocity prefetch, reprioritization, cancellation, requested/decoded/resident/evicted telemetry, global budget control, disposal, and reinitialization.
   - End state: `gate-r0-capabilities.json` is `passed`; otherwise later renderer work remains blocked.

**Asset Readiness Gate — mandatory after Gate R0:**
   - Record final PBR ship; common-source relic mesh/3DGS/collider; common-source flagship surface RAD/gameplay mesh/collider/navmesh; SPZ/RAD generation; GLB/KTX2 toolchains; licenses; hashes; contracts; limits; and Bruno-level approval.
   - End state: `asset-readiness.json` is `passed`; public probe assets cannot pass it.

**Gate R1 full comparison — mandatory after Asset Readiness:**
   - Compare Candidate A (`WebGL2 + Spark` Space and Surface) against Candidate B (WebGPU Space followed sequentially by the same WebGL2 + Spark Surface) with identical approved assets, 75-second flight, atmospheric handoff, 90-second first-person surface route, orbit return, network, recovery, lifecycle, desktop, and same-device real-mobile evidence.
   - Every Spark runtime performs exactly one explicit awaited update per accepted frame. Candidate B Space metrics come from pages applied to `MeshRelic` or planet material and captured in rendered frames, not from an isolated capability probe.
   - End state: R1 evidence passes, the user confirms `environmentLanguage: primary` against the evidence hashes, and `renderer-decision.json` approves `unified-webgl2-spark`. If Candidate A fails, the artifact remains blocked; Plan 01 cannot start.

2. [`2026-07-15-atlas-01-space-runtime-flight-slice.md`](./2026-07-15-atlas-01-space-runtime-flight-slice.md)
   - Consume the R0, Asset Readiness, R1, user-confirmation, and renderer-decision artifacts; add one route-scoped renderer, shared resource budget/streaming scheduler, Rapier physics, input, assisted 6DOF flight, chase camera, high-quality ship, navigation station, and black star field.
   - End state: a visitor can launch, fly around the station, and leave without leaked runtime resources.

3. [`2026-07-15-atlas-02-navigation-autopilot-approach.md`](./2026-07-15-atlas-02-navigation-autopilot-approach.md)
   - Add the star map, interruptible autopilot, target/velocity/ETA-aware prefetch, compressed travel, jump, approach protection, non-destructive collision recovery, and safe session restoration.
   - End state: one representative target can be reached manually or automatically without getting lost.

4. [`2026-07-15-atlas-03-full-quality-planet-slice.md`](./2026-07-15-atlas-03-full-quality-planet-slice.md)
   - Add the first complete point → sphere → atmosphere → near-orbit mesh planet pipeline, WebGL2-authored materials, global-budget streaming, lighting, audio, explicit surface intent, performance/page/network telemetry, and visual review captures.
   - End state: one full-quality planet approach passes the Bruno-level human quality gate.

5. [`2026-07-19-atlas-04-flagship-planet-surface.md`](./2026-07-19-atlas-04-flagship-planet-surface.md)
   - Add the independent AI Research Surface route, no-overlap atmospheric handoff, one WebGL2 + Spark SurfaceRuntime, expandable `.RAD` region, first-person walking, mesh gameplay/navigation/collision layers, interaction, return-to-orbit, and surface evidence gate.
   - End state: the flagship surface passes Bruno-level visual, streaming, first-person, lifecycle, desktop, and real-device gates.

6. [`2026-07-19-atlas-05-six-planet-release.md`](./2026-07-19-atlas-05-six-planet-release.md)
   - Add five more authored mesh-planet profiles, mobile controls, platform resource budgets, reduced-motion tuning, recovery, legacy-route retirement, SEO updates, release automation, and full device profiling.
   - End state: six B-level orbital planets, the navigation station, and the one approved C-level surface pass functional, visual, lifecycle, and measured performance gates.

## Phase gates

A phase may start only when the preceding phase has:

- all focused Node tests passing;
- `npm run lint` passing with zero warnings;
- `npm run build` passing;
- its Playwright smoke or release runner passing;
- a clean resource-lifecycle check for every canvas/runtime it introduces;
- a human screenshot review for any phase that changes visual output;
- a commit on the active implementation branch.

Plan 01 additionally requires Gate R0, Asset Readiness, and Gate R1 to pass; the primary environment-language confirmation to be user-authored against the completed evidence; and `node scripts/verify-atlas-renderer-decision.mjs` to approve `unified-webgl2-spark`. Production may contain only WebGL2 + Spark renderer implementations. A WebGPU production import, WebGPU main canvas plus WebGL Spark overlay, or overlapping Space/Surface canvas is a release-blocking architecture violation.

Renderer convergence after Gate R1 is explicit:

- `primary` is the user-selected product direction, but an execution agent cannot convert it into the final decision without showing completed evidence and recording explicit confirmation.
- Candidate A selects unified WebGL2 + Spark only when its Space, Surface, transition, visual, streaming, lifecycle, network, desktop, and real-device hard gates pass.
- Candidate B remains a comparator that quantifies the WebGPU-Space tradeoff. It is never selected automatically and is deleted with the rest of the spike after the decision.
- Before R0, Asset Readiness, R1, real-device evidence, and evidence-bound user confirmation exist, the target is not an approved production backend.
- A blocked result does not authorize Candidate B, a reduced scene, or lower-quality assets. It pauses production renderer work until the intended candidate passes or the user explicitly changes product direction.

Plan 03 has an additional hard gate: do not start the flagship surface until the representative orbital planet, ship, station, lighting, materials, motion response, and approach sequence are approved at the required quality level. Plan 05 cannot start until the flagship surface and five Space-to-Surface-to-Space lifecycle cycles pass.

## Shared streaming architecture

The spike candidates and the approved production backend implement the same policy layer:

- continuous LoD is scored by projected screen contribution, center-of-view weight, flight direction, target state, and ETA rather than physical distance alone;
- all six orbital planets, station/local environment, ships, and visible entities compete inside the active Space budget; the flagship region, gameplay layer, interactions, and visible adjacency candidates compete inside the active Surface budget; the two GPU budgets never overlap;
- first appearance loads the smallest recognizable coarse representation and progressively refines the same entity and material identity;
- a fixed GPU page pool with LRU eviction prevents unbounded residency;
- network, decode, and LoD traversal run in Worker/Wasm boundaries appropriate to the active WebGL2 + Spark representation;
- HTTP Range or randomly addressable chunks support out-of-order refinement;
- telemetry records resident, requested, decoded, and evicted pages, in-flight/stale bytes, bandwidth, decode time, and request cancellation;
- central view and velocity direction receive higher priority without removing entities, material layers, lighting, or interaction.
- atmospheric entry prefetches the Surface header/root, collider, navmesh, gameplay layer, and first visible region over network/CPU only; Surface GPU residency starts only after Space disposal;
- first-person Surface movement predicts requests from camera frustum, walking velocity, turn rate, and navmesh-reachable adjacent regions; future vehicle speeds require a separately measured policy before those controls enter scope.

Spark may satisfy some mechanisms internally; Gate R0 must prove those public capabilities before final asset work. Candidate B implements equivalent owned mechanisms for Space coarse mesh, geometry, and KTX2/material pages, and Gate R1 counts only pages applied to actual rendered objects. Common policy contracts do not expose Spark classes or WebGPU objects. After Candidate A approval, production adapters retain only WebGL2 + Spark implementations.

## Risk register

| Risk | Required evidence or containment |
|---|---|
| Spark requires `THREE.WebGLRenderer` | Candidate A uses WebGL2 in both separately owned route runtimes; each route has one scene/canvas and Space/Surface GPU lifetimes never overlap |
| public Spark API may not expose Atlas-directed prefetch/cancel/page counters or controllable global residency | Gate R0 public-API probe plus browser/server ledger; private fields, Spark patches, and inferred support are forbidden |
| Candidate B can appear faster by loading a complete GLB outside its probe | Gate R1 requires rendered coarse mesh, geometry, and KTX2 pages with Range/Abort/Worker/page telemetry and continuity evidence |
| final assets may not exist when comparison starts | Asset Readiness blocks R1 until common-source mesh/3DGS, collider, toolchains, licenses, hashes, limits, and human approval pass |
| automatic plus manual Spark update can double work | Candidate A sets `autoUpdate: false`; per-frame counters require one awaited update before one render |
| Space and Surface runtimes overlap during atmospheric entry | prefetch is CPU/network-only; transition evidence requires Space disposal before Surface initialization, maximum one canvas, and zero GPU-runtime overlap |
| a flagship surface is treated as a whole explorable planet | first release is one approved expandable region in a planet-local meter frame; region adjacency is explicit and unloaded space is never presented as traversable |
| first-person movement exposes splat/gameplay mismatch | same-source RAD, gameplay mesh, navmesh, and collider; fixed walking path, contact captures, and zero authoritative splat collision |
| lander or rover locks scale before the ground world is measured | both controls remain outside Plans 00–05; a future plan must use measured region size, streaming horizon, speed, and collision evidence |
| fast roll and turn can outrun splat sorting | record p95 latency around only the explicit Spark update and high-angular-velocity captures |
| transparent splats can contaminate true black | measure edge leak, halo ratio, transparent overdraw, and human captures |
| mesh/splat depth can disagree | bidirectional occlusion probes must report zero mismatches |
| 3DGS collision is unreliable | every gameplay surface uses a separate Rapier proxy/collider |
| streamed worlds can leak memory or requests | fixed page pool, five route cycles, mid-decode exit, context loss, and steady-state memory slope |
| mobile evidence relies on unstable fingerprinting or one candidate | operator-entered stable test-device ID, metadata, local integrity signature, resumable upload, and complete evidence for both candidates |
| execution agent chooses product language implicitly | recommendation stays non-authoritative; decision generation requires a user-authored confirmation artifact |
| Candidate B becomes an unreviewed fallback | decision rule can approve only `unified-webgl2-spark`; Candidate A failure writes `blocked` and returns to the user |
| platform tuning becomes a hidden low-quality mode | only budget and continuous residency change; entity/material/light/interaction identity stays fixed |

## File ownership map

The implementation converges on this structure:

```text
src/app/knowledge/
  page.tsx                         Orbit Hub server route
  space/page.tsx                   Space Scene server route
  space/loading.tsx                bounded bootstrap UI
  space/error.tsx                  retry/return recovery UI
  space/[planetId]/surface/page.tsx independent Surface server route
  space/[planetId]/surface/loading.tsx surface bootstrap UI
  space/[planetId]/surface/error.tsx  surface retry/return recovery UI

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
    rendering/SpaceRenderer.ts      the approved WebGL2 + Spark backend
    rendering/PlanetRenderer.ts     planetary layers and LOD
    rendering/StarField.ts          black-field stellar points
    streaming/StreamingScheduler.ts global request ordering/cancellation
    streaming/GlobalResidencyController.ts one cross-representation GPU ceiling
    streaming/ResourcePagePool.ts   fixed residency pool and LRU eviction
    streaming/StreamingWorkerClient.ts network/decode worker boundary
    streaming/LODStreamingSystem.ts screen-contribution refinement
    world/WorldOriginSystem.ts      floating origin

src/components/knowledge-surface/
  KnowledgePlanetSurfacePage.tsx   React/SurfaceRuntime host boundary
  KnowledgePlanetSurfaceHud.tsx    first-person and return status
  knowledgePlanetSurface.module.css route-scoped presentation
  runtime/
    PlanetSurfaceRuntime.ts        route-scoped lifecycle orchestrator
    SurfaceRuntimeBridge.ts        bounded UI snapshots/events
    rendering/SurfaceRenderer.ts   one WebGL2 + Spark backend
    assets/SurfaceAssetLoader.ts   RAD/gameplay/collider/navmesh ownership
    input/SurfaceInputSystem.ts    normalized keyboard/pointer controls
    locomotion/FirstPersonLocomotionSystem.ts walking state
    physics/SurfacePhysicsSystem.ts Rapier capsule and proxy collision
    world/SurfaceOriginSystem.ts    meter-scale floating origin
    monitoring/SurfacePerformanceMonitor.ts page/frame/lifecycle evidence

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
  surfaceIntent.ts                 verified entry/return contract
  surfaceRegionManifest.ts         expandable region and asset contract
  surfaceLocomotion.ts             renderer-independent walking math
  vectorMath.ts                    renderer-independent vectors

public/models/knowledge-space/      approved ship/station GLB assets
public/textures/knowledge-space/    KTX2 planet/material assets
public/audio/knowledge-space/       engine/navigation/impact assets
public/splats/knowledge-space/surfaces/ approved flagship RAD
public/models/knowledge-space/surfaces/ gameplay/collider/navmesh GLBs
public/textures/knowledge-space/surfaces/ surface gameplay KTX2

docs/atlas-renderer-decision/
  gate-r0-capabilities.json         public-API capability evidence
  asset-readiness.json              final common-source asset/toolchain evidence
  gate-r1-summary.json              full visual and real-device comparison evidence
  environment-language-confirmation.json user-authored product-language choice
  renderer-decision.json            exactly one production backend
spikes/atlas-renderer-decision/     isolated R0/R1 harness; never imported by production

tests/knowledgeSpace*.test.ts       pure contracts and source gates
scripts/verify-atlas-space.mjs      managed Playwright release runner
scripts/verify-space-assets.mjs     asset manifest/quality contract
```

Files under `src/components/knowledge-worlds`, `src/lib/knowledge-worlds`, the old route-specific world tests, and `scripts/verify-atlas-worlds.mjs` are deleted only in Plan 05 after their replacement is proven.

## External API constraints

- Before the final renderer decision, renderer-specific imports remain inside the spike candidates only.
- Candidate B imports Three.js WebGPURenderer through `three/webgpu`, initializes it asynchronously, and uses node materials/TSL only inside the isolated spike.
- After Candidate A approval, each active production route uses one `THREE.WebGLRenderer` and one Spark renderer in the same Three scene/depth buffer. Spark is visual-only and every `.RAD` environment retains independent gameplay, navigation, and collider layers.
- Spark 2.x's documented camera/foveation LoD, fixed `maxPagedSplats`, and paged `.RAD` loading do not prove Atlas-specific target/velocity prefetch, cancellation, cross-representation budget control, or complete page telemetry; only Gate R0 public-API and observable request evidence can mark those capabilities available.
- Every production Spark runtime disables `autoUpdate` and invokes one awaited `spark.update({ scene, camera })` before each Three.js render. Sort latency covers only that call.
- Candidate B uses its renderer-neutral page manifest, HTTP Range, `AbortController`, Worker decode, fixed pool/LRU, and page telemetry in the same path that changes `MeshRelic` and planet material frames.
- Rapier loads asynchronously and the physics world must not be constructed until the module is initialized.
- glTF images, KTX2 pages, `.RAD` pages, workers, requests, and GPU resources require explicit disposal; route unmount releases them with geometries, materials, audio nodes, listeners, physics, and the active renderer. Space must be fully released before Surface GPU initialization, and Surface must be fully released before Space return.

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
Get-ChildItem docs/superpowers/plans/*atlas*.md | Select-Object -ExpandProperty Name
```

Expected: this roadmap, Plans 00–03, `2026-07-19-atlas-04-flagship-planet-surface.md`, `2026-07-19-atlas-05-six-planet-release.md`, and `2026-07-15-atlas-renderer-decision-spike.md` are listed.

- [ ] **Step 2: Confirm the revoked plan family is absent**

Run:

```powershell
rg --files docs/superpowers/plans | rg '2026-07-10-(knowledge-atlas-six-worlds|atlas-0[0-7]-)'
```

Expected: no output and exit code `1`.

- [ ] **Step 3: Execute plans in order**

Execute exactly:

```text
Plan 00 → Gate R0 capability → Asset Readiness Gate → Gate R1 full comparison
→ user primary environment-language confirmation → renderer-decision.json
→ Plan 01 → Plan 02 → Plan 03 → Plan 04 → Plan 05
```

Do not cherry-pick final assets, R1 candidates, production runtime, or release tasks ahead of their dependencies. Each phase document contains its own test-first steps and commit boundaries.

- [ ] **Step 4: Verify every renderer gate before Plan 01**

Run:

```powershell
node scripts/verify-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-assets.mjs
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-decision.mjs
```

Expected: every command exits `0`; final Space and Surface assets and both real-device candidate runs exist; the user confirmation matches the displayed evidence hash; `unified-webgl2-spark` is selected; and no Candidate B production backend, second active canvas, or overlapping GPU runtime exists.

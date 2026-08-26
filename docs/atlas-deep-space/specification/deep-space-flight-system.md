# Atlas Deep-Space Flight System Design

- **Date:** 2026-07-15
- **Status:** Previously approved design; paused as an implementation source by
  the 2026-08-25 Deep Space direction reset
- **Scope:** Orbit Hub → launch transition → free-flight galaxy → celestial-body approach → explicit entry handoff → bounded flagship 3DGS Surface

## 1. Authority and supersession

> **Direction-reset notice:** This specification remains a complete record of
> the prior approved concept. It is now an input to a fresh brainstorm, not a
> constraint that the new direction must preserve. See
> [`../BRAINSTORM-CONTEXT.md`](../BRAINSTORM-CONTEXT.md) before using it.

This document replaces the former six-independent-worlds design and all implementation plans derived from it.

The only product concept retained from the existing Atlas is the interactive orbit system on `/knowledge`. The following existing surfaces are legacy implementation, not requirements for the new Atlas:

- the six independent world interiors and their page metaphors;
- the Judgment Map as a product mode;
- the existing Atlas search, index, recent-update, claim-map, and planet-page information architecture;
- the existing six-world route and release plan.

The six existing planet identities may be reused as celestial entities in the new space scene. Their old interiors, navigation structures, and content projections are not retained. Existing code may be mined for useful data or visual assets, but it must not silently reintroduce the revoked product model.

The former page-style planet interiors remain revoked. A later approved amendment now defines the first post-entry experience as an independent, bounded first-person 3DGS Surface for one flagship AI Research planet. It does not restore the old six-world information architecture.

Renderer authority note: this specification's interaction, lifecycle, state,
quality, and representation boundaries remain active. Backend-specific WebGPU,
WebGL2, Spark, and split-architecture passages define Candidate S for evidence
generation only until the user records the plain renderer decision. They do
not authorize a production renderer literal or selected-backend integration.
Renderer-neutral foundations may proceed before that decision as defined by
the active roadmap and Plan 01 Phase N.

## 2. Product objective

Atlas becomes an explorable deep-space interface rather than a collection of themed knowledge pages. A visitor begins in the preserved orbit hub, launches a ship, flies freely through a dark three-dimensional galaxy, approaches celestial bodies from astronomical-looking distances, and explicitly chooses when to enter one.

The experience must support two equally valid intentions:

1. **Directed launch:** select a planet in the Orbit Hub and launch toward it.
2. **Free exploration:** enter the galaxy without a target, then navigate manually or with the star map.

The design must be able to add stations, satellites, ships, black holes, debris, and other non-planet entities without replacing the core runtime.

## 3. Non-goals

The first release does not design or implement:

- atmospheric flight, controllable ship landing, surface vehicles, adjacent Surface regions, or whole-planet ground traversal;
- shooting, projectiles, explosions, destructible terrain, splat-native rigid-body physics, or a physics-object sandbox;
- NPCs, scripted missions, or a general-purpose gameplay framework;
- a knowledge-presentation or knowledge-comprehension model inside the Surface technical validation;
- mobile/touch controls, phone or tablet layout, real-device mobile evidence,
  and mobile performance qualification in the current PC release;
- a replacement Judgment Map, knowledge taxonomy, CMS, or search experience;
- real astronomical distances or a scientifically exact n-body simulation;
- combat, ship damage, inventory, progression, resource collection, or multiplayer;
- a low-fidelity fallback version of the space scene.

The first Surface slice is one bounded landing-basin region with first-person walking and running, proxy-authoritative interaction, and one visible non-combat world-state change. Ship landing, vehicles, larger connected regions, whole-planet traversal, and destructive interaction require a later scope decision and fresh practical performance/experience testing.

## 4. Three independent scenes

### 4.1 Orbit Hub

`/knowledge` remains a macro-scale, intentionally abstract navigation scene. It expresses planet selection and orbital relationships rather than literal flight coordinates.

The existing orbit interaction is the retained product asset. A ship is added at the bottom of the composition, along with two entry paths:

- **Enter Galaxy** starts free exploration.
- Selecting a planet enables **Launch**, with target lock, ship alignment, and engine preheat feedback.

The Orbit Hub must remain lightweight. It does not load the full physics runtime, close-range planetary assets, station assets, or the complete deep-space entity registry during its initial render.

### 4.2 Space Scene

`/knowledge/space` owns an independent renderer, scale, coordinate system, asset set, physics world, and camera model.

Its visual field is predominantly true black. Stars and remote celestial bodies appear as sparse luminous points with brightness, color-temperature, and depth variation. The scene must not use broad blue-purple fog as a substitute for spatial detail.

Planets in this scene use flight-scale positions, progressive LOD, close-range materials, atmosphere, and terrain data. Ships, stations, satellites, black holes, and other space entities exist only in this runtime.

The Orbit Hub and Space Scene share semantic entity IDs, names, and selected-target state. They do not share Three.js objects, world transforms, camera coordinates, or physical scale.

### 4.3 Flagship Planet Surface

The first flagship planet opens an independent Surface route and runtime after the user explicitly chooses **Enter Planet**. Its first scope is `ai-research-landing-basin-first-person-v2`: one bounded AI Research landing-basin region with first-person walking and running.

Candidate S Surface uses WebGL2 plus pinned Spark 2.1.0 for the 3DGS
environment. Spark supplies visual environment detail only. Gameplay movement,
collision, navigation, spawn/return anchors, beacons, and interactive overlays
use aligned mesh, navmesh, and Rapier proxies. The Surface does not render a
complete planet and does not run concurrently with the Space renderer. This
candidate implementation is decision evidence, not a production renderer lock.

The `v2` technical-validation hypothesis is:

> A browser 3DGS environment can serve as the primary visual world for a
> responsive first-person game loop when independent gameplay proxies own
> movement, collision, interaction authority, and world state.

The minimum loop is:

```text
spawn in recognizable 3DGS terrain
→ walk and run across authored slopes, steps, and constrained boundaries
→ receive one proximity cue
→ focus and explicitly activate one aligned interaction proxy
→ observe one persistent in-world state change
→ traverse the newly available path
→ activate the return beacon
→ restore the saved near-orbit anchor
```

The state change uses an aligned mesh mechanism plus animation, emissive, audio,
or particle feedback. It must be legible inside the 3DGS environment but does
not require splat mutation, splat-native physics, or physically correct dynamic
relighting of the captured splats. Frame-critical picking never depends on
iterating splats; gameplay interaction proxies remain authoritative.

"Free movement" means unconstrained first-person control inside the authored
capture-complete region. It does not mean walking beyond the verified capture
coverage. The playable boundary must be communicated by terrain, architecture,
or another visible in-world constraint rather than an unexplained invisible
wall.

### 4.4 Launch transition

The transition creates visual continuity while hiding a real scene and route handoff:

1. The Orbit Hub ship aligns and ignites.
2. The orbit composition recedes or is occluded by engine light.
3. Star points stretch into speed lines.
4. At peak brightness or velocity, the Orbit Hub renderer is released and the Space Scene becomes active.
5. The streaks contract into the black deep-space field and the camera settles behind the flight ship.

Critical Space Scene assets must be ready before the transition crosses its irreversible midpoint. The transition may hold in a bounded engine-charge phase while loading, but it must not hide an unbounded wait behind a looping animation.

## 5. Scene handoff contract

The Orbit Hub produces a serializable `LaunchIntent` containing:

```text
version: 1
mode: explore | targeted
targetId: optional stable entity ID
autopilot: boolean
source: orbit-hub
```

Stable semantic fields are represented in the `/knowledge/space` URL so a refresh is recoverable. Short-lived animation state remains client-side. Opening the space route without valid launch state defaults to free exploration at the navigation-station anchor. An invalid target is rejected with a visible notice and must not resolve to an arbitrary planet.

For a directed launch, the Space Scene resolves `targetId` against its own entity registry and computes its own route. No Orbit Hub transform is converted into a flight coordinate.

The top-level experience state is:

```text
Orbit idle
→ optional target lock
→ launch preparation
→ transition and Space Scene bootstrap
→ free flight or autopilot
→ approach protection
→ near-orbit observation
→ explicit planet entry
→ destroy Space runtime and mount Surface runtime
→ first-person Surface exploration
→ destroy Surface runtime and restore near-orbit anchor
```

## 6. SpaceRuntime architecture

`SpaceRuntime` is a route-scoped orchestrator created when the Space Scene mounts and fully disposed when it unmounts. It is not a site-wide singleton and must not expose a `getInstance()` service locator.

Every subsystem receives explicit dependencies through a runtime context and follows a common lifecycle:

```text
start()
update(frameContext)
dispose()
```

The initial subsystem boundaries are:

- **EntityRegistry:** stable definitions for planets, stations, the player ship, and later space entities.
- **InputSystem:** keyboard, mouse, and pointer input normalization. Touch and
  gamepad adapters require later explicit scope decisions.
- **FlightSystem:** thrust, six-degree-of-freedom control, mass response, attitude stabilization, and inertial damping.
- **PhysicsSystem:** rigid-body integration, collision volumes, safety fields, and bounded gravity effects.
- **NavigationSystem:** target selection, route calculation, autopilot, cruise, jump, and return-to-station behavior.
- **CameraSystem:** third-person chase framing, spring response, speed feedback, and approach composition.
- **LODStreamingSystem:** distance-aware model, texture, atmosphere, cloud, and terrain streaming.
- **WorldOriginSystem:** floating-origin shifts and coordinate precision management.
- **SpaceRenderer:** the deep-space field, planetary rendering, lighting, shadows, post-processing, and renderer lifecycle.
- **AudioSystem:** engines, attitude thrusters, collisions, navigation cues, and environmental mix.
- **RuntimeBridge:** low-frequency snapshots and events consumed by React HUD and star-map interfaces.

The ordered frame phases are:

```text
input
→ flight control
→ pre-physics safety and autopilot forces
→ physics
→ transform synchronization
→ navigation, proximity, LOD, and streaming
→ camera
→ audio and visual effects
→ render
```

React owns routes, buttons, the star-map sidebar, status prompts, and HUD. It does not own per-frame transforms or physics state. Runtime snapshots update UI at a bounded rate; discrete events communicate target changes, autopilot transitions, arrival, errors, and entry readiness.

Candidate S evaluates a WebGPU Space half of
`split-webgpu-space-webgl2-spark-surface`. The production renderer remains
unselected. If the user selects this branch, Space owns Atlas mesh/geometry/
KTX2 page streaming, HTTP Range requests, cancellation, decoding, residency,
eviction, and exact app-owned telemetry. Spark never enters Orbit, Space, or
Space-shared modules regardless of the decision.

This architecture adopts the useful part of Bruno Simon's current portfolio structure—a single continuous runtime with explicit subsystems and ordered update phases—without copying its globally coupled `Game` singleton. ECS is not required for the first release. If later scenes contain large populations of homogeneous dynamic entities, those populations may move into an ECS while navigation, camera, streaming, rendering coordination, and React UI remain services.

## 7. Entity and world model

Each space entity has a data-driven definition containing:

- stable ID and entity kind;
- authored flight-space anchor or motion model;
- visual profile and asset manifest;
- physical mass, inertia, collision, and safety profiles;
- navigation visibility and interaction capabilities;
- LOD and streaming thresholds;
- lighting, audio, and special-behavior profiles.

The first release contains:

- one player ship;
- the six existing Atlas planet identities, rebuilt as space entities;
- one high-quality navigation station that acts as orientation landmark, initial spawn anchor, and return point.

Celestial motion is authored and kinematic at human-perceptible rates. Planets do not participate in a full n-body simulation. Ship and movable-object mass and inertia are physically meaningful, while planetary gravity is a bounded field designed to support approach rather than trap visitors in orbital mechanics. Future black holes may define stronger custom fields through the same entity capability interface.

The WorldOriginSystem keeps the player near numerical origin and shifts distant entity roots as necessary. Shifts occur only at safe frame boundaries and must preserve relative transforms, velocities, navigation routes, particles, and audio emitters.

## 8. Flight and camera behavior

The flight model is semi-Newtonian and six degrees of freedom:

- thrust produces velocity and visible inertia;
- the ship has perceptible mass rather than instant arcade translation;
- default attitude stabilization, inertial damping, and assisted braking prevent uncontrolled drift;
- releasing input does not stop the ship immediately and does not allow indefinite accidental acceleration;
- advanced assistance controls may be exposed later, but the first-run behavior is safe and learnable.

The current PC interaction provides full steering, translation, roll, thrust,
and braking through keyboard, mouse, and pointer lock. The third-person chase
camera uses restrained spring delay, pulls back and widens its field of view
under acceleration, and returns gradually under braking. Camera shake and roll
must communicate mass without causing persistent motion sickness.

Mobile and touch input are deferred. No mobile control layout, device promise,
performance threshold, or mobile-specific quality route belongs to the current
release. A later mobile amendment must define those requirements from fresh
real-device evidence rather than inheriting this PC contract.

Reduced-motion preferences reduce warp streak intensity, camera shake, FOV pumping, and abrupt rotational effects. They do not replace the Space Scene with a non-3D page or remove scene content.

## 9. Navigation, autopilot, and star map

Directed launch starts autopilot by default. A meaningful manual input immediately transfers control to the visitor without discarding the selected target. The visitor may resume autopilot at any time, causing the route to be recalculated from the current safe state.

Autopilot follows explicit phases:

```text
acquire target
→ align
→ accelerate
→ cruise
→ approach braking
→ near-orbit hold
```

The pull-out star map displays the ship, six planets, navigation station, and future discovered entities. A target supports:

- set heading;
- start or resume autopilot;
- jump when distance warrants it;
- clear target;
- return to the navigation station.

Opening the star map does not pause the world. The ship enters course hold and safe speed management while the visitor navigates the interface.

The navigation station remains permanently visible in the map. The visitor must always have a reliable recovery route and must not depend on remembering coordinates.

## 10. Scale, travel, and jump behavior

The Space Scene uses compressed but coherent distances. Manual travel from the initial navigation area to the nearest planet takes approximately 45–90 seconds under normal assisted flight.

Distance compression must preserve the visual sequence from remote pixel to dominant planetary body. Farther destinations use longer cruise or a short jump sequence. A jump is a SpaceRuntime operation, not a return to the Orbit Hub: it validates the target and safe departure volume, charges, obscures the floating-origin relocation with a warp effect, and restores control on a safe approach vector.

Travel-time tuning is content data rather than hard-coded per UI path. Adding a new station or celestial body must not require rewriting flight logic.

## 11. Approach, collision, and arrival

The first release is exploration-first and has no destructive crash loop.

Large entities define layered safety volumes. As the ship enters them, the runtime progressively limits unsafe closing velocity, applies assisted braking, and biases collision response toward glancing motion or recoverable deviation. It must not use a visibly rigid invisible wall.

Autopilot brakes into a near-orbit observation hold. Manual pilots retain the ability to circle, inspect, and reposition around the planet. High-speed mistakes may cause a brief loss of alignment, audible impact response, or visible scrape behavior, but never a permanent failure, content loss, or mandatory respawn.

At the approved observation distance, the HUD presents the planet identity, short status information, and an explicit **Enter Planet** action. Arrival does not automatically navigate away and does not automatically begin atmospheric entry.

Before entry, the runtime stores a near-orbit return anchor. A future planet experience must return to that anchor by default rather than resetting the visitor to the Orbit Hub.

## 12. Visual and interaction quality bar

Bruno Simon's current portfolio is the minimum reference level for entity finish, scene coherence, material credibility, dynamic feedback, and interaction density. It is a quality benchmark, not an asset or style source. Acceptance depends on side-by-side motion review and approved captures, not on merely using Three.js or Rapier.

The release must not contain:

- low-poly placeholder entities presented as final work;
- close-range billboards standing in for planets or stations;
- generic materials shared across visually distinct planets;
- broad colored fog used to conceal missing deep-space detail;
- static engine or thruster effects disconnected from actual forces;
- a pre-planned low-quality PC scene.

The player ship requires high-quality PBR materials, readable structural detail, surface variation, emissive systems, and force-coupled feedback. Main engines respond to thrust; attitude jets correspond to rotation and translation; braking, autopilot, collision, and loss-of-control states each produce coherent visual and audio feedback.

The navigation station requires authored silhouette, material separation, operating lights, moving parts, docking structure, and spatial depth. Future entities must meet the same bar rather than appearing as unresponsive decorative models.

## 13. Planet rendering and lighting

Planet presentation resolves continuously through these perceptual stages:

```text
sub-pixel luminous signature
→ shaded disc or sphere
→ visible atmospheric rim and cloud structure
→ geological color, normal, and roughness detail
→ high-resolution near-orbit surface detail
```

LOD is part of the intended scale illusion, not a low-quality mode. A body may be a point only while its projected size makes geometry physically imperceptible. Once detail becomes visible, the runtime must stream assets appropriate to the observed scale.

Each planet receives an authored geological identity. Atmospheres, cloud layers, rings, night-side emission, terrain displacement, and other features are applied according to the planet concept rather than by a universal template.

Lighting uses a physically coherent primary stellar source, HDR exposure, appropriate phase and shadow behavior, atmosphere scattering, and local ship or station lights. Post-processing must preserve the black field and highlight contrast instead of washing the scene in ambient color.

## 14. Quality-first performance strategy

The implementation begins with one full-quality vertical slice containing the ship, deep-space field, navigation station, one complete planet approach, physics, navigation, materials, lighting, and audio feedback. This is an implementation sequence, not a reduced release scope. The remaining five planets are added only after the full-quality bar and runtime boundaries are proven.

No visible degradation is authorized before profiling. The vertical slice records CPU frame time, GPU frame time, frame-time spikes, memory, GPU resource counts, network payload, decode time, shader compilation, and transition loading.

Optimization begins with methods intended to preserve perceived quality:

- view-frustum and occlusion culling;
- geometry and texture streaming;
- GPU texture compression such as KTX2;
- instancing and batching where identity is preserved;
- background decode and shader warm-up;
- reduced update frequency for distant, imperceptible logic;
- spatial partitioning, resource pooling, and deterministic disposal;
- floating-origin precision management.

The current target is stable 60 FPS during normal flight, approach, and bounded
Surface traversal on one named reference PC. R1 records the exact OS, CPU, GPU,
driver, RAM, display resolution, device-pixel ratio, power mode, and primary
Chromium browser/version used to support that claim. This does not imply that
every PC or desktop browser is supported. If evidence shows that a visible
compromise is unavoidable on the reference PC, it requires a new explicit
product decision; implementation may not silently add a reduced-quality route.

The former supported-mobile 30 FPS requirement is inactive. Mobile-specific
performance, memory, thermal, and visual parity become acceptance criteria only
after a later explicit mobile scope decision.

## 15. Loading, compatibility, and recovery

Critical resources are the player ship, deep-space field, navigation station anchor, active target's far representation, physics bootstrap, required shaders, and safe HUD. They must be ready before the launch transition completes.

- A noncritical resource failure retries independently and does not substitute a low-quality asset.
- A critical launch failure stops the transition, preserves target selection, returns safely to the Orbit Hub, and exposes retry.
- A fatal runtime failure freezes control, records the latest safe anchor, disposes the broken runtime, and offers reinitialization.
- Audio permission failure does not block flight and provides an explicit enable control.
- A device or browser that lacks the current PC input/capability contract sees
  a readable compatibility state. It does not receive a hidden fallback scene
  and is not counted as a supported PC result.

Candidate S uses one WebGPU Space renderer and one separate WebGL2/Spark
flagship Surface renderer to generate decision evidence; this does not select
the production backend. Every candidate and final transition fully disposes
the current GPU runtime and canvas before creating the next;
`maxCanvasCount` remains 1 and `gpuRuntimeOverlapCount` remains 0. A device
without the selected runtime capability receives a clear compatibility
explanation rather than a silent non-3D or low-fidelity replacement.

A lightweight `SpaceSession` stores:

- current target and control mode;
- latest safe anchor;
- latest reached planet or station;
- autopilot state;
- star-map discovery state;
- near-orbit return anchor when entering a planet.

The persisted autopilot state is a safe resume intent: selected target,
`manual | autopilot` control mode, and a monotonically increasing route
revision. It does not persist `autopilotPhase`, course-hold UI state, or
`entryReady`. Recovery starts an autopilot request at `acquire-target` and
recomputes the next phase from the current semantic target sample; it never
replays a stale approach or braking phase.

The session does not restore transient collision impulses or hazardous
high-speed states. Refresh recovery spawns the ship at the latest safe anchor
with controlled zero linear and angular velocity before new input is accepted.

## 16. Testing and review strategy

### 16.1 Unit and deterministic simulation tests

Test:

- `LaunchIntent` validation and invalid-target handling;
- ordered runtime phase execution;
- flight assistance and control transfer;
- autopilot phase transitions and route recalculation;
- approach-speed enforcement and non-destructive collision response;
- LOD and streaming thresholds;
- floating-origin invariants;
- `SpaceSession` safe recovery;
- complete, idempotent subsystem disposal.

Physics and autopilot tests use deterministic fixed-step fixtures rather than browser timing.

### 16.2 Browser integration tests

Playwright scenarios cover:

- free exploration from the Orbit Hub;
- directed launch for every planet identity;
- real scene replacement rather than an Orbit Hub camera zoom;
- manual autopilot takeover and resume;
- star-map course hold, target switching, jump, and return to station;
- near-orbit arrival and explicit entry readiness;
- refresh and fatal-recovery paths;
- repeated enter/exit cycles without accumulating canvases, listeners, physics bodies, or GPU resources;
- reference-PC keyboard, mouse, pointer-lock, capability failure, and
  reduced-motion behavior.

### 16.3 Visual quality review

Fixed camera captures are taken for:

- black-space star field;
- ship idle, thrust, rotation, braking, and autopilot states;
- navigation station at multiple ranges;
- every planet at point, sphere, atmosphere, and near-orbit stages;
- primary lighting, shadow, night side, and local lights;
- launch and jump transitions.

Automated image comparison detects regressions. Human review remains mandatory for the Bruno-level quality gate because material credibility, motion response, and scene coherence cannot be established by pixel thresholds or frame rate alone.

### 16.4 Performance review

The full-quality vertical slice is profiled before any optimization decision.
Release evidence records frame-time distributions, worst spikes, memory growth,
GPU resources, payload sizes, decode time, and warm/cold transition duration on
the named reference PC and primary Chromium desktop browser.

## 17. Completion criteria

This scope is complete only when:

- `/knowledge` remains the retained Orbit Hub and exposes both launch intentions;
- `/knowledge/space` is a technically independent deep-space scene with a distinct scale and black stellar background;
- the handoff uses semantic IDs and never reuses Orbit Hub coordinates;
- free flight and interruptible autopilot both reach every first-release entity;
- nearest-planet travel is approximately 45–90 seconds;
- the star map prevents disorientation and always exposes the navigation station;
- unsafe approaches recover without a destructive crash loop;
- planet appearance progresses from remote point to high-quality near-orbit body;
- entry is always explicit and stores a return anchor;
- the flagship entry opens an independent bounded first-person 3DGS Surface and returns to the stored near-orbit anchor;
- 3DGS remains visual environment rendering only while gameplay collision and navigation use aligned independent proxies;
- the Surface completes the `first-person-v2` loop with proximity, focus-and-activate, one persistent non-combat world-state change, and a newly traversable path;
- deterministic movement and interaction checks pass without fall-through, unintended out-of-bounds movement, false activation, duplicate state transitions, or frame-critical splat raycasts;
- authored gameplay and interaction proxies remain within the approved alignment tolerance of the shared Surface source, while human overlay review confirms visible splat/proxy contact credibility;
- entity, material, lighting, motion, and interaction quality passes the approved Bruno-level human review;
- no silent low-quality scene or PC compatibility downgrade exists;
- runtime resources are released deterministically;
- tests, visual captures, and measured performance evidence pass on the named
  reference PC; broader device support is not claimed without separate evidence.

## 18. Reference implementation benchmark

The architectural and quality comparison discussed during design refers to Bruno Simon's current open-source portfolio:

- [folio-2025 repository](https://github.com/brunosimon/folio-2025)
- [Game runtime orchestration](https://github.com/brunosimon/folio-2025/blob/main/sources/Game/Game.js)
- [Prioritized ticker](https://github.com/brunosimon/folio-2025/blob/main/sources/Game/Ticker.js)
- [Player integration](https://github.com/brunosimon/folio-2025/blob/main/sources/Game/Player.js)

Atlas follows the modular single-runtime direction while using explicit dependencies, route-scoped lifecycle, staged loading, and future selective ECS adoption rather than a global service locator.

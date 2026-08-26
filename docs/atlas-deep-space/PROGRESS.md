# Atlas progress register

## Deep Space direction reset — 2026-08-25

Current state remains `PARTIALLY_COMPLETE`, and implementation is now
**paused for product-direction brainstorming**.

The user explicitly stopped the current Deep Space candidate because its
direction needs to change. This does not erase the Orbit-to-Space seam,
renderer-neutral foundations, candidate assets, visual references, browser
captures, or dated verification results. It changes their role: they are now
inputs to a fresh product brainstorm, not a route that should be completed by
momentum.

The canonical blank-task handoff is
[`BRAINSTORM-CONTEXT.md`](./BRAINSTORM-CONTEXT.md). It separates verified Git
and implementation facts from historical planning, rejected/prototype visual
work, process constraints, and genuinely open product questions. The previous
specification, roadmap, Plans 01–05, Candidate S split, Bruno-derived vehicle,
and selected orbital-hero baseline remain preserved but are not binding answers
for the next direction.

Observed checkout state at the pause:

- branch `codex/atlas`, HEAD
  `102a4807ae1909b8fb32fd3a6c23459353e1f83a`;
- three modified candidate runtime/test files and two untracked cinematic
  environment source/test files remain uncommitted;
- the untracked `docs/atlas-deep-space/amendments/` directory is user-owned
  and remains untouched;
- the last environment edits were interrupted before their complete focused
  verification/browser cycle, so the dirty slice is not a current passing
  checkpoint;
- the direction-reset documentation run passed **463/463** root tests, its
  five focused tests, focused ESLint, and `git diff --check`; full root lint
  exits 1 at the stopped prototype's
  `candidateCinematicEnvironment.ts:240` because `module` is assigned as a
  local variable;
- `master` was not modified, and no push or PR was created.

No implementation, visual generation, renderer decision, Surface work, or
evidence production should resume until the user selects a new brainstorm
direction.

## Active branch model

| Ref | Responsibility | Status |
| --- | --- | --- |
| `codex/atlas` | The only active Atlas scene-and-interaction line: Orbit Hub, Deep Space, navigation, interaction, state, and runtime integration. | Active |
| `codex/atlas-surface-assets` | Real Surface source assets, conversion outputs, asset manifest, review captures, and handoff evidence. It does not control scene architecture. | Active support line |
| `archive/atlas-phase-ab-pre-rebase-20260722` | Exact pre-rebase Phase A+B integration snapshot. | Historical tag |
| `archive/atlas-phase-b-renderer-pc-20260722` | Exact Phase B PC renderer-proof snapshot. | Historical tag |
| `archive/atlas-gate-r0-20260721` | Deprecated renderer Gate R0 reference snapshot. | Historical tag |

`master` remains the website release branch. Atlas work does not merge to it
until the scene-and-interaction milestone is independently verified.

## External diagnostic archive

The historical Phase AB report records the original working location
`D:\Desktop\Atlas-Phase-AB-Integration-Diagnostics-20260722`. On 2026-07-28
the complete non-runtime diagnostic material was moved, without modification,
to:

`D:\Desktop\Atlas-Archives\atlas-phase-ab-integration-diagnostics-20260722`

It contains the Spark CRLF quarantine, two source-clone diagnostics, and
`spark-v2.1.0-2.tar`. The tar SHA-256 is
`E731F90C03D13A18FD957455E4750DF9850405B24ACCD719EAFA4A92E803A7A9`.
This archive is reference material only; active Atlas builds and runtime code
must not depend on it.

## Current product truth

The completed product seam is **Orbit Hub to `/knowledge/space`**:

- versioned Explore and targeted `LaunchIntent` URLs;
- Orbit canvas teardown before navigation;
- an independent Space route with loading/error recovery;
- return-to-Orbit, reduced-motion, and lifecycle coverage.

The Space route is still a shell, not a finished flight or Surface runtime.
The next mainline outcome is a playable minimum Deep Space loop: enter from
Orbit, move/navigate, observe meaningful state, target a destination, and
return without lifecycle leaks.

The Space evidence chain is now bound to evidence-chain v3: the asset set,
Gate R0 report, 33-capture manifest, toolchain evidence, reproducibility
evidence, and review document are hash-linked and the automated verifier
passes. The current Space Bruno-level human review is still **pending** until
the user approves that exact bound package. The recorded `DrPei12` /
`2026-07-31` approval remains historical evidence; it is not approval for the
current chain.

Surface remains separately blocked. All **16** required real Surface outputs
are still missing and await an approved capture/design source. This status does
not authorize generated stand-ins, probe/fixture promotion, production Spark
integration, or a claim that combined Asset Readiness is complete.

## Execution ordering before the renderer decision

The renderer decision does **not** block renderer-neutral foundation work on
`codex/atlas`. Before that decision, implementation may cover only state,
intent, input, pure math, target selection, autopilot contracts, HUD,
loading/error handling, route lifecycle, one-canvas and compatibility
interfaces, mock-driven tests, and Orbit-to-Space / Space-to-Orbit cleanup.

The same pre-decision phase must not add a production renderer literal, lock
`THREE.WebGPURenderer`, implement renderer-specific production streaming,
integrate production Surface Spark, or describe any renderer arrangement as
the final architecture. In Plan 01, the old R0 / Asset Readiness / R1 /
renderer-decision prerequisite applies only to production renderer and asset
integration, selected-backend streaming, and post-decision browser evidence.
It does not block the neutral foundation listed above.

## Verification record

Historical Phase A+B evidence from 2026-07-22 remains in the dated reports
under `reports/`. At canonicalization on 2026-07-28:

- `npm test` passed: **215/215**;
- `npm run lint` passed with **zero warnings and zero errors**;
- the production build was started and generated Next build artifacts, but the
  agent execution window ended before an exit code was observed.

Rechecked on 2026-07-31, after the portable-toolchain commit and the recorded
Space visual approval:

- `npm test` passed: **224/224**;
- spike `npm test` passed: **33/33**;
- `npm run lint` passed with **zero warnings and zero errors**;
- `npm run build` completed with **exit code 0**, compiled successfully, and
  generated **265/265** static pages. The previously unobserved exit code is
  now resolved;
- `node scripts/verify-atlas-renderer-assets.mjs --mode automated` passed
  **346 checks** over **10** Space assets and reported
  `automated-evidence-valid-combined-gate-blocked`;
- `verify-atlas-renderer-r1.mjs` exits `1` at `gate-r1-summary-missing` and
  `verify-atlas-renderer-decision.mjs` exits `1` at
  `renderer-decision-missing`. Both are the expected honest states.

These entries are dated snapshots, not current gate claims. Evidence-chain v3
leaves the current Space human review pending as described above; the dated
reports remain unchanged.

## Live execution checkpoint — 2026-08-10

Current state: `PARTIALLY_COMPLETE`.

The checkout-portability failure is fixed on both active branches. The
production verifier now resolves canonical tool locators relative to the
checkout or a re-provisioned tool root, validates trusted distribution and
executable pins before execution, binds reproducibility evidence to source
inputs, tool identities, and output hashes, and emits actionable missing-tool
errors. Active manifests and tooling no longer depend on the deleted legacy
renderer Gate worktree.

The pre-decision renderer-neutral layer now includes:

- strict versioned `LaunchIntent`, entity IDs, semantic runtime snapshots, and
  safe session serialization/storage contracts;
- normalized keyboard/mouse input with pointer-lock ownership and cleanup;
- flight forces, camera targets, fixed frame phases, flight orchestration,
  target selection, and semantic navigation/autopilot state;
- lifecycle coordination, route-local host/HUD recovery, compatibility probes,
  renderer facade contracts, and logical residency/ownership guards;
- fail-closed handling for reentrancy, cleanup failure, late publications,
  listener failure, and stale runtime generations.

This is foundation code, not Candidate S. The shipping Space page still passes
`runtimeFactory = null` and therefore presents an honest unconfigured shell.
There is no production renderer backend, real Space flight adapter, Surface
Spark runtime, Rapier world, or browser playability evidence in this checkpoint.
The logical ownership/residency tests are not proof of real canvas or GPU
runtime counts.

Fresh acceptance results at this checkpoint:

- root tests: **444/444 passed**;
- root lint: **exit 0**;
- production build: **exit 0**, **265/265** static pages;
- renderer-spike tests: **33/33 passed**;
- renderer-spike build: **exit 0**;
- R0 evidence verifier: **exit 0**;
- automated Asset Readiness: **351/351 checks confirmed** over **10** Space
  assets;
- combined Asset Readiness gate: **exit 1**, blocked only by
  `space-human-approval`, `surface-final-assets`, and
  `surface-human-approval`;
- R1 verifier: **exit 1**, `gate-r1-summary-missing`;
- renderer-decision verifier: **exit 1**, `renderer-decision-missing`.

The 33 current Space captures decode and match the bound capture manifest.
Agent visual inspection found readable ship and station silhouettes, meaningful
coarse-to-fine changes, material/macro detail, true-black on the required views,
and a readable collider overlay. Human approval remains pending. Review contact
sheets are:

- `output/atlas-renderer-decision/space-review-contact-sheets/ship-contact.png`
- `output/atlas-renderer-decision/space-review-contact-sheets/station-turntable-contact.png`
- `output/atlas-renderer-decision/space-review-contact-sheets/station-review-contact.png`

On `codex/atlas-surface-assets`, the exact Spark `v2.1.0` / commit
`f22236f95fdd8078f0c12e3aab479523d401daf6` RAD toolchain and SPZ conversion
entry are pinned and smoke-tested with isolated build directories and
input/output evidence. These smoke outputs are explicitly ineligible for Asset
Readiness. All 16 production-intent Surface deliverables remain missing because
there is no approved AI Research landing-basin design/capture source.

The full checkpoint report is
`reports/candidate-s-r1-execution-report.md`. Work may continue after the two
genuine external inputs are supplied: user approval of the exact Space review
package, and approval or provision of the real Surface design/capture source.
R1 and the renderer decision remain downstream and must not be requested yet.

## Deep Space visual candidate checkpoint — 2026-08-11

Current state remains `PARTIALLY_COMPLETE`.

Work is now intentionally focused on Deep Space through the close-approach
visual effect; Surface production remains paused. The shipping
`/knowledge/space` route is still renderer-neutral and unconfigured. A real,
strict-WebGPU candidate now runs only inside the renderer-decision spike at
`/deep-space/`; this does not select or lock the production renderer.

The first browser presentation was rejected after user review because the
planet read as coarse and the ship appeared static. Inspection confirmed that
the traceable Atlas scout contains 37 authored mesh objects but no animation
clips. The candidate now adds code-driven visual-vehicle behavior around that
asset without changing the authoritative flight transform:

- 60 Hz fixed-step movement, manual flight, target selection, and autopilot;
- responsive wing sweep, two main thrust plumes, directional RCS visibility,
  11 sequenced dorsal airbrakes, engine response, and reduced-motion scaling;
- an explicit authored-axis adapter and strict required-node validation;
- elastic chase-camera position/look response, bounded lag, view roll,
  speed-dependent FOV/framing, and deterministic speed references;
- a four-band `point -> sphere -> atmosphere -> near` planet presentation with
  deep ocean, continental shelf, highlands, polar ice, sparse research
  emissive detail, clouds, atmosphere, roughness variation, and geometric
  relief.

A real Chrome WebGPU replay also exposed and fixed the actual reason manual
keyboard flight appeared dead: after clicking `MANUAL`, focus remained on the
button and the input safety boundary correctly suppressed W/A/D/E/Shift. The
page now releases action-button focus before returning flight control.

Fresh current-checkout results:

- root tests: **457/457 passed**;
- renderer-spike tests: **126/126 passed**;
- root lint: **exit 0**;
- production build: **exit 0**;
- renderer-spike build: **exit 0**;
- real Chrome candidate: strict `webgpu`, all four approach bands observed,
  fullscreen and pointer-lock exercised, five reload cycles returned one
  canvas, and console/page errors were **0**;
- powered manual-flight replay near the planet measured a visible thrust
  plume, **3.80 degrees** wing sweep, **-5.57 degrees** ship bank, and
  **-1.01 degrees** camera roll;
- braking replay measured **99.20%** dorsal-airbrake deployment and a zero
  main-plume state;
- headed evidence is under `output/web-game/deep-space-chrome/`, including
  `page-manual-powered-bank.png`, `page-manual-braking.png`, and
  `vehicle-animation.json`.

This checkpoint fixes the static-ship interaction defect and materially raises
the close-approach presentation. It does not claim full parity with Bruno
Simon's authored vehicle art and mature physics/animation stack. The current
ship is still the Atlas scout with deterministic candidate articulation; a
separate authored hero-ship refinement would be required for that higher art
bar. User visual approval of the new direction is still pending.

## Deep Space rotation, signal typography, and art-source checkpoint — 2026-08-12

Current state remains `PARTIALLY_COMPLETE`.

After a second user visual review, the current scripted Atlas scout remains
rejected for launch-test hero art. Work did not relabel it as complete or use a
low-poly public asset as a substitute. The new source-channel review is
recorded in `evidence/vehicle-art-source-review.md`; it concludes that the
reliable next step is a professionally authored editable ship with explicit
web-distribution rights, followed by an Atlas-specific rig and light palette.
The Bruno vehicle was inspected as an architecture reference, not copied.

Two independent visual improvements that do not depend on the replacement
ship are now implemented in the isolated candidate:

- the planet has a visible 23.4-degree axial tilt, deterministic surface
  rotation, and faster differential cloud rotation;
- the former all-uppercase diagnostic HUD is now mixed case, uses a pinned
  local Oxanium variable font with its OFL license, and adds restrained
  emissive/flow effects with a reduced-motion fallback. Renderer and lifecycle
  observability remains available to automation but is visually hidden.

Fresh verification for this checkpoint:

- focused planet/HUD tests: **23/23 passed**;
- root tests: **458/458 passed**;
- root lint: **exit 0**;
- production build: **exit 0**, **265/265** static pages;
- renderer-spike tests: **149/149 passed**;
- renderer-spike build: **exit 0**;
- real Chrome candidate: strict `webgpu`, local Oxanium loaded, **one canvas**,
  no console/page error, and a deterministic 30-second approach advanced the
  differentially rotating planet to the atmosphere band;
- `git diff --check`: **exit 0** before commits.

Commits:

- `415483f feat(atlas): make planetary rotation legible`
- `bab78d3 feat(atlas): animate deep space signal typography`

This checkpoint does not approve the current ship. A third-party or
commissioned asset cannot be integrated until the editable source and its
license are actually acquired and audited.

## Deep Space orbital-planet visual rebuild — 2026-08-12

Current state remains `PARTIALLY_COMPLETE`; the new planet package is pending
user visual approval and the current scout still fails the requested authored
hero-vehicle art bar.

The isolated strict-WebGPU candidate now uses an Earth-scale 6,371km radius,
an 8192x4096 NASA-derived surface map, an independent 4096x2048 cloud map,
23.4-degree axial tilt, physically slow differential rotation, a day/night
terminator, a TSL atmospheric limb, four distance bands, and a dedicated
orbital-horizon camera. The approach hold was raised to about 618km so the
candidate demonstrates the requested close-planet effect without low-altitude
texture overclaim or collision risk. Speed streaks are removed after the
planet becomes visually resident.

Image generation supplied an original composition/color keyframe. Browser
review rejected the generated 1774x887 surface and cloud experiments as too
soft and repetitive, so they are not shipped as runtime maps. The accepted
candidate maps are deterministic derivatives of pinned NASA Blue Marble source
files with exact input/output dimensions and hashes recorded under
`evidence/planet-art-direction/`.

The current review package in that folder was produced by one real Chrome
route rather than offline compositing. It contains a full-globe frame and two
near-orbit frames twelve seconds apart, plus matching runtime snapshots. The
run reported strict `webgpu`, `near-orbit-hold`, one canvas, zero captured
browser errors, 617733.32m final surface altitude, and real position movement.
Agent visual inspection accepts it for user review; it is not user approval.

A final real-browser correction removed two defects found during review. The
strict WebGPU renderer now requests logarithmic depth for the candidate's
0.1m-to-250000000m camera range, eliminating surface/cloud shell fragmentation
at globe scale. The visible atmosphere was reduced from a filled 105km shell to
a 48km horizon-only additive Fresnel limb, eliminating the dark blue band in
the 618km orbital camera. The evidence package was regenerated after both
changes; its final run remained `webgpu`, one canvas, zero captured errors, and
showed simulated orbital displacement over the twelve-second frame pair.

This checkpoint does not claim the current scout has reached Bruno-level art.
The ship remains a temporary scale reference until a professionally authored,
editable, licensed hero source is acquired or commissioned. It also does not
select a production renderer or complete Candidate S/R1.

Fresh current-checkout verification for this checkpoint:

- root tests: **458/458 passed**;
- renderer-spike tests: **162/162 passed**;
- root lint: **exit 0**;
- production build: **exit 0**, **265/265** static pages;
- renderer-spike build: **exit 0**;
- deterministic surface and cloud rebuilds reproduced both whole-file hashes;
- real Chrome review: strict `webgpu`, one canvas, zero captured browser
  errors, and two near-orbit observations twelve seconds apart;
- `git diff --check`: **exit 0** before commit.

## Deep Space planetary-lighting correction — 2026-08-12

Current state remains `PARTIALLY_COMPLETE`; this checkpoint corrects the
candidate planet lighting but does not approve the planet, the temporary scout,
the renderer, Candidate S, or R1.

The user's report that the planet looked fake was confirmed. The previous
candidate combined a daylight texture with vehicle ambient/hemisphere fill,
effectively unlit clouds, a global surface emissive floor, and an atmospheric
limb that remained too visible on the night side. Texture resolution alone
could not correct those lighting errors.

The strict-WebGPU candidate now assigns the surface, close terrain, and PBR
clouds one planet-owned off-axis directional sun through custom TSL light
nodes. Vehicle fill lights cannot illuminate the planet. Night albedo is held
to 0.8%, night cloud visibility to 6%, and night atmospheric visibility to 8%.
A 24km front-side aerial-haze layer softens the close-orbit horizon, while the
48km outer shell is limited to weaker daylight-weighted limb scattering.

Five successive real-Chrome/WebGPU candidate routes were captured and
inspected. The first four were rejected internally because either lighting
isolation was ineffective or the horizon still read as a uniform blue outline.
Only the fifth route was promoted to the committed v2 review package under
`evidence/planet-art-direction/`; v1 remains preserved as historical evidence.
The accepted-for-review run reported strict `webgpu`, one canvas, zero captured
browser errors, 617733.32m surface altitude, and continuing position movement
over the twelve-second near-orbit pair.

Fresh current-checkout verification:

- root tests: **458/458 passed**;
- renderer-spike tests: **163/163 passed**;
- focused planet/ship/view/runtime tests: **58/58 passed**;
- root lint: **exit 0**;
- production build: **exit 0**, **265/265** static pages;
- renderer-spike build: **exit 0**;
- candidate isolation scan for Spark, Rapier, WebGL fallback, Surface imports,
  and the deleted legacy Gate checkout: no matches;
- `git diff --check`: **exit 0** before commit.

The user replied `approve` to the v2 planet-lighting package on 2026-08-12.
This closes only the planet-lighting visual-direction review. The planet is
still an Earth-derived renderer candidate rather than an original production
asset; Space Asset Readiness human approval and the renderer decision remain
pending. The temporary scout remains below the requested Bruno-level authored
art bar, and the user directed the next work toward that vehicle-quality goal.

## Deep Space Bruno-standard direction checkpoint — 2026-08-13

Current state remains `PARTIALLY_COMPLETE`. The user's `approve` message in
this checkpoint authorizes continued work toward the Bruno-level art bar. It
does **not** accept the current vehicle as final art, approve Space Asset
Readiness, select a renderer, or complete Candidate S/R1.

The isolated renderer candidate no longer uses the temporary Atlas scout as
its hero source. It now derives an Atlas-specific light retrofuturist research
skiff from the professionally authored `4060.b Spaceship` source by thecali,
using Benedikt Bitterli's public PBR conversion. The vendored source is CC0,
the archive SHA-256 is
`068c8ba17bd956723fa6fedc6ddcb9020c59367ab1749e4089371520e9ebe5fc`,
and the source/license records are committed with the candidate. Bruno Simon's
public project remains an interaction, motion, and art-quality benchmark only;
no Bruno model, texture, topology, or code was copied.

The rebuilt candidate source contains **86 meshes**, **9 materials**, and
**341020 vertices**. It uses a porcelain/fog/sky/apricot palette, a continuous
bubble canopy, radial propulsion, visible mechanical service detail, restrained
integrated airbrakes, gimbal/sensor/reactor motion, attitude thrusters, and
separate main/boost exhaust states. The committed GLB is **11762288 bytes**
with SHA-256
`f18b902a56a37f83bcbfe1e7b92184b189fff0493fde8c6630e03f45c4896694`.

The same checkpoint corrects the browser presentation rather than relying on
an offline Blender beauty render:

- the planet uses one isolated oblique star, a physically dark night side,
  reduced atmospheric night scatter, independent clouds, ocean roughness,
  axial/differential rotation, and no vehicle fill-light contamination;
- the chase and near-orbit cameras frame the complete globe and the canopy side
  of the skiff while limiting bank, pitch, and camera-roll twitch;
- keyboard/mouse flight remains arcade-assisted: pointer-locked mouse steering,
  `W` thrust, `Shift` boost/main-engine expansion, `Ctrl` descent, `Space`
  ascent, and `X` braking/airbrake deployment;
- steering is smoothed and retained briefly to eliminate one-frame twitch while
  still reversing direction in bounded time.

Fresh verification for this checkpoint:

- root tests: **458/458 passed**;
- renderer-spike tests: **163/163 passed**;
- root lint: **exit 0**;
- production build: **exit 0**, **265/265** static pages;
- renderer-spike build: **exit 0**;
- production isolation: **4/4 passed**;
- real Chrome/WebGPU control replay: one canvas, zero captured browser errors,
  `W` thrust `1`, `Shift` boost `1`, `Ctrl` descent `-0.1126`, `X` brake `1`,
  left/right mouse yaw `+0.1630 / -0.1608`, and direction reversal in **120ms**;
- real Chrome/WebGPU planet replay: `near-orbit-hold`, **617733.32m** surface
  altitude, complete-globe framing, and measurable motion over twelve seconds;
- candidate dependency/legacy-path scan and `git diff --check`: clean.

Commits:

- `84fc8d9 feat(atlas): refine candidate hero skiff materials`
- `640adc0 fix(atlas): stabilize photographic orbital flight`
- `34f89c2 test(atlas): verify candidate keyboard controls`

Agent visual inspection considers this materially stronger and suitable for a
new user review, but it is not self-certified as Bruno parity. Final hero-art
acceptance remains a normal user decision. The production `/knowledge/space`
route remains renderer-neutral and unconfigured; Surface, R1/soak, and the
renderer decision remain incomplete.

## Deep Space cinematic vehicle and planet checkpoint — 2026-08-24

Current state remains `PARTIALLY_COMPLETE`. The user's latest `approve` and
instruction to pursue a Bruno-level / cinematic art bar authorize this
candidate-art direction; they are not final Space Asset Readiness approval and
not the renderer decision.

The renderer-isolated Deep Space candidate now uses an attributed derivative
of Bruno Simon's MIT-licensed Folio 2025 default vehicle as its mother asset.
The exact upstream GLB, `VisualVehicle.js`, and license are hash-pinned in the
candidate source tree. Atlas removes the road wheels and automotive lighting,
retains the resolved hull, energy cells, palette topology, and wheel-guard
fairings, then adds a Y-up flight frame, four articulated hover/attitude pods,
a large aft engine, sensor, low-profile control surfaces, and code-driven
energy/propulsion response. Bruno's runtime file is retained only as an
auditable animation benchmark and is not imported by Atlas at runtime.

The final authored candidate is **61 meshes**, **11 materials**, and **23449
vertices**. Its Blender-derived bounds are **3.198m × 1.65m × 0.9m**; the GLB
is **982852 bytes** with SHA-256
`0445bbfd83a9b85e78ae93deea116683daf19fd257771dcabbb2f2607ec093d5`.
The asset manifest binds the exported `+X` nose, `+Y` up direction, and `-X`
exhaust rather than relying on the earlier incorrect axis assumption.

The Earth-scale candidate now combines the pinned NASA-derived daylight and
cloud plates with an 8192×4096 Black Marble night-emission derivative. The
night plate SHA-256 is
`f8ec74aba3a63d97cdcc35b32586fe2bfc6f660a90e5297600f339038ec32530`.
The planet uses one isolated star, geometry-normal daylight masking for the
BackSide atmospheric shell, a more daylight-forward phase, a thin optical
limb, physically dark night-side clouds/haze, and a declared **3.2× cinematic
presentation time scale** for observable differential rotation. This is still
Earth-derived candidate art, not a final original planet asset.

Real Chrome/WebGPU evidence was regenerated after internally rejecting the
misaligned/exploded vehicle iterations and the double-gray atmospheric-shell
iteration. The current-machine outputs are:

- `output/web-game/cinematic-deep-space-final-candidate/`: strict `webgpu`, one
  canvas, zero captured errors, `near-orbit-hold`, **617733.32m** altitude,
  **28.63m/s** final speed, and position movement over the 12-second horizon
  pair. Summary SHA-256:
  `bdc6370e88cb689e919d27d28c7863ed55b65f21fcb9bb516fa5072c29ec2ceb`.
- `output/web-game/cinematic-vehicle-controls-final/`: pointer-lock manual
  flight; W thrust `1`; Shift boost `1`; Ctrl descent `-0.1125866`; X brake
  `1`; airbrake deployment `0.9992846`; signed left/right mouse yaw
  `+0.1708876 / -0.1604372`; 120ms direction reversal; one canvas; zero errors.
  Summary SHA-256:
  `ee4662634fe2aa2d7ed7636b8b7f2fb3987240c181eee598d729004991e762bc`.

Fresh verification after the final captures:

- root tests: **458/458 passed**;
- renderer-spike tests: **164/164 passed**;
- root lint: **exit 0**, zero warnings/errors;
- root production build: **exit 0**;
- renderer-spike build: **exit 0**;
- production isolation: **4/4 passed**;
- `git diff --check`: **exit 0**.
- Gate R0 evidence: **exit 0**, evaluated with unsupported streaming telemetry
  capabilities preserved as unsupported;
- automated Asset Readiness: **exit 0**, **351 checks / 10 Space assets**,
  combined gate still blocked;
- R1 verifier: **exit 1**, `gate-r1-summary-missing`;
- renderer-decision verifier: **exit 1**, `renderer-decision-missing`.

Commits:

- `f604924 feat(atlas): build Bruno-derived orbital research skiff`
- `6b9a0cf feat(atlas): add cinematic rotating planet lighting`
- `44b09f8 fix(atlas): tighten cinematic chase framing`

Agent visual inspection considers this a material, demonstrable improvement
and a credible cinematic real-time candidate. It is not an objective proof of
offline-film VFX parity and cannot replace user visual review. Production
Space remains renderer-neutral/unconfigured; Surface, Candidate S completion,
R1/soak, both formal asset reviews, and the renderer decision remain open.

## Image-first visual baseline workflow — 2026-08-24

The user replaced implementation-first visual approval with an image-first
workflow. Every material Deep Space scene must now receive at least three
cinematic image-generation candidates, one explicit user selection, and a
hash-bound selected baseline before its art direction is locked. The selected
image is a comparison target, not permission to flatten the scene into a 2D
background or to claim the real-time implementation already matches.

The canonical procedure is recorded in
`docs/atlas-deep-space/VISUAL-BASELINE-WORKFLOW.md`. The first scene entering
this workflow is `deep-space/ai-research-orbital-hero`. Until the user selects
one candidate, its generated variants remain preview-only and are not part of
Asset Readiness, R1, or the renderer decision.

The user selected candidate **A** on 2026-08-24. The exact selected PNG,
generation prompt, SHA-256 binding, reference-input identity, and measurable
implementation targets are now locked under
`docs/atlas-deep-space/evidence/renderer-decision/visual-baselines/deep-space-ai-research-orbital-hero/`.
Its status is `baseline-selected`, not `implementation-approved`; the PNG is
reference-only and may not be used as a flattened runtime background.

## Delivery rules

1. Commit scene, interaction, and runtime work only to `codex/atlas`.
2. Keep Surface binary/source assets and review outputs on
   `codex/atlas-surface-assets`; integrate only a reviewed, versioned handoff.
3. Preserve reports as dated evidence. Update this register for present state;
   do not rewrite historical reports to make unfinished work look complete.
4. Before each Atlas milestone, rebase `codex/atlas` onto committed `master`,
   run test and lint, and run a completed production build when routing or
   rendering changes.
5. Untracked pending amendment drafts are non-authoritative. They do not change
   implementation order, gate state, or historical evidence unless they are
   deliberately reviewed and integrated into the tracked canonical docs.

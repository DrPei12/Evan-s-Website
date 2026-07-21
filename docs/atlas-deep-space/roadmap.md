# Atlas Deep-Space Roadmap

**Status:** active implementation roadmap

**Product direction:** keep the Orbit Hub as the entry point, move the visitor
into one continuous Space scene, and open a separate high-detail first-person
Surface runtime for the flagship planet.

The renderer decision is deliberately lightweight: repeatable capability
checks, real assets, honest playtest/performance/visual evidence, and a plain
user decision.

## Source of truth and retained product boundary

The product and interaction baseline is
[`deep-space-flight-system.md`](./specification/deep-space-flight-system.md).
This roadmap owns implementation order.

Retained boundaries:

- the homepage Orbit Hub remains the visual entry;
- `/knowledge/space` is one continuous deep-space scene rather than a set of
  disconnected miniature worlds;
- Space uses Atlas-owned WebGPU mesh/KTX2 streaming;
- the flagship Surface uses an independent WebGL2 + Spark runtime;
- only one renderer canvas is mounted at a time;
- Space and Surface never overlap GPU runtimes during a transition;
- visual quality is judged at Bruno level using final-quality assets;
- desktop, supported mobile, reduced motion, recovery, cleanup, and resource
  stability are release requirements.

## Target runtime architecture

### Orbit Hub

The existing React/Three orbit remains the lightweight selection surface. It
creates a versioned `LaunchIntent`, performs the visual handoff, and unmounts
before the Space canvas becomes active.

### Space

Space uses:

- one WebGPU renderer and one canvas;
- mesh geometry plus KTX2 material pages;
- a global residency budget shared by every visible object;
- owned prioritization, cancellation, stale-request rejection, and telemetry;
- Rapier-based flight and collision;
- one ordered frame pipeline;
- explicit disposal on route exit.

Spark is not used in Space.

### Flagship Surface

The first Surface scope is
`ai-research-landing-basin-first-person-v1`. It uses:

- one WebGL2 renderer and one canvas;
- `@sparkjsdev/spark@2.1.0` for the bounded 3DGS environment;
- gameplay mesh, collider, navmesh, beacons, and interaction overlays aligned
  to the same planet-local coordinate frame;
- walking and running only;
- no ship landing, vehicle, adjacent region, or whole-planet traversal in the
  first release.

The practical limitations of Spark are recorded as the accepted
`surfaceProductScope` inside
`docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json`
when the renderer candidate is integrated.
They are ordinary first-release product constraints, not a separate gate.

## Single-canvas lifecycle

Every transition follows the same sequence:

1. stop input and animation for the current runtime;
2. cancel pending asset work;
3. dispose scene, physics, audio, workers, renderer, and canvas;
4. confirm the previous runtime has released its resources;
5. mount the next runtime;
6. restore intent and recovery state;
7. begin the next animation loop.

Automated checks must cover Orbit → Space, Space → Surface, Surface → Space,
route cancellation, context loss, re-entry, and repeated transitions. The
target remains one canvas, one active renderer, and zero simultaneous GPU
runtime overlap.

## Delivery order

The required sequence is:

1. Plan 00 — Orbit-to-Space cutover and route seam;
2. Gate R0 — capability probe on the actual reference environments;
3. Asset Readiness — produce and verify real Space and Surface assets, then
   complete ordinary Bruno-level human visual approval;
4. Gate R1 — run the real Candidate S playtest, performance, streaming,
   lifecycle, real-mobile, recovery, and visual review;
5. plain user renderer decision — review R0, Asset, and R1 results and choose
   the production architecture;
6. Plan 01 — SpaceRuntime flight slice;
7. Plan 02 — navigation, autopilot, and approach;
8. Plan 03 — full-quality orbital planet slice;
9. Plan 04 — flagship 3DGS Surface;
10. Plan 05 — six-planet release.

Do not start Plan 01 until the user renderer decision is recorded. Do not ask
for a renderer decision before the R1 evidence is available.

## Gate R0: capability facts

Gate R0 answers a narrow question: what do the candidate runtimes actually
support on the reference desktop and supported mobile environments?

Keep the current probe and report:

- `docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.json`
- `node scripts/run-atlas-renderer-r0.mjs`
- `node scripts/verify-atlas-renderer-r0.mjs --mode evidence`

Record browser, adapter/device, runtime version, scenario, and observed result.
Unsupported Spark internals remain unsupported. R0 does not select a renderer;
it establishes the constraints that Asset production and R1 must respect.

## Asset Readiness

Asset Readiness proves that the candidate can be judged with real material.
It is not a substitute for R1.

### Space assets

The Space set includes:

- final scout ship;
- final navigation relic;
- coarse and refined mesh pages;
- KTX2 PBR material pages;
- collider;
- source/license information;
- file sizes, bounds, node names, and checksums;
- offline review captures.

### Surface assets

The Surface set includes:

- aligned source capture, SPZ, and RAD output;
- gameplay GLB and KTX2;
- collider and navmesh;
- region manifest and coordinate frame;
- spawn, research beacon, and return beacon;
- source/license information;
- file sizes, bounds, and checksums;
- offline review captures.

Automated verification checks existence, format, structure, size, and alignment
inputs. Human review checks silhouette, material quality, recognizability,
refinement continuity, lighting, true-black edges, gameplay alignment, and
whether the result is genuinely release quality. The reviewer records
`approved`, `changes-requested`, or `blocked` directly in the review document.

## Gate R1: real playtest, performance, and visual evidence

R1 runs only after both asset sets are ready enough to judge. It validates the
actual Candidate S experience:

- WebGPU Space and WebGL2/Spark Surface remain separated;
- only one canvas and renderer are active;
- first recognizable content and refinement timings meet the stated limits;
- cancellation stops stale transfers;
- page and memory budgets remain bounded;
- frame time, CPU/GPU memory, and long-task behavior are measured;
- context loss, route exit, re-entry, and repeated transitions recover cleanly;
- the fixed desktop route and supported real-mobile route complete;
- a 20-minute soak does not show unacceptable growth;
- captures are nonblank and visually reviewed at Bruno level;
- controls, scale, lighting, motion, atmosphere, Surface readability, and
  return-to-orbit quality are acceptable.

R1 should keep raw traces, screenshots, and videos that make a failure
diagnosable. Checksums may identify the files used in a result, but direct
inspection remains the basis of the review.

The practical output is:

- one R1 summary with pass/fail metrics and device/run metadata;
- the referenced raw traces;
- a capture set;
- one human review document with findings and approval state.

## Plain user renderer decision

After R1, present one concise comparison:

- R0 capability limits;
- Asset Readiness and visual-review status;
- R1 desktop and mobile performance;
- streaming, cancellation, recovery, cleanup, and soak results;
- visual strengths and visible compromises;
- the bounded Surface constraints.

The user chooses one of:

- `split-webgpu-space-webgl2-spark-surface`;
- a documented fallback;
- `blocked` pending more evidence or product changes.

Record the choice in `renderer-decision.json` with architecture, backends,
`environmentLanguage: "primary"`, `decidedBy: "user"`, decision date,
rationale, accepted Surface scope and constraints, and hashes of the reviewed
R0/Asset/R1 results. This one ordinary JSON file is the complete decision;
do not create auxiliary decision files. A normal schema check and verifier are
enough.

## Plan summaries

### Plan 00

Establish stable entity IDs, the `LaunchIntent` contract, Orbit selection,
scene-switch transition, `/knowledge/space` shell, and the browser route seam.

### Plan 01

Build SpaceRuntime, the ordered frame pipeline, WebGPU renderer, Rapier flight,
global streaming budget, input/camera systems, approved ship/station assets,
and lifecycle verification.

### Plan 02

Add interruptible autopilot, bounded approach/gravity, predictive loading,
star map, safe jump, floating origin, recovery, and browser coverage.

### Plan 03

Deliver one full-quality orbital planet with authored KTX2 materials, LoD,
lighting, restrained post-processing, audio, entry boundary, telemetry, and
Bruno-level visual review.

### Plan 04

Install the selected Spark dependency, implement the independent Surface
runtime, enforce zero overlap, import approved Surface assets, add first-person
locomotion, measure streaming/visual quality, and return cleanly to Space.

### Plan 05

Extend the orbital release to six planets, complete navigation/effects/mobile
controls/recovery, remove legacy runtimes, update SEO, and run the final
desktop/mobile/reduced-motion/network/recovery release gate.

## Risk register

| Risk | Mitigation |
| --- | --- |
| R0 capability gaps are described as features | keep unsupported items explicit and test only public behavior |
| temporary assets make the renderer look better or worse than production | require final-quality Asset Readiness before R1 |
| asset checks replace visual judgment | require ordinary Bruno-level human review |
| self-reported metrics hide real behavior | derive metrics from captured traces and keep raw artifacts |
| desktop results hide mobile failure | require the supported real-mobile route |
| Space and Surface overlap | assert one canvas and measure transition lifecycle |
| prefetch is assumed to be reused | verify browser requests, cache behavior, and timing |
| cleanup looks correct only once | repeat transitions, context recovery, and a 20-minute soak |
| the user is asked to decide too early | make the renderer decision the last gate before Plan 01 |

## Verification commands

Use the smallest command appropriate to the current stage:

```powershell
# Plan 00
npm test
npm run lint
npm run build

# R0
npm --prefix spikes/atlas-renderer-decision ci
node scripts/run-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-r0.mjs --mode evidence

# Asset Readiness
node scripts/verify-atlas-renderer-assets.mjs --mode automated

# R1
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-r1.mjs

# User decision
node scripts/verify-atlas-renderer-decision.mjs
```

## Anti-overengineering boundary

Atlas is a personal playable knowledge base, not a zero-trust, audit,
compliance, identity, or multi-party approval system. The workflow is factual
runtime evidence, ordinary human review, and one plain user renderer decision.

Do not create passwords, key pairs, Ed25519 signatures, signed receipts,
nonce/challenge flows, trust roots, fingerprints, replay ledgers,
cryptographic provenance, Capability Exception approval chains, cascaded
context hashes, or separate confirmation/approval artifacts. Ordinary asset
hashes, JSON schemas, raw traces, screenshots, videos, tests, and visual review
remain appropriate because they directly verify the product.

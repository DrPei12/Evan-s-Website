# Atlas Renderer Decision Spike

**Goal:** gather enough real evidence to choose the Atlas production renderer.

**Target workflow:**

```text
Plan 00
→ Gate R0 capability facts
→ Space and Surface Asset Readiness
→ Gate R1 playtest, performance, mobile, lifecycle, and visual review
→ plain user renderer decision
→ Plans 01–05
```

**Current architecture under evaluation:**

- Space: Atlas-owned WebGPU mesh/KTX2 renderer;
- Surface: independent WebGL2 + `@sparkjsdev/spark@2.1.0`;
- lifecycle: one canvas and one active renderer at a time;
- scope: `ai-research-landing-basin-first-person-v1`.

The Surface scope and its practical limitations are recorded in
`docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json` under
`surfaceProductScope`, whose status must be `accepted`. This is a product
constraint, not a separate user gate.

## Working principles

- Record observed capabilities; do not infer unsupported internals.
- Use real final-quality assets before making visual or performance claims.
- Derive metrics from actual browser traces.
- Keep screenshots, videos, and raw traces so failures are diagnosable.
- Test real desktop and supported mobile environments.
- Require ordinary Bruno-level human visual review.
- Ask the user for one renderer decision only after R1 is complete.
- Keep Spark out of Space and never mount Space and Surface renderers together.
- Treat R0, Asset Readiness, and R1 as engineering checks, not security gates.
- Do not add passwords, key pairs, Ed25519, nonce/challenge, trust roots,
  fingerprints, signed receipts, replay ledgers, Capability Exception chains,
  cascaded context hashes, or separate confirmation/approval artifacts.

Checksums may identify which local file was reviewed; direct inspection remains
the basis of the review.

## Task 1: Run Gate R0 capability checks

**Files:**

- Keep: `spikes/atlas-renderer-decision/src/r0/`
- Keep: `spikes/atlas-renderer-decision/tests/r0Capability.test.ts`
- Keep: `spikes/atlas-renderer-decision/tests/r0Harness.test.ts`
- Keep: `scripts/run-atlas-renderer-r0.mjs`
- Keep: `scripts/verify-atlas-renderer-r0.mjs`
- Update as needed: `docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.json`

### Step 1: Install the spike

```powershell
npm --prefix spikes/atlas-renderer-decision ci
```

### Step 2: Run the real probe

Run the probe on the reference desktop environment and the supported mobile
environment. Record:

- browser and version;
- adapter/device label entered by the tester;
- Spark version;
- scenario and timestamp;
- camera/foveated priority behavior;
- fixed `maxPagedSplats`;
- disposal and reinitialization;
- which semantic prefetch, reprioritization, cancellation, and exact page
  counters are unavailable.

```powershell
node scripts/run-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-r0.mjs --mode evidence
```

### Step 3: Publish a factual result

The report distinguishes `supported`, `unsupported`, and `not tested`. R0 does
not choose the production architecture. It supplies constraints for asset work
and R1.

## Task 2: Complete Asset Readiness

**Files:**

- Keep and simplify: `docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json`
- Keep: `docs/atlas-deep-space/evidence/renderer-decision/asset-readiness-space-review.md`
- Keep: `docs/atlas-deep-space/evidence/renderer-decision/asset-readiness-surface-review.md`
- Keep and simplify: `scripts/verify-atlas-renderer-assets.mjs`
- Keep and simplify: `tests/atlasRendererAssetReadiness.test.ts`

### Step 1: Produce the Space asset set

Produce and verify:

- final scout ship;
- final navigation relic;
- coarse/refined geometry pages;
- KTX2 PBR material pages;
- collider;
- source and license records;
- bounds, node names, file sizes, and checksums;
- offline review captures.

### Step 2: Produce the Surface asset set

Produce and verify:

- aligned source capture, SPZ, and RAD output;
- gameplay GLB and KTX2;
- collider and navmesh;
- region manifest and planet-local coordinate frame;
- spawn, research beacon, and return beacon;
- source and license records;
- bounds, file sizes, and checksums;
- offline review captures.

### Step 3: Run automated checks

```powershell
node scripts/verify-atlas-renderer-assets.mjs --mode automated
```

Automated checks cover actual file existence, format headers/magic bytes, expected
nodes, bounds, size ceilings, page-manifest links, collider/navmesh inputs, and
alignment metadata. They do not approve visual quality.

### Step 4: Complete ordinary Bruno-level visual review

A named human reviewer inspects the actual captures and records one of:

- `approved`;
- `changes-requested`;
- `blocked`.

Space review covers ship/station silhouette, PBR identity, LoD continuity,
true-black edges, emissive response, and collider alignment.

Surface review covers recognizable basin identity, splat/gameplay alignment,
first-person scale, refinement continuity, atmosphere/black edge, beacons,
collider/navmesh overlays, and visual parity after recovery.

## Task 3: Implement the Candidate S spike

Candidate S is:

- `spaceBackend: "webgpu-mesh"`;
- `surfaceBackend: "webgl2-spark"`;
- one canvas;
- no concurrent GPU runtimes;
- no Spark import in Space;
- fixed Surface `maxPagedSplats`;
- one bounded flagship Surface region.

### Step 1: Implement the Space scenario

Use Atlas-owned scheduling and telemetry for:

- coarse recognizability;
- geometry and material refinement;
- target changes;
- request cancellation;
- stale transfer accounting;
- page and memory budgets;
- cleanup.

### Step 2: Implement the Surface scenario

Use only public Spark APIs. Measure observable behavior:

- request intervals and network bytes;
- first recognizable environment time;
- refinement continuity;
- awaited update latency;
- fixed-budget behavior;
- transparent overdraw and black-edge contamination;
- context loss and recovery;
- route exit/re-entry resource delta;
- 20-minute stability.

Do not describe app-owned header/root fetches as reused by Spark unless browser
requests and timing actually show reuse.

### Step 3: Enforce the lifecycle

Cover:

- Orbit → Space;
- Space → Surface;
- Surface → Space;
- cancellation during each transition;
- context loss;
- repeated re-entry;
- idempotent disposal.

At all times the expected counts are one active canvas and one active renderer.

## Task 4: Run Gate R1

R1 is a real experience test, not a paperwork gate.

### Required scenarios

- reference desktop Space route;
- supported real-mobile Space route;
- reference desktop Surface route;
- Space → Surface → Space round trip;
- normal and constrained network;
- cancellation during refinement;
- context loss and recovery;
- repeated transitions;
- 20-minute soak;
- reduced-motion behavior where applicable.

### Required measurements

- frame time and long tasks;
- first recognizable content;
- refinement milestones and continuity;
- request counts, bytes, cancellation, and stale transfer;
- CPU/GPU memory trend where observable;
- canvas/renderer lifecycle;
- Spark update/render accounting;
- cleanup and re-entry deltas;
- black-edge and transparent-overdraw measurements;
- nonblank captures.

The verifier derives pass/fail metrics from the captured traces. Keep the raw
files referenced by the result. Do not rely on a summary number that cannot be
traced back to a run.

### Human visual and playtest review

The reviewer checks:

- controls and flight readability;
- ship/station/planet scale;
- lighting, motion, atmosphere, and true black;
- LoD transitions and visible popping;
- Surface identity and first-person scale;
- splat/gameplay/collider/navmesh alignment;
- beacon legibility and return flow;
- desktop/mobile quality;
- recovery and re-entry parity.

Record observations and the result in a normal Markdown review.

### Commands

```powershell
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-r1.mjs
```

Expected output:

- one R1 summary with device/run metadata and derived metrics;
- referenced raw traces;
- a capture set;
- a human review with `approved`, `changes-requested`, or `blocked`.

## Task 5: Ask for the renderer decision

Only after R0, both asset reviews, and R1 are complete:

1. show the user a concise evidence table;
2. state the known Spark Surface limitations;
3. show desktop/mobile performance and lifecycle results;
4. show the Bruno-level visual findings;
5. ask the user to select the split architecture, a fallback, or `blocked`.

Record a plain decision with:

- `status`;
- `selectedArchitecture`;
- `spaceBackend`;
- `surfaceBackend`;
- `environmentLanguage: "primary"`;
- `maxCanvasCount`;
- `gpuRuntimeOverlapCount`;
- `decidedBy: "user"` and `decidedAt`;
- a non-empty `rationale`;
- `acceptedSurfaceScopeVersion` and `acceptedConstraints` copied from
  `asset-readiness.json#surfaceProductScope`;
- hashes of the R0, Asset Readiness, Space asset set, Surface asset set, and
  R1 summary files;
- `failures: []`.

`renderer-decision.json` is the only decision file. Do not create a separate
context, confirmation, signature, approval, Exception, trust, or identity
artifact. Ordinary file hashes identify the inputs; they are not signatures or
authorization.

```powershell
node scripts/verify-atlas-renderer-decision.mjs
```

The verifier checks that the R0, Asset, and R1 results exist and that the
single decision artifact matches the chosen architecture and accepted scope.

## Handoff to Plans 01–05

After a passing plain renderer decision:

- Plan 01 builds SpaceRuntime;
- Plan 02 adds navigation/autopilot/approach;
- Plan 03 delivers the full-quality orbital planet;
- Plan 04 installs Spark and builds the bounded Surface;
- Plan 05 completes the six-planet release.

Each plan keeps normal implementation checks: targeted tests, browser tests,
lint, build, real-device coverage where relevant, resource cleanup, and human
visual review. They consume the selected architecture but do not reconstruct
the old evidence ceremony.

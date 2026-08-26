# Atlas Deep-Space Execution Guide

> **Direction-reset notice — 2026-08-25:** Implementation is paused. The
> evidence, lifecycle, truthfulness, and anti-overengineering rules in this
> guide remain useful, but its delivery order describes the previous plan and
> must not steer the independent brainstorm. Start with
> [`BRAINSTORM-CONTEXT.md`](./BRAINSTORM-CONTEXT.md).

## Purpose

This guide turns the approved Atlas product direction into a practical delivery workflow for a personal, playable knowledge-base system. Validation exists to expose real rendering, asset, performance, lifecycle, and usability failures; it is not a security or compliance subsystem.

## Delivery order

```text
Plan 00
  → R0 capability facts
  → renderer-neutral Phase N foundations may proceed in parallel with assets
  → Space and Surface Asset Readiness
  → PC-only R1 playtest, performance, lifecycle, and visual review
  → one plain user renderer decision
  → Plan 01 Phase P and remaining production integration
```

Phase N is limited to versioned semantic state and intent, input/flight math,
target/autopilot/HUD contracts, loading/error/compatibility state, lifecycle,
one-canvas ownership, neutral interfaces, fake-adapter tests, and Orbit ↔ Space
cleanup. Before the decision it must not add a production renderer literal,
selected-backend streaming, production Surface Spark, or claim a final
architecture. Candidate S may use its concrete split architecture only inside
the renderer-candidate/spike boundary to produce R1 evidence.

R0 and R1 retain their names only as engineering checkpoints. They are not cryptographic gates and must not grow approval infrastructure. A real asset, visual, performance, lifecycle, or compatibility failure may stop progression; missing paperwork invented by an agent may not.

## Runtime and representation boundaries

- Orbit Hub, Space Scene, and Planet Surface have independent routes, coordinate systems, scales, cameras, scenes, renderers, physics worlds, assets, and lifecycles.
- Only semantic intent, stable entity IDs, and explicit recovery/return anchors cross scene boundaries.
- At most one GPU runtime and one canvas may be active at a time.
- The current release target is PC only. Validate one named reference PC with a
  primary Chromium desktop browser and keyboard/mouse input. Mobile/touch is a
  deferred product phase, not an active compatibility promise.
- Candidate S evaluates WebGPU plus Atlas-owned mesh/geometry/KTX2 streaming
  for Space. Spark must not enter Orbit, Space, or Space-shared modules under
  any production decision.
- Candidate S evaluates WebGL2 plus pinned Spark for the bounded 3DGS Surface.
  This is not a production lock; `three/webgpu` must not enter that candidate
  Surface runtime.
- Complete planets remain mesh, planetary shader, and texture/material LOD content.
- Ships, satellites, interactive objects, gameplay anchors, collision, and navigation remain glTF/PBR mesh plus Rapier/navmesh proxies.
- Dynamic atmosphere, black-hole lensing, physical lighting, and complete planetary bodies are shader/mesh systems, not 3DGS.

## Useful validation

- R0 records only public API behavior and observable browser/server facts.
- Asset Readiness records real source, license, toolchain, file hash, bounds, node/material contracts, size, alignment, and ordinary Bruno-level visual review.
- Space streaming must visibly connect coarse geometry, geometry refinement, and KTX2/material refinement to rendered frames.
- Surface must visibly connect RAD refinement to the actual first-person route while gameplay remains aligned to independent mesh/collider/navmesh proxies.
- The Surface `first-person-v2` route must prove bounded free movement,
  proximity, proxy-authoritative focus and activation, one persistent
  non-combat mesh world-state change, newly opened traversal, and return. It
  does not test combat, destruction, splat-native physics, or knowledge
  presentation.
- Movement, interaction, and authored proxy-to-source alignment use raw ledgers
  with explicit thresholds. Human overlay review remains required because
  rendered splats do not provide exact surface topology.
- Spark uses `autoUpdate: false` and exactly one awaited `spark.update({ scene, camera })` before render for each accepted Surface frame.
- R1 measures real reference-PC frame behavior, streaming, cancellation,
  recognizable time, refinement continuity, memory, recovery, route re-entry,
  one-canvas lifecycle, and a 20-minute soak.
- The fixed 75-second Space route and 90-second Surface route are repeatable test courses, not limits on ordinary play time.
- Ordinary SHA-256 checks may identify exact files. They do not authorize or approve a decision.

## PC acceptance profile

Before R1, record the reference PC's OS, CPU, GPU/adapter, driver, RAM, display
resolution, device-pixel ratio, power mode, browser name/version, WebGPU result,
WebGL2 result, and input profile. The primary path requires keyboard, mouse,
pointer lock, Candidate S WebGPU for Space, and Candidate S WebGL2 for Surface. Unsupported hardware or
browsers receive a readable compatibility state; they do not receive a hidden
low-quality scene.

The reference-PC evidence proves the chosen PC target, not universal desktop
support. A second PC or Chromium/browser configuration may be run as a
compatibility smoke before making broader support claims, but it does not block
the first PC vertical slice unless the roadmap is explicitly amended.

Mobile returns to the roadmap only through a later explicit scope decision.
That re-entry must restore touch interaction design, device selection, real
device runs, mobile resource budgets, thermal/soak checks, and a separately
approved performance threshold. The old 30 FPS requirement is inactive until
that decision is made.

## Plain decision ownership

After R1, the user reviews the evidence and records one ordinary `renderer-decision.json` containing the selected architecture, time, rationale, and the R0/Asset/R1 files used. No agent may silently select the production renderer, but no separate confirmation, signature, context, receipt, or Exception document is required.

## Prohibited process expansion

Do not implement or request:

- passwords or secret management for Atlas renderer validation;
- private/public keys, Ed25519, local signatures, or signed receipts;
- nonce/challenge flows, trust roots, fingerprints, identity separation, or replay ledgers;
- cryptographic provenance or chained context-hash invalidation;
- Spark Capability Exception approval chains;
- separate environment-language confirmation, decision-context, or approval artifacts;
- multi-party approval or compliance workflows.

These mechanisms were removed in `ec5a4d9` because they did not improve the playable experience. Reintroducing them requires a new, explicit user request tied to a real security requirement.

## Progress recording

Update [PROGRESS.md](./PROGRESS.md) when a stage is integrated, a verifier result changes, or a real blocker is resolved. Preserve [STATUS.md](./STATUS.md) as its historical snapshot; do not rewrite it to represent current state. Keep raw runtime evidence beneath `evidence/` after its producing implementation is merged. Distinguish integrated product reality from clean but unmerged parallel worktrees.

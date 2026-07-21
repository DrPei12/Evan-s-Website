# Atlas Deep-Space Execution Guide

## Purpose

This guide turns the approved Atlas product direction into a practical delivery workflow for a personal, playable knowledge-base system. Validation exists to expose real rendering, asset, performance, lifecycle, and usability failures; it is not a security or compliance subsystem.

## Delivery order

```text
Plan 00
  → R0 capability facts
  → Space and Surface Asset Readiness
  → R1 real playtest, performance, mobile, lifecycle, and visual review
  → one plain user renderer decision
  → Plans 01, 02, 03, 04, 05
```

R0 and R1 retain their names only as engineering checkpoints. They are not cryptographic gates and must not grow approval infrastructure. A real asset, visual, performance, lifecycle, or compatibility failure may stop progression; missing paperwork invented by an agent may not.

## Runtime and representation boundaries

- Orbit Hub, Space Scene, and Planet Surface have independent routes, coordinate systems, scales, cameras, scenes, renderers, physics worlds, assets, and lifecycles.
- Only semantic intent, stable entity IDs, and explicit recovery/return anchors cross scene boundaries.
- At most one GPU runtime and one canvas may be active at a time.
- Space uses WebGPU plus Atlas-owned mesh/geometry/KTX2 streaming. Spark must not enter Orbit, Space, or Space-shared modules.
- Surface uses WebGL2 plus pinned Spark for the bounded 3DGS environment. `three/webgpu` must not enter Surface.
- Complete planets remain mesh, planetary shader, and texture/material LOD content.
- Ships, satellites, interactive objects, gameplay anchors, collision, and navigation remain glTF/PBR mesh plus Rapier/navmesh proxies.
- Dynamic atmosphere, black-hole lensing, physical lighting, and complete planetary bodies are shader/mesh systems, not 3DGS.

## Useful validation

- R0 records only public API behavior and observable browser/server facts.
- Asset Readiness records real source, license, toolchain, file hash, bounds, node/material contracts, size, alignment, and ordinary Bruno-level visual review.
- Space streaming must visibly connect coarse geometry, geometry refinement, and KTX2/material refinement to rendered frames.
- Surface must visibly connect RAD refinement to the actual first-person route while gameplay remains aligned to independent mesh/collider/navmesh proxies.
- Spark uses `autoUpdate: false` and exactly one awaited `spark.update({ scene, camera })` before render for each accepted Surface frame.
- R1 measures real desktop/mobile frame behavior, streaming, cancellation, recognizable time, refinement continuity, memory, recovery, route re-entry, one-canvas lifecycle, and a 20-minute soak.
- The fixed 75-second Space route and 90-second Surface route are repeatable test courses, not limits on ordinary play time.
- Ordinary SHA-256 checks may identify exact files. They do not authorize or approve a decision.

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

Update [STATUS.md](./STATUS.md) when a stage is integrated, a verifier result changes, or a real blocker is resolved. Keep raw runtime evidence beneath `evidence/` after its producing implementation is merged. Distinguish integrated product reality from clean but unmerged parallel worktrees.

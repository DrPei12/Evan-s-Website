# Atlas Deep-Space Status

**Repository state rechecked:** 2026-07-22

**Last code verification:** 2026-07-21

## Current integrated reality

- Active branch: `codex/atlas-space-flight-design`. Its product implementation baseline remains `50ed17c13b3a713c801933fca73b1d6dff4b4106`; this documentation synchronization changes documentation only.
- This active worktree still ships the legacy Orbit Hub and does not yet contain the new `/knowledge/space` runtime.
- Current active-worktree verification after the documentation synchronization: `npm test` passed **160/160**. The existing `MODULE_TYPELESS_PACKAGE_JSON` messages remain warnings, not failures.
- The legacy six worlds, Judgment Map, search/index rail, recent updates, and old planet routes remain in code temporarily. They are migration legacy, not the approved product direction.
- Parallel worktrees contain newer implementation and renderer-validation work. They are verified development candidates, not integrated release state.

## Confirmed product scope

- Preserve the `/knowledge` Orbit Hub as an abstract macro-scale selection scene.
- Add an independent true-black `/knowledge/space` scene with free 6DOF flight, roll, assisted stabilization/braking, third-person camera, star map, target autopilot, jump travel, safe approach, and explicit planet entry.
- Preserve two entry modes: **Enter Galaxy** for free exploration and planet selection plus **Launch** for target-directed travel.
- Render complete planets as sphere mesh plus planetary shader and texture/material LOD. Complete planets are not 3DGS.
- Use a third, independent WebGL2/Spark Surface runtime for the first flagship planet. Scope `ai-research-landing-basin-first-person-v2` contains one bounded AI Research landing-basin region, first-person walking/running, 3DGS as the primary visual environment, independent mesh/navmesh/Rapier gameplay proxies, one proximity cue, one focus-and-activate interaction, and one persistent mesh world-state change that opens a traversable path.
- Deliver and validate the current Deep Space release on PC only. The acceptance
  environment is one named reference PC, a primary Chromium desktop browser,
  keyboard/mouse input, and capability-based WebGPU/WebGL2 checks. This is not
  a claim that every PC/browser combination is supported.
- Defer mobile/touch controls, real-device mobile evidence, the former mobile
  30 FPS threshold, and mobile-specific resource profiles. They are not current
  prerequisites for R1, the renderer decision, Plans 01–05, or the PC release.
- Ship landing, vehicles, adjacent Surface regions, whole-planet ground traversal, shooting, explosions, destructible terrain, splat-native physics, NPCs, missions, and knowledge-presentation experiments are outside the first Surface slice.
- Keep the Bruno-level quality target for models, materials, lighting, motion, effects, and interaction. Do not pre-emptively replace the intended scene with a lower-quality fallback.

## Parallel implementation worktrees

| Worktree / branch | Verified state | Integration state |
| --- | --- | --- |
| `D:\Desktop\Evans-Website-atlas-plan00` / `codex/atlas-plan00-implementation` at `29a3bc8` | Implements stable Atlas entity IDs, `LaunchIntent` explore/targeted URL contract, Orbit target selection, two launch controls, launch transition, independent `/knowledge/space` black route shell, invalid-target recovery, and browser seam verification. Last recorded root test result: **169 passed, 0 failed**. | Clean worktree; not merged into the active documentation branch. The Space route remains a shell without production flight, physics, navigation, or renderer runtime. |
| `D:\Desktop\Evans-Website-atlas-gate-r0` / `codex/atlas-gate-r0` at `ec5a4d9` | R0 probe completed; Space Asset Readiness automation passed; excessive cryptographic Gate machinery removed. Root tests **208/208**, spike tests **33/33**, lint, root build, spike build, document checks, and `git diff --check` passed. | Clean worktree; not merged. No product `src`, root dependency, or production asset change was introduced by the cleanup commit. |

## Renderer and asset findings

- Target architecture pending the final ordinary decision: `split-webgpu-space-webgl2-spark-surface`.
- Space target: Three.js WebGPU renderer, Atlas-owned mesh/geometry/KTX2 pages, Worker/Wasm decode, HTTP Range, AbortController, global page budget/LRU, exact app-owned page telemetry, and Rapier.
- Surface target: Three.js WebGL2 renderer plus pinned Spark 2.1.0 paged RAD, independent gameplay mesh/collider/navmesh, and Rapier.
- Orbit, Space, and Surface never overlap GPU runtimes. The invariant is one canvas and one active GPU runtime.
- Spark R0 confirmed camera/foveation priority, global `maxPagedSplats` budget, disposal, and reinitialization.
- Spark R0 could not confirm target/velocity prefetch, reprioritization, stale-request cancellation, or exact requested/decoded/resident/evicted page telemetry through public APIs. The unified WebGL2/Spark candidate is therefore comparison-only; Space owns these controls itself.
- Space automated assets exist in the renderer candidate: project-owned PBR scout ship, final navigation relic, coarse and geometry refinement pages, KTX2 material pages, renderer-neutral manifest, independent collider, and recorded source/license/hash/bounds/node/material/toolchain data.
- Final Surface production assets do not exist yet: design/capture source, PLY/SPZ/RAD, gameplay GLB/KTX2, collider, navmesh, and region manifest remain `not-implemented`.
- The renderer candidate currently records the earlier
  `ai-research-landing-basin-first-person-v1` Surface scope. Before Asset
  Readiness or R1 can pass, that candidate evidence and its schemas/verifiers
  must be refreshed to `first-person-v2`, including the interaction proxy,
  state-change mechanism, opened route, alignment checkpoints, and movement /
  interaction acceptance ledgers. This is planned work, not integrated evidence.

## Delivery ledger

| Stage | State | Next real condition |
| --- | --- | --- |
| Documentation migration | Complete in this change | Keep this directory as the single Atlas documentation root. |
| Plan 00 | Implemented candidate, unmerged | Review and integrate `29a3bc8`, then run its full exit checks. |
| R0 capability facts | Complete in renderer candidate | Preserve the 4 confirmed and 9 unsupported results; do not invent missing Spark APIs. |
| Asset Readiness | Partially complete | Complete ordinary Space visual approval; refresh the candidate to `first-person-v2`; create the final Surface, interaction, mechanism, collider, navmesh, and alignment assets; then complete ordinary Surface visual/playability approval. |
| PC scope contract | Not refreshed in renderer candidate | Remove mobile-required fields and the real-mobile verifier from the active R1/decision path while retaining them as dormant future work. Record the reference PC and primary browser explicitly. |
| R1 real playtest | Not run | Run Candidate S on the named reference PC after judgeable assets exist. Missing `gate-r1-summary.json` is expected until then. |
| Renderer decision | Not recorded | After R1, the user records one plain `renderer-decision.json`. No separate confirmation or signing workflow. |
| Plans 01–05 | Not started in production | Begin after the ordinary renderer decision and execute the PC-only plan variants. |

The current pre-R1 blockers are `pc-scope-contract-refresh`,
`space-human-approval`, `surface-v2-contract-refresh`, `surface-final-assets`, and
`surface-human-approval`. Candidate S is no longer blocked by a Capability
Exception. R1 and renderer-decision verifiers currently report missing output
because those stages have not run, not because the validation system is broken.

## Current next action

Review and integrate the Plan 00 candidate. In parallel, review the existing
Space assets at the Bruno-level quality bar, refresh the renderer candidate to
the PC-only and `first-person-v2` contracts, and produce the final bounded
Surface asset set. Then execute the real Candidate S R1 playtest on the named
reference PC, including movement, interaction, alignment, state-change,
recovery, and lifecycle metrics, before making one ordinary renderer decision.

## Permanent process boundary

Do not reintroduce passwords, key pairs, Ed25519, signed receipts, nonce/challenge protocols, trust roots, fingerprints, replay ledgers, cryptographic provenance, Capability Exception approval chains, cascaded context hashes, or multiple approval artifacts. Atlas is a personal playable knowledge base. Performance and quality checks must stay tied to observable product behavior.

## Working-tree note

The unrelated untracked directory `.tmp-atlas-asset-closure-review/` remains outside this documentation scope and must not be included in an Atlas documentation commit.

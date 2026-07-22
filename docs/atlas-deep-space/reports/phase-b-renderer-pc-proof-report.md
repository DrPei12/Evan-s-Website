# Atlas Deep Space Phase B — PC Renderer Proof Report

## Metadata

| Field | Value |
| --- | --- |
| Date | 2026-07-22 (Asia/Shanghai) |
| Temporary task | Current Codex Phase B task; implementation isolated in a dedicated Git worktree, no external thread fork |
| Branch | `codex/atlas-phase-b-renderer-pc` |
| Worktree | `D:\Desktop\Evans-Website-atlas-phase-b-renderer-pc` |
| Authoritative baseline | `f6e70abc3ae0015f70aaa1e79fc65775f458e38f` |
| Start commit | `f6e70abc3ae0015f70aaa1e79fc65775f458e38f` |
| Implementation end before this report | `45a93c8` |
| End commit | The commit containing this report; its own SHA cannot be embedded in its contents without a self-reference. Use `git log -1 --format=%H` after checkout. |
| Candidate reviewed | `codex/atlas-gate-r0` at `ec5a4d986b75f4ff1949f5256a7a8052ec2c27ca` |
| Candidate worktree | `D:\Desktop\Evans-Website-atlas-gate-r0` |

Commit list before the report commit:

1. `9bf74fe feat(atlas): migrate renderer spike and evidence root`
2. `45a93c8 test(atlas): enforce PC-only renderer gates`
3. `docs(atlas): report Phase B PC renderer proof` — this report commit

The original checkout was not modified. Its initial state was:

```text
top-level: D:/Desktop/Evan's Website
branch: codex/atlas-space-flight-design
HEAD: f6e70abc3ae0015f70aaa1e79fc65775f458e38f
status: ?? .tmp-atlas-asset-closure-review/
```

The Phase B worktree was created at the baseline, was clean, and
`git merge-base --is-ancestor f6e70abc... HEAD` returned exit code `0`.
The ignored/untracked `.tmp-atlas-asset-closure-review/` directory in the
original checkout was never read, modified, staged, or deleted.

## Objective

Phase B narrows the renderer work to a single named reference PC contract and
the `ai-research-landing-basin-first-person-v2` Surface contract. The intended
Candidate S architecture is:

- Space: Three.js WebGPU, Atlas-owned mesh/KTX2 streaming, app-owned
  cancellation and observable telemetry.
- Surface: Three.js WebGL2, `@sparkjsdev/spark@2.1.0`, independent gameplay
  mesh/collider/navmesh/interaction proxies.
- Lifecycle: one canvas, one active GPU runtime, zero simultaneous runtime
  overlap.

Current gate scope is PC Chromium desktop, keyboard/mouse, WebGPU Space,
WebGL2 + Spark Surface, and reduced motion. Mobile evidence, touch controls,
mobile FPS/resource budgets, and desktop/mobile parity are explicitly outside
R1 and the renderer decision dependency graph.

The phase does not add shooting, projectiles, explosions, terrain destruction,
splat-native rigid-body physics, frame-critical splat raycasts, vehicles,
NPCs, missions, or knowledge presentation.

## Initial state

- The current baseline documents already define PC-only R1 and Surface
  first-person-v2. They take precedence over the old candidate branch.
- No physical repository `AGENTS.md` existed at the baseline; the task-provided
  `AGENTS.md` instructions were applied.
- Candidate `ec5a4d9` contained a working R0 spike and historical evidence, but
  it descended from an old Plan 00 state and also contained product code,
  renamed/deleted current documents, blog content, root package changes, and
  mobile-gated R1 contracts. Whole-branch merge/cherry-pick was therefore
  unsafe and was not used.
- The candidate evidence root was `docs/atlas-renderer-decision/`. The baseline
  had no authoritative renderer evidence implementation at the required
  `docs/atlas-deep-space/evidence/renderer-decision/` path.
- Candidate history said R0 was 4 confirmed / 9 unsupported, spike tests were
  33/33, root tests were 208/208, and builds/lint passed. These were treated as
  historical claims only and were rerun here.
- Real final Surface source/assets were absent. The R0 probe PLY/RAD files are
  explicitly probe-only and cannot satisfy final Surface readiness.

## Candidate migration

| Candidate source | Phase B destination | Action | Reason |
| --- | --- | --- | --- |
| `spikes/atlas-renderer-decision/package*.json`, config, R0 UI/server/probe code | same path | reused | Renderer-only isolated harness; versions remain Three `0.184.0`, Spark `2.1.0` |
| `spikes/.../assets/source/**` Space source and textures | same path | reused | Real committed Space design sources with provenance; not treated as Surface |
| `spikes/.../public/models/**` and `public/mesh-pages/**` | same path | reused | Real Space GLB/KTX2/page-manifest/collider outputs; current hashes and deterministic rebuild checked |
| `spikes/.../public/r0-assets/**` | same path | reused | Probe-only public PLY/RAD and license; never promoted to final Surface |
| `spikes/.../scripts/{author,export,build,capture,render,verify}-*` | same path | reused | Renderer asset toolchain; generated outputs remain outside Git except small authoritative R0 raw JSON |
| `spikes/.../scripts/record-asset-readiness.mjs` | same path | modified | New evidence root, v2 scope, exact 16-item Surface missing inventory, stronger final Surface kinds |
| `spikes/.../src/contracts/{gateContracts,r1EvidenceBundle,r1EvidenceRules,r1TimingContract,decisionRules}.ts` | same path | modified | Removed active mobile dependencies; added reference PC and v2 playability contracts |
| `spikes/.../src/contracts/referencePcProfile.ts` | same path | rewritten/new | Validates the complete named reference-PC metadata contract |
| `spikes/.../src/contracts/surfaceProductScope.ts` | same path | rewritten/new | Validates all first-person-v2 requirements, exclusions, and honest Spark API boundary |
| `spikes/.../src/contracts/surfaceFirstPersonEvidence.ts` | same path | rewritten/new | Derives movement, interaction, and proxy/source alignment metrics from raw ledgers |
| `spikes/.../tests/**` | same path | modified where required | Retained R0/timing coverage; fixture and gate tests now exercise PC-only + v2 contracts |
| `scripts/run-atlas-renderer-r0.mjs` and `verify-atlas-renderer-r0.mjs` | same path | modified | R0 raw artifacts now live under the authoritative evidence root |
| `scripts/verify-atlas-renderer-assets.mjs` | same path | modified | Checks current Space hashes/reproducibility/captures and exact final Surface asset semantics |
| `scripts/verify-atlas-renderer-r1.mjs` | same path | modified | Recomputes PC/v2 metrics from raw evidence and has no real-mobile dependency |
| `scripts/verify-atlas-renderer-decision.mjs` | same path | modified | Depends on R0, Asset Readiness, R1, human review, and ordinary user decision; not mobile |
| `scripts/verify-atlas-real-mobile-evidence.mjs` | same path | modified | Retained only as a clearly labelled future mobile re-entry tool |
| `tests/atlasRenderer*.test.ts` | same path | modified | Current paths, dependency-graph proof, PC metadata, v2 metrics, dormant mobile behavior |
| `docs/atlas-renderer-decision/**` | `docs/atlas-deep-space/evidence/renderer-decision/**` | modified migration | Establish one authoritative root and update schemas/reviews/raw references |
| `src/app/**`, `src/components/**`, `src/lib/knowledge-space/**` | none | rejected | Phase A/product ownership boundary |
| candidate `package.json`, `scripts/verify-atlas-space-seam.mjs`, `tests/knowledge*` | none | rejected | Explicitly outside Phase B ownership |
| candidate roadmap/specification/plans, `docs/superpowers/**`, handoff edits | none | rejected | Old document state conflicts with the current authoritative baseline |
| candidate blog and non-renderer images | none | rejected | Unrelated content |
| active mobile R1 descriptor/bindings/summary fields | none | deleted from migrated contract | Mobile is not a current PC release gate |
| old evidence root | none | deleted/not recreated | No deprecated duplicate root is necessary |

## Evidence migration map

| Evidence | Old path | Authoritative path | Schema/verifier/fixture update |
| --- | --- | --- | --- |
| R0 report/schema | `docs/atlas-renderer-decision/gate-r0-*` | `docs/atlas-deep-space/evidence/renderer-decision/gate-r0-*` | runner, verifier, asset manifest and tests updated |
| R0 raw evidence | ignored `output/.../gate-r0/**` | `docs/atlas-deep-space/evidence/renderer-decision/raw/gate-r0/**` | committed manifest, hashes, browser evidence, request ledger, public API audit |
| Asset readiness/reviews | `docs/atlas-renderer-decision/asset-*` | new root | schema, recorder, verifier, tests and review hashes updated |
| R1 summary/bundle | old root | new root | mobile descriptor removed; three v2 raw ledgers added; reference PC required |
| Raw R1 schemas | old root | new root | desktop/network/lifecycle/soak/Spark/visual retained and migrated |
| v2 raw schemas | absent | `surface-movement-ledger.schema.json`, `surface-interaction-ledger.schema.json`, `surface-alignment-checkpoints.schema.json` | new raw-derived verifier paths and fixtures |
| Decision schema | old root | new root | PC-only prerequisites and v2 scope |
| Future mobile schema/tool | old active path | new root plus standalone dormant tool | not imported by R1/decision and absent from active evidence kinds |

`docs/atlas-renderer-decision/` does not exist. No current verifier reads it.
LF attributes were added inside the allowed spike/evidence roots so generated
manifest and evidence hashes remain stable on Windows checkouts.

## R0 capability table

Run result: `status=evaluated`, Spark `2.1.0`, Three `0.184.0`, 4 confirmed,
9 unsupported, 0 not-tested. `allRequiredCapabilitiesConfirmed=false` is an
honest derived fact, not an R0 execution failure.

| Capability | Expected boundary | Observed | Result | Raw artifact | Notes |
| --- | --- | --- | --- | --- | --- |
| camera/foveation priority | public camera-driven paging | camera rotation produced one additional Range request | supported | `raw/gate-r0/browser-evidence.json`, `request-ledger.json` | public API/browser observation |
| target header prefetch | no semantic target API expected | no documented/exported target invocation | unsupported | `public-api-evidence.json` | no inferred support |
| target root prefetch | no semantic target API expected | no documented/exported root invocation | unsupported | `public-api-evidence.json` | no inferred support |
| velocity corridor prefetch | no semantic velocity API expected | no public velocity corridor control | unsupported | `public-api-evidence.json` | app-owned prefetch remains required |
| queued request reprioritization | no public queue control expected | no public reprioritization API | unsupported | `public-api-evidence.json` | network order is observable only |
| stale request cancellation | no Spark request handle expected | no public cancellation handle | unsupported | `public-api-evidence.json` | app-owned AbortController is separate |
| exact requested page telemetry | no exact internal counters expected | only HTTP Range ledger available | unsupported | `request-ledger.json` | not substituted with Atlas summary |
| exact decoded page telemetry | no exact internal counters expected | no public exact decoded count | unsupported | `public-api-evidence.json` | remains unsupported |
| exact resident page telemetry | no exact internal counters expected | no public exact resident count | unsupported | `public-api-evidence.json` | remains unsupported |
| exact evicted page telemetry | no exact internal counters expected | no public exact evicted count | unsupported | `public-api-evidence.json` | remains unsupported |
| global `maxPagedSplats` | public global budget expected | configured and observed `131072` | supported | `browser-evidence.json` | renderer and pager values agreed |
| disposal | public lifecycle cleanup expected | canvas/listener removed and context lost | supported | `browser-evidence.json` | cleanup verified |
| reinitialization | clean recreation expected | second load/render/dispose completed | supported | `browser-evidence.json` | cleanup returned to baseline |

R0 report SHA-256 is
`636f61ee6f709a4602779389222bd5817ed8d61412e54e2468dc6bd7dae6b99f`.
All cleanup flags (`browserClosed`, `serverStopped`, `workersAtBaseline`,
`requestsAtBaseline`, `canvasesAtBaseline`, `portReleased`) were true.

## PC-only contract

### Removed mobile dependencies

The active bundle contains exactly these ten kinds:

1. `desktop-performance-trace`
2. `space-streaming-network-trace`
3. `surface-streaming-network-trace`
4. `transition-lifecycle-trace`
5. `soak-recovery-trace`
6. `spark-frame-ledger`
7. `surface-movement-ledger`
8. `surface-interaction-ledger`
9. `surface-alignment-checkpoints`
10. `visual-measurement`

There is no real-mobile descriptor, binding, device list, trace, FPS,
resource profile, touch input, or parity condition in the R1/decision chain.
`verify-atlas-real-mobile-evidence.mjs` and its schema/contracts remain only for
a future re-entry. Dependency tests prove neither active verifier imports or
mentions that tool/schema/contract.

### Reference-PC metadata contract

R1 requires OS name/version, CPU, GPU adapter, GPU driver, RAM GiB, display
width/height, devicePixelRatio, power mode, browser name/version, WebGPU and
WebGL2 results, `keyboard-mouse-pointer-lock`, run timestamp, scenario ID,
session ID, and device ID. The same object is hash-bound in raw desktop
evidence, bundle context, and summary. It only supports a claim about that one
recorded PC.

No real Candidate S R1 run exists, so there is deliberately no repository
reference-PC evidence object or claim that any reference PC passed. Synthetic
profiles exist only inside test fixtures and are never gate evidence.

### Dependency-graph proof

```text
R0 report + Asset Readiness + ten PC/v2 raw kinds + human reviews
    -> raw-derived R1 summary
    -> ordinary user renderer-decision.json
    -> production eligibility

future dormant mobile tool/schema
    -X-> R1 verifier
    -X-> decision verifier
```

The dependency test checks the active source block, not just runtime absence.
The root `package.json` was not changed, so no mobile gate was added to package
scripts.

## First-person-v2 contract

`surfaceProductScope.scopeVersion` is exactly
`ai-research-landing-basin-first-person-v2`.

The scope requires bounded free walking, running, an authored visible boundary,
gameplay mesh, collider, navmesh, independent interaction proxy, proximity cue,
focus, explicit activation, a persistent mesh world-state mechanism, a blocked
route before activation, a traversable route after activation, return beacon,
proxy-to-source checkpoints, movement and interaction ledgers, activated-state
recovery, deliberate Surface-exit reset, and Space → Surface → Space lifecycle.

The interaction ledger derives intended activation success rate, false
activation count, duplicate state transitions, PC acknowledgement p95, cue,
focus, blocked/open route, state recovery, exit reset, return beacon and full
lifecycle. The movement ledger derives fall-through, unintended boundary
escape, hard-stuck intervals, unexplained jumps, and rapid-turn blank frames.
Alignment derives the maximum proxy/source error from checkpoint coordinates;
the summary cannot override these raw values.

The exact exclusions are shooting, projectiles, explosions, terrain
destruction, splat-native rigid-body physics, frame-critical splat raycasts,
vehicles, NPCs, missions, and knowledge presentation.

## Asset inventory

### Space

License/provenance is `Atlas project` in the committed provenance manifest.
The asset verifier checks source/output hashes and sizes, GLB structure,
bounds/node/material contracts, KTX2 headers, page dependencies/ranges,
collider coverage, fixed tool hashes, two clean exports, and offline captures.

| Required asset | Output path | Source | SHA-256 | Status | Evidence/blocker |
| --- | --- | --- | --- | --- | --- |
| scout ship | `spikes/atlas-renderer-decision/public/models/atlas-spike-scout.glb` | `assets/source/atlas-scout.blend` | `51abdbe...43c61` | automated passed; human pending | current file + reproducibility + 9 ship captures |
| navigation relic final | `public/models/navigation-relic-final.glb` | `assets/source/navigation-relic.blend` | `453430...a48a` | automated passed; human pending | GLB nodes/material/bounds + captures |
| coarse geometry | `public/mesh-pages/navigation-relic/coarse.glb` | relic source | `d978be...28a` | automated passed | deterministic rebuild |
| refinement geometry 1 | `public/mesh-pages/navigation-relic/geometry-1.glb` | relic source | `97974a...181` | automated passed | deterministic rebuild |
| refinement geometry 2 | `public/mesh-pages/navigation-relic/geometry-2.glb` | relic source | `4714e4...79a8` | automated passed | deterministic rebuild |
| KTX2 coarse | `public/mesh-pages/navigation-relic/material-coarse.ktx2` | coarse PNG/PBR set | `2b538e...77a9` | automated passed | KTX2/hash/toolchain |
| KTX2 medium | `public/mesh-pages/navigation-relic/material-medium.ktx2` | medium PNG/PBR set | `7224f1...60c2` | automated passed | KTX2/hash/toolchain |
| KTX2 fine | `public/mesh-pages/navigation-relic/material-fine.ktx2` | fine PNG/PBR set | `cd9854...3ba7` | automated passed | KTX2/hash/toolchain |
| page manifest | `public/mesh-pages/navigation-relic/page-manifest.json` | relic source + pages | `a38665...0dec` | automated passed | LF-stable manifest, bounds/nodes/ranges/dependencies |
| collider | `public/models/navigation-relic-collider.glb` | relic source | `59976a...e0d` | automated passed | collider GLB + overlay capture |

The automated tool produced 33 true-black offline review captures under
`output/atlas-renderer-decision/asset-review/`. They are local review inputs,
not committed large output and not human approval. Therefore Space Asset
Readiness is not fully ready: automated evidence passes, human review is
pending.

### Surface

No final Surface file exists. `surface.assets` is deliberately empty and all
missing entries have `producerStatus=not-implemented`.

| Required asset | Required path | Status | Exact missing input/action |
| --- | --- | --- | --- |
| approved design source | `assets/source/surfaces/ai-research/ai-research-landing-basin.blend` | missing | real authored scene based on approved capture/design input |
| capture source manifest | `.../ai-research-landing-basin-capture/capture-manifest.json` plus hashed captures | missing | real capture set and provenance |
| source PLY | `assets/source/surfaces/ai-research/landing-basin-source.ply` | missing | real reconstructed Gaussian source |
| SPZ | `public/surfaces/ai-research/landing-basin.spz` | missing | conversion from the real PLY |
| RAD | `public/surfaces/ai-research/landing-basin.rad` | missing | Spark paging build from the real source |
| gameplay GLB | `public/surfaces/ai-research/landing-basin-gameplay.glb` | missing | authored walkable visual/gameplay proxy |
| collider | `public/surfaces/ai-research/landing-basin-collider.glb` | missing | authored collision proxy |
| navmesh | `public/surfaces/ai-research/landing-basin-navmesh.glb` | missing | baked bounded walk/run navigation mesh |
| KTX2 | `public/surfaces/ai-research/gameplay-materials.ktx2` | missing | real gameplay mesh texture source and conversion |
| region manifest | `public/surfaces/ai-research/region-manifest.json` | missing | real file hashes, bounds, region and lifecycle identities |
| coordinate frame, spawn, research beacon, return beacon | `public/surfaces/ai-research/coordinate-frame-and-anchors.json` | missing | approved common coordinate frame and three real anchors |
| interaction proxy | `public/surfaces/ai-research/landing-basin-interaction-proxy.glb` | missing | independent focus/activation mesh proxy |
| persistent mesh mechanism | `public/surfaces/ai-research/landing-basin-access-gate.glb` | missing | authored access-gate/world-state mesh |
| blocked/open route | `public/surfaces/ai-research/blocked-open-route.json` | missing | real pre/post activation route proof |
| alignment checkpoints | `public/surfaces/ai-research/alignment-checkpoints.json` | missing | measured gameplay-proxy/source coordinates and errors |
| review captures | `assets/review/surfaces/ai-research/captures.json` | missing | real Surface offline captures for human review |

The verifier requires all 16 final kinds, non-empty files, hashes, provenance,
toolchain, real GLB structure, coordinate anchors, blocked/open state, alignment
at or below 0.10 m, and non-empty source/review capture manifests before
Surface automated status can pass. It cannot be satisfied with the probe RAD,
empty files, placeholder GLB/RAD, or a generated low-quality substitute.

Combined Asset Readiness is `blocked` because Space human review and all real
Surface prerequisites are missing.

## Candidate S status

The repository contains the isolated R0 harness and complete Candidate S
contracts/verifiers, but not a runnable full Candidate S implementation. A
fake Surface was not generated to bypass this dependency.

| Scenario | Implemented | Run | Result | Artifact | Notes |
| --- | --- | --- | --- | --- | --- |
| reference-PC Space | contract/harness only | no R1 | blocked | none | no named-PC R1 raw trace |
| reference-PC Surface | contract only | no | blocked | none | real Surface assets absent |
| first-person-v2 interaction route | schemas/derivation/verifier | no | blocked | none | no movement/interaction/alignment ledgers |
| Space → Surface → Space | lifecycle contract/verifier | no | blocked | none | no Surface runtime/assets |
| cancellation | Space app-owned evidence contract | no Candidate S | blocked | none | R0 only proves Spark lacks stale-request cancellation |
| context recovery | raw derivation/verifier | no | blocked | none | no R1 recovery trace |
| re-entry/repeated lifecycle | raw derivation/verifier | no | blocked | none | no R1 lifecycle trace |
| 20-minute soak | raw derivation/verifier | no | blocked | none | no soak samples |
| reduced motion | capture/visual contract | no | blocked | none | no Candidate S capture set |

Candidate S status: **INCOMPLETE**. It cannot progress honestly until real
Surface inputs exist.

## R1 metric table

All summary comparisons are recomputed from raw files. Since no genuine
Candidate S bundle exists, measured values are `N/A` and every gate row is
blocked; the table documents the implemented derivation rather than a claimed
measurement.

| Metric | Raw source | Derivation | Measured | Threshold | Result |
| --- | --- | --- | --- | --- | --- |
| reference PC FPS | desktop performance trace | minimum Space/Surface route frames per fixed wall-clock duration | N/A | `>= 60` | blocked |
| Surface recognizable time | Surface streaming trace | `recognizableAtMs - startedAtMs` | N/A | `<= 5000 ms` | blocked |
| proxy/source alignment max | alignment checkpoints | max Euclidean checkpoint error | N/A | `<= 0.10 m` | blocked |
| intended activation success | interaction ledger | successful intended attempts / intended attempts | N/A | `= 100%` | blocked |
| false activation count | interaction ledger | count of successful non-intended attempts | N/A | `= 0` | blocked |
| duplicate state transitions | interaction ledger | repeated transition count | N/A | `= 0` | blocked |
| PC interaction acknowledgement p95 | interaction ledger | nearest-rank p95 of acknowledgement latency | N/A | `<= 100 ms` | blocked |
| fall-through count | movement ledger | samples with `fallThrough=true` | N/A | `= 0` | blocked |
| unintended boundary escape | movement ledger | samples outside authored boundary without deliberate exit | N/A | `= 0` | blocked |
| hard-stuck intervals >500 ms | movement ledger | intervals whose stuck duration exceeds 500 ms | N/A | `= 0` | blocked |
| unexplained jumps >0.75 m | movement ledger | position deltas over 0.75 m labelled unexplained | N/A | `= 0` | blocked |
| rapid-turn blank frames | movement ledger | blank rendered samples during rapid-turn intervals | N/A | `= 0` | blocked |
| maximum canvas count | soak/lifecycle samples | maximum simultaneous canvas count | N/A | `= 1` | blocked |
| GPU runtime overlap count | soak/lifecycle samples | samples where both runtime activity flags are true | N/A | `= 0` | blocked |
| recovery time | soak recovery events | separately derived WebGPU/WebGL loss-to-restored durations | N/A | each `<= 5000 ms` | blocked |
| late-window CPU growth | late soak window | `(last-first)/first * 100` | N/A | `<= 5%` | blocked |
| late-window GPU growth | late soak window | `(last-first)/first * 100` | N/A | `<= 5%` | blocked |

Additional implemented raw requirements include a 75-second Space route,
90-second Surface route, 20-minute soak, constrained network, cancellation,
context recovery, repeated transitions, reduced motion, true-black/nonblank
captures, and one Spark update per accepted Surface frame. Exact Spark internal
page counters remain unsupported and are not accepted from an Atlas summary.

R1 verifier status: **expected blocker**, exit code `1`, exact error
`gate-r1-summary-missing`. No summary or fixture was created in evidence.

## Command table

Logs are local at
`output/atlas-phase-b/logs/` and intentionally not committed as large/temporary
output. Small R0 raw JSON is committed under the authoritative evidence root.

| Command | Working directory | Exit | Result/count | Duration | Log/artifact | Classification |
| --- | --- | ---: | --- | ---: | --- | --- |
| `npm ci` | worktree root | 0 | 708 packages; audit reports 7 vulnerabilities | 36,492 ms | `npm-ci-root-initial.log` | pass with audit warning |
| `npm --prefix spikes/atlas-renderer-decision ci` | root | 0 | 81 packages | 8,133 ms | `npm-ci-spike-initial.log` | pass |
| toolchain capture | root | 0 | Blender 4.5.11, toktx 4.4.2, glTF Transform 4.4.1, Node 24.14.0 hashes | 4,600 ms | `output/atlas-renderer-decision/asset-toolchain.json` | pass |
| first reproducibility run | root | 124 | exposed CRLF page-manifest mismatch before timeout | 124,000 ms | temporary output | diagnostic failure, corrected |
| second reproducibility run | root | 0 | 10/10 artifacts stable across run A, run B, committed | 126,300 ms | `asset-reproducibility.json` | pass |
| first asset review render invocation | root | 1 | wrong `--source` argument supplied by this task | 16,800 ms | partial ignored captures | operator error, corrected |
| corrected asset review render | root | 0 | 33 captures | 21,500 ms | `asset-review/review-captures.json` | pass; not human approval |
| `npm --prefix spikes/atlas-renderer-decision test` | root | 0 | 33/33 | 1,578 ms | `spike-test-final.log` | pass |
| `npm --prefix spikes/atlas-renderer-decision run build` | root | 0 | TypeScript + Vite | 5,247 ms | `spike-build-final.log` | pass |
| `node scripts/run-atlas-renderer-r0.mjs` | root | 0 | evaluated; 4 confirmed / 9 unsupported | 20,999 ms | `r0-run-authoritative-path.log`; committed raw JSON | pass |
| `node scripts/verify-atlas-renderer-r0.mjs --mode evidence` | root | 0 | report/raw hashes and cleanup valid | 188 ms | `r0-verify-evidence-final.log` | pass |
| `node scripts/verify-atlas-renderer-assets.mjs --mode automated` | root | 0 | 323 checks, 10 Space assets; combined gate blocked | 1,678 ms | `assets-automated.log` | automated evidence valid; expected combined blocker |
| `tests/atlasRendererAssetReadiness.test.ts` | root | 0 | 4/4 | 423 ms | per-file log | pass |
| `tests/atlasRendererAssetStateMachine.test.ts` | root | 0 | 3/3 | 1,094 ms | per-file log | pass |
| `tests/atlasRendererDecisionVerifier.test.ts` | root | 0 | 2/2 | 482 ms | per-file log | pass |
| `tests/atlasRendererGateContracts.test.ts` | root | 0 | 3/3 | 228 ms | per-file log | pass |
| `tests/atlasRendererProductionIsolation.test.ts` | root | 0 | 4/4 | 304 ms | per-file log | pass |
| `tests/atlasRendererR1Verifier.test.ts` | root | 0 | 11/11 | 3,445 ms | per-file log | pass |
| `tests/atlasRendererRawEvidence.test.ts` | root | 0 | 3/3 | 475 ms | per-file log | pass |
| `tests/atlasRendererRealMobileEvidence.test.ts` | root | 0 | 5/5 | 966 ms | per-file log | dormant-tool behavior pass |
| `tests/atlasRendererVerifierDependencies.test.ts` | root | 0 | 6/6 | 259 ms | per-file log | pass |
| all targeted renderer files | root | 0 | 41/41 | 8,300 ms aggregate process wall time | `targeted-renderer-summary.json` | pass |
| `npm test` | root | 0 | 201/201 | 12,366 ms | `root-npm-test-final.log` | pass |
| `npm run lint` | root | 0 | 0 warnings/errors | 21,017 ms | `root-lint-final.log` | pass |
| `npm run build` | root | 0 | compiled; 253/253 static pages | 58,322 ms | `root-build-final.log` | pass; stale Browserslist warning |
| `node scripts/verify-atlas-renderer-r1.mjs` | root | 1 | `gate-r1-summary-missing` | 321 ms | `r1-expected-blocker.log` | expected blocker |
| `node scripts/verify-atlas-renderer-decision.mjs` | root | 1 | `renderer-decision-missing` | 313 ms | `decision-expected-blocker.log` | expected blocker |
| `git diff --check` / staged equivalent | root | 0 | no whitespace errors | <1 s | terminal | pass |

The root test count differs from the candidate's historical 208/208 because
this branch is based on the current authoritative baseline and selectively
imports only renderer tests. The actual current result is 201/201.

## Human review

| Surface | Captures | Reviewer | Status | Unresolved issues |
| --- | --- | --- | --- | --- |
| Space | 33 regenerated offline captures plus capture manifest in local output | none | pending | user must assess silhouette, PBR identity, paging refinement, collider alignment and true-black edge quality |
| Surface | none | none | blocked | all real Surface sources/assets/captures are absent |

No Bruno-level approval was filled in. No reviewer identity or reviewed-at
timestamp was fabricated. User input is not yet requested as a renderer
decision because prerequisite reviews and Candidate S evidence are missing.

## Renderer decision

Status: **NOT READY**.

The decision verifier accurately stops at missing
`renderer-decision.json`. Even if such a file were added now, the decision must
still fail until Space and Surface Asset Readiness, both human reviews,
Candidate S R1, lifecycle/recovery/soak, and first-person-v2 acceptance all
pass. This task did not select a production renderer and did not generate a
decision fixture in the evidence directory.

## Risks and blockers

| Blocker | Impact | Exact missing input | Next action | Owner |
| --- | --- | --- | --- | --- |
| Real Surface capture/design source absent | cannot build or visually judge final Surface | approved capture manifest/captures and authored `.blend` | provide/approve real source | user/art owner |
| Final PLY/SPZ/RAD absent | Spark Surface cannot run | reconstructed PLY and real conversion outputs | run documented asset pipeline after source exists | renderer/asset implementer |
| Gameplay proxies absent | first-person-v2 cannot be exercised | gameplay GLB, collider, navmesh, interaction proxy, access-gate mesh | author from common source/coordinates | asset/gameplay implementer |
| Anchors/routes/alignment absent | interaction and navigation acceptance cannot be derived | coordinate anchors, blocked/open route and checkpoint JSON from real scene | export and measure from approved source | gameplay/QA |
| Surface review captures absent | human Surface review impossible | real captures and hashes | generate after final assets render | QA/user |
| Space human review pending | combined Asset Readiness remains blocked | ordinary reviewer assessment of 33 captures | user performs review | user |
| Candidate S runtime/R1 raw bundle absent | no performance/lifecycle/soak claim | runnable split runtime plus ten raw evidence files on named PC | implement/run after assets exist | integration/renderer implementer |
| User renderer decision absent | production selection prohibited | ordinary explicit decision after every prerequisite passes | request once, at the end | user |

The local asset revalidation reused fixed Blender/KTX/glTF-Transform binaries
from the candidate worktree's ignored tool cache after verifying executable
hashes. A clean machine must reacquire those fixed versions or provide an
equivalent verified cache before reproducing the Space export check.

## Integration handoff

- Commit range for implementation and evidence: `f6e70abc..45a93c8`.
- Include the subsequent report commit when integrating.
- Phase A boundary is clean: no `src/**`, root package manifests,
  `verify-atlas-space-seam.mjs`, `tests/knowledge*`, current plans/specification,
  status/readme/roadmap/execution guide, handoff, or `docs/superpowers/**` was
  changed.
- Recommended integration: after Phase A is integrated onto its target branch,
  cherry-pick the three Phase B commits in their original order. Do not merge
  `codex/atlas-gate-r0`.
- The integration thread should then update `STATUS.md` once both phases are
  reconciled.
- After integration rerun: both `npm ci` commands, spike tests/build, R0 run and
  evidence verify, asset automated verify, every targeted renderer test, root
  tests/lint/build, R1 expected blocker, decision expected blocker, and
  `git diff --check`.
- If integration provides real Surface assets or R1 evidence, the previously
  expected blockers must be reevaluated rather than copied from this report.

## Final status

**BLOCKED**

Renderer-specific migration, PC-only/v2 contracts, raw-derived verifiers,
tests, real R0 rerun, and real Space automated asset checks are complete.
Phase B cannot be marked complete because final Surface assets, both human
reviews, Candidate S runtime/R1 evidence, and the user renderer decision do not
exist. This is a real prerequisite block, not a test failure.

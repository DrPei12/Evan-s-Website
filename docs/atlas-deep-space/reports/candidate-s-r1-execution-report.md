# Atlas Candidate S / R1 execution report

## Result

Final status for this checkpoint: **PARTIALLY_COMPLETE**.

The checkout-portability defect, root/spike regression baseline, exact Space
evidence binding, renderer-neutral Deep Space foundations, and pinned Surface
conversion tooling are complete and committed. The current Space package has
passed automated and agent visual inspection but is waiting for user approval.

Candidate S is **not implemented**. Reference-PC R1, the 20-minute soak, real
Surface playability, Surface human review, and the renderer decision have
**not** occurred. The missing real Surface source is an external input, not a
passing technical result. No fixture, R0 probe, smoke output, or neutral adapter
is counted as production Surface or browser evidence.

## Metadata

| Field | Value |
| --- | --- |
| Baseline checkpoint | 2026-07-28T03:32:31-05:00 |
| Active implementation began | 2026-07-31T02:36:13-05:00 |
| Reporting checkpoint | 2026-08-10T01:25:39-04:00 |
| Main worktree | `D:\Desktop\Evans-Website-atlas` |
| Main branch | `codex/atlas` |
| Main start commit | `79a6b391ffd77050d704007fc1e592869eade0f8` |
| Main implementation end before this report | `6e8910e0d143ce8cbfaa536a219f02cc69806a2c` |
| Main report commit | The commit containing this report; resolve with `git log -1 --format=%H -- docs/atlas-deep-space/reports/candidate-s-r1-execution-report.md` after checkout. |
| Surface worktree | `D:\Desktop\Evans-Website-atlas-surface-assets` |
| Surface branch | `codex/atlas-surface-assets` |
| Surface start commit | `79a6b391ffd77050d704007fc1e592869eade0f8` |
| Surface end commit | `c557f9b837129fc71ad5c002af3e2f35fd626387` |
| Website release worktree | `D:\Desktop\Evan's Website`, `master`, not modified |
| Push / pull request | None / none |

The main worktree has no tracked change before this report, but retains the
user-owned untracked draft
`docs/atlas-deep-space/amendments/2026-07-31-space-first-delivery.md`. It was
not read as authority, staged, edited, or removed. The Surface worktree is
clean. The website release worktree's unrelated modifications and untracked
files were preserved.

## Ownership

| Worktree | Owned work |
| --- | --- |
| `codex/atlas` | Scene/route boundary, semantic state, input, flight/navigation math, lifecycle/host/HUD contracts, automated verification, tests, and current documentation |
| `codex/atlas-surface-assets` | Surface builder pins, SPZ/RAD production scripts, isolated conversion smoke evidence, and builder tests |
| `master` release worktree | No Atlas edits, commits, resets, merges, or cleanup |

Real Surface source, PLY/SPZ/RAD, GLB/KTX2, collider, navmesh, manifests,
alignment evidence, and review captures remain owned by
`codex/atlas-surface-assets`. They have not been integrated into the main
branch because no reviewed asset handoff exists.

## Commits

Main branch commits after the named baseline:

1. `5cb61e4 feat(atlas): make asset toolchain portable and reproducible`
2. `f01a5c8 docs(atlas): record approved Space visual review`
3. `db7a096 feat(atlas): add renderer-neutral runtime lifecycle core`
4. `7af5fe0 fix(atlas): bind Space review to exact evidence`
5. `6625a28 feat(atlas): define renderer-neutral flight forces`
6. `2f1b0e4 feat(atlas): normalize renderer-neutral flight input`
7. `a07e929 docs(atlas): separate neutral foundations from renderer lock`
8. `a024758 feat(atlas): add renderer-neutral autopilot state`
9. `519446c feat(atlas): persist safe semantic Space sessions`
10. `c2b40a7 fix(atlas): serialize reentrant runtime cleanup`
11. `b702e73 fix(atlas): type Space session descriptors`
12. `de79240 feat(atlas): add renderer-neutral camera targets`
13. `ec9daf6 feat(atlas): add renderer-neutral flight orchestration`
14. `698eaaa feat(atlas): connect renderer-neutral Space host`
15. `75df9fc feat(atlas): add route-local flight input lifecycle`
16. `69e84ee fix(atlas): align canonical frame phases`
17. `83ff776 feat(atlas): define renderer-neutral facade contracts`
18. `873f649 feat(atlas): probe browser compatibility safely`
19. `b153a75 feat(atlas): add renderer-neutral residency contracts`
20. `5efe544 fix(atlas): enforce residency admission invariants`
21. `7d0a8fc feat(atlas): orchestrate semantic Space navigation`
22. `1490e41 feat(atlas): persist safe Space sessions`
23. `6e8910e fix(atlas): contain navigation publication failures`
24. `docs(atlas): record partial Candidate S execution state` — this report
    commit.

`f01a5c8` is retained as historical fact. `7af5fe0` correctly made the live
Space approval pending after binding the review to the current exact evidence
set; the earlier named approval cannot silently approve changed evidence.

Surface branch commits after the same baseline:

1. `2ffdcb3 feat(atlas): make asset toolchain portable and reproducible`
2. `c557f9b build(atlas): pin Surface conversion toolchain`

## Baseline defect and portable-toolchain repair

### Reproduced failure

The root suite previously failed
`tests/atlasRendererAssetStateMachine.test.ts` at
`Asset verifier exports the reusable practical predicate`. The ignored
`output/atlas-renderer-decision/asset-toolchain.json` named Blender, toktx, and
glTF Transform executables under a deleted legacy renderer Gate checkout. A
clean checkout therefore failed with a fixed-tool identity/version/SHA error
even when the repository contents were correct.

### Root cause

Machine-specific absolute executable paths had been captured as evidence and
later treated as the tool identity. The earlier predicate also lacked a
complete trusted-pin boundary and did not bind reproducibility evidence to all
current source inputs and tool executables.

### Implemented design

- Canonical tool descriptors live in trusted repository code and include
  locator, distribution SHA-256, executable or entrypoint SHA-256, version,
  and permitted version-command form.
- Evidence stores repository-relative or provisioned-tool-root locators rather
  than a deleted checkout path.
- Canonical identity and hashes are validated before any version command is
  executed.
- Missing tools produce actionable provisioning errors. Existing but polluted
  installations are rejected or rebuilt from verified distributions.
- glTF Transform uses a committed lock contract; offline provisioning reports
  its cache prerequisite rather than pretending the top-level archive contains
  all transitive packages.
- `fileURLToPath` replaces URL-path string surgery, so checkout paths containing
  spaces do not retain `%20`.
- Reproducibility evidence v3 binds 22 source/producer inputs, four tool
  identities, and ten output artifacts. Stale input or tool evidence fails.
- Generator and verifier tests use temporary fixtures and negative
  non-execution cases without weakening the production predicate.

The repaired source Blend uses relative image paths. Active scripts, manifests,
and generated evidence contain no dependency on the deleted gate worktree.
One unchanged dated historical report still names that old location as the
worktree that actually existed during its historical run. It is preserved
because rewriting historical evidence would be false; it is not an active
locator or dependency.

## Space assets and visual review

### Automated evidence

| Evidence | Current SHA-256 |
| --- | --- |
| Gate R0 capabilities | `ae3c5c93b864955d8f2510e7ee7fac040865c7a911ab72afcfe0f4394d189372` |
| Capture manifest (33 PNGs) | `51067fd8e60443dd19c696996d154d7f1e3d0f8d2973053755fdcc8ff19c054f` |
| Portable toolchain | `8aefcd5017bb08e44de4e7d2aa697f281a8be9a54f0a1fc7f314f18fcb0e0db5` |
| Reproducibility v3 | `7f0e32131b481417180d78c38bb6e49932489f0ec82ed70a83bba6d46886d2c9` |
| Committed Asset Readiness manifest | `44e7f491db0ed77070e547d190e8b1809f243029030f5fcd1040856f8c38b308` |

Ten Space assets match their current source/output hashes and byte counts.
Their two recorded rebuilds have stable whole-file hashes. All 33 PNGs decode,
match the current capture manifest, and have no missing or extra capture.
The automated verifier confirms 351/351 checks and reports
`automated-evidence-valid-combined-gate-blocked`.

### Agent visual observations

- Ship identity and PBR/emissive layers remain legible across eight turntable
  directions.
- The station reads as a central hub with a double-ring silhouette at distance.
- Coarse, intermediate, and final views preserve identity and show meaningful
  refinement; macro and material close-ups are readable.
- The required true-black views have exact opaque black corners.
- 32/33 images have exact opaque black corners. The one exception is the
  collider-overlay frame, where the pink debug wireframe itself reaches the
  right/bottom edge; it is not a corrupted black background.
- Collider/mesh alignment is readable, and the final presentation frames do
  not contain the debug overlay.

Contact sheets for user review:

- `D:\Desktop\Evans-Website-atlas\output\atlas-renderer-decision\space-review-contact-sheets\ship-contact.png`
- `D:\Desktop\Evans-Website-atlas\output\atlas-renderer-decision\space-review-contact-sheets\station-turntable-contact.png`
- `D:\Desktop\Evans-Website-atlas\output\atlas-renderer-decision\space-review-contact-sheets\station-review-contact.png`

These observations do not replace human approval. Current Space human review:
**pending**.

The ignored local file
`output/atlas-renderer-decision/space-approval.json` still contains the obsolete
2026-07-31 `approved: true` output. No verifier or tracked evidence consumes
it; the current authoritative v3 manifest and review document say
`approved: false` / `pending`. It is intentionally excluded from the review
links and must not be treated as current approval.

## Surface production assets

No approved `ai-research-landing-basin` design/capture source exists. Therefore
all required production-intent outputs and hashes are honestly absent:

| # | Required output | Status | SHA-256 |
| ---: | --- | --- | --- |
| 1 | Design source Blend | MISSING | — |
| 2 | Capture source and hashed capture manifest | MISSING | — |
| 3 | Source PLY | MISSING | — |
| 4 | SPZ | MISSING | — |
| 5 | Paged RAD | MISSING | — |
| 6 | Gameplay PBR GLB | MISSING | — |
| 7 | Closed collider GLB | MISSING | — |
| 8 | Connected navmesh GLB | MISSING | — |
| 9 | Gameplay KTX2/materials | MISSING | — |
| 10 | Region manifest | MISSING | — |
| 11 | Planet-local coordinate frame, spawn, research beacon, and return beacon | MISSING | — |
| 12 | Interaction proxy | MISSING | — |
| 13 | Persistent mesh access-gate/world-state mechanism | MISSING | — |
| 14 | Blocked/open route evidence | MISSING | — |
| 15 | Ground/slope/step/wall/beacon/proxy/mechanism alignment checkpoints | MISSING | — |
| 16 | Offline final review captures and overlays | MISSING | — |

The Surface branch does contain production tooling, not production assets:

- Spark repository tag `v2.1.0`;
- Spark commit `f22236f95fdd8078f0c12e3aab479523d401daf6`;
- Cargo.lock SHA-256
  `2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9`;
- Rust `1.88.0-x86_64-pc-windows-msvc` and `cargo +1.88.0 --locked`;
- clean exact clone with `core.autocrlf=false` and `core.fsmonitor=false`;
- isolated per-run Cargo target, source/tool TOCTOU checks, atomic output and
  evidence replacement, output/evidence collision guards, and cleanup checks;
- real SPZ and RAD builder smoke executions.

Smoke evidence is permanently labelled
`verified-builder-smoke-only-ineligible-for-asset-readiness`. RAD timing
metadata means no whole-file-stability claim is made for the smoke. No public
demo, R0 probe, fixture, or smoke output was promoted.

Surface human review: **pending; no reviewable production package exists**.

## Renderer-neutral Deep Space foundation

The document-order conflict was resolved by separating neutral foundations
from production renderer selection. Implemented before the decision:

- versioned launch intents, entity IDs, semantic snapshots, and immutable
  bridge values;
- fixed ordered phases:
  `input -> flight -> pre-physics -> physics -> sync -> navigation -> camera -> effects -> render`;
- keyboard/mouse input ownership, pointer-lock single-flight, focus filtering,
  reduced-motion compatibility, and deterministic disposal;
- pure flight-force and camera math plus a narrow injected physics port;
- semantic target selection, manual takeover, course-hold/autopilot state,
  navigation snapshots, and safe session serialization/storage;
- lifecycle initialization/start/cancel/dispose, reentrant single-flight
  cleanup, late-publication rejection, retry/return ordering, and hard-reload
  fail-closed recovery when cleanup cannot be proven;
- compatibility probing without attaching a canvas;
- renderer-neutral facade, loss, resource-page, residency, and logical
  ownership contracts;
- route/HUD host boundaries with explicit loading/error/compatibility states.

Production isolation remains intact: Space source imports no Spark; Orbit
source imports neither Spark nor Rapier. The root lockfile has a transitive
Rapier package, but that is not a production Orbit/Space source import.

Important limitations:

- `KnowledgeSpacePage` still defaults to `runtimeFactory = null`.
- No production renderer backend or backend literal is selected.
- No real canvas, WebGPU/WebGL runtime, mesh/KTX2 streaming adapter, Rapier
  world, navmesh, or Surface Spark runtime is connected.
- Semantic autopilot state has no signed yaw/pitch/thrust guidance vector and
  is not automatic flight.
- The sessionStorage adapter is not wired to an authoritative
  fresh-launch/refresh/surface-return entry policy.
- Ownership/residency proofs are logical contract tests, not measured browser
  canvas/GPU overlap evidence.

Accordingly, this work is not described as Candidate S or final architecture.

## Candidate S status

**NOT IMPLEMENTED / NOT RUNNABLE.**

The renderer-spike candidate intended for later evidence collection, without
selecting a production architecture, is:

- Space candidate: WebGPU with Atlas-owned mesh/geometry/KTX2 streaming;
- Surface candidate: an independent WebGL2 runtime with pinned Spark
  `v2.1.0` for 3DGS environment visuals;
- gameplay authority: glTF/PBR mesh plus Rapier, navmesh, collider, and
  interaction proxies; splats do not provide precise physics topology;
- lifecycle: separate Orbit, Space, and Surface runtimes, passing only
  versioned semantic intent, entity IDs, return anchors, and world state.

This arrangement is an evaluation target only. It has not been integrated,
measured, or accepted as the production renderer decision.

There is no genuine Orbit -> movable Space -> real Surface -> first-person
walk/run -> proxy interaction -> persistent access-gate change -> newly
traversable path -> return loop. None of the following has been claimed:
production Space movement, Surface pointer-lock gameplay, proxy-authoritative
collision, persistent mesh world-state activation, route traversal, or
real-runtime leak freedom.

Candidate S cannot be completed honestly before the 16 aligned real Surface
outputs exist and pass automated plus user review.

## Reference-PC R1

R1 was not started because its candidate and real Surface prerequisite do not
exist.

### Reference PC profile

OS/version, CPU, GPU/adapter, GPU driver, RAM, display resolution, DPR, power
mode, Chromium name/version, WebGPU, WebGL2, and keyboard/mouse/pointer-lock
profile: **NOT CAPTURED FOR R1**.

No field was inferred or fabricated from the developer machine.

### Routes and recovery

The fixed 75-second Space route, fixed 90-second Surface route, slow/current
network runs, cancellation, rapid turn, context loss/recovery, exit/re-entry,
five Space/Surface lifecycle loops, reduced motion, and the 20-minute soak:
**NOT RUN**.

### Metrics

| Contract metric | Actual R1 result |
| --- | --- |
| One canvas maximum | NOT MEASURED |
| GPU runtime overlap count = 0 | NOT MEASURED |
| Recovery <= 5 s | NOT MEASURED |
| Late-soak CPU/GPU growth <= 5% | NOT MEASURED |
| Proxy/source alignment error <= 0.10 m | NOT MEASURED |
| Intended activation success = 100% | NOT MEASURED |
| False activation = 0 | NOT MEASURED |
| Duplicate transition = 0 | NOT MEASURED |
| Interaction acknowledgement p95 <= 100 ms | NOT MEASURED |
| Fall-through = 0 | NOT MEASURED |
| Unintended boundary escape = 0 | NOT MEASURED |
| Hard-stuck interval over 500 ms = 0 | NOT MEASURED |
| Unexplained position jump over 0.75 m = 0 | NOT MEASURED |
| Rapid-turn blank rendered frame = 0 | NOT MEASURED |

Unit and mock lifecycle tests are not substituted for these values.

## Renderer decision

Renderer decision: **missing and not yet requested**.

R0 evidence is valid, but Asset Readiness still lacks current Space human
approval, all real Surface assets, and Surface human approval. Candidate S and
R1 are absent. Therefore no decision package is mature, and no
`renderer-decision.json` has been created. No password, signature, nonce, trust
root, signed receipt, or multi-person approval mechanism was introduced.

## Verification ledger

The following are current acceptance results. Expected nonzero gates are
reported as blockers, not test failures hidden by fabricated files.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm ci` | 0 | 708 locked packages installed; npm audit reported 15 dependency findings (1 low, 8 moderate, 6 high) |
| `npm --prefix spikes/atlas-renderer-decision ci` | 0 | 81 locked packages installed; npm audit reported 5 dependency findings (2 moderate, 3 high) |
| pre-fix `node --test tests/atlasRendererAssetStateMachine.test.ts` | 1 | reproduced `Asset verifier exports the reusable practical predicate` failure |
| final `node --test tests/atlasRendererAssetStateMachine.test.ts tests/atlasRendererAssetSourcePortability.test.ts tests/atlasRendererPortableToolchain.test.ts` | 0 | 13/13 portable-toolchain tests passed |
| `npm test` | 0 | 444/444 passed |
| `npm run lint` | 0 | zero errors/warnings |
| `npm run build` | 1 | one concurrent invocation correctly refused because another Next build held the lock |
| `npm run build` (sequential rerun) | 0 | compiled, TypeScript complete, 265/265 static pages |
| `npm --prefix spikes/atlas-renderer-decision test` | 0 | 33/33 passed |
| `npm --prefix spikes/atlas-renderer-decision run build` | 0 | TypeScript + Vite build passed |
| `node scripts/verify-atlas-renderer-r0.mjs --mode evidence` | 0 | evidence valid; 4 confirmed and 9 unsupported capabilities retained |
| `node scripts/verify-atlas-renderer-assets.mjs --mode automated` | 0 | 351 confirmed checks, 10 Space assets |
| `node scripts/verify-atlas-renderer-assets.mjs --mode gate` | 1 | `space-human-approval`, `surface-final-assets`, `surface-human-approval` |
| `node scripts/verify-atlas-renderer-r1.mjs` | 1 | `gate-r1-summary-missing` |
| `node scripts/verify-atlas-renderer-decision.mjs` | 1 | `renderer-decision-missing` |
| `node --test tests/atlasSurfaceBuilderPins.test.ts` (Surface branch) | 0 | 15/15 passed |
| `npx eslint .\spikes\atlas-renderer-decision\scripts\surface-builder-pins.mjs .\spikes\atlas-renderer-decision\scripts\build-atlas-surface-spz.mjs .\spikes\atlas-renderer-decision\scripts\verify-atlas-surface-builders.mjs .\tests\atlasSurfaceBuilderPins.test.ts --max-warnings=0` | 0 | no findings |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\spikes\atlas-renderer-decision\scripts\prepare-atlas-spark-builder.ps1 -ValidateOnly` | 0 | exact Spark/Git/Cargo lock/Rust pins confirmed |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\spikes\atlas-renderer-decision\scripts\build-atlas-surface-rad.ps1 -Source spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply -Output spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.rad -Evidence spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.rad.evidence.json` | 0 | real isolated RAD builder smoke completed in 4m08s |
| `node .\spikes\atlas-renderer-decision\scripts\build-atlas-surface-spz.mjs --source spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply --output spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.spz --evidence spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.spz.evidence.json` | 0 | real SPZ builder smoke completed |
| `node .\spikes\atlas-renderer-decision\scripts\verify-atlas-surface-builders.mjs --evidence spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.rad.evidence.json --evidence spikes/atlas-renderer-decision/output/atlas-surface-builder-smoke/probe-source.spz.evidence.json` | 0 | two evidence files confirmed as smoke-only and Asset Readiness-ineligible |
| `git diff --check` (main) | 0 | no whitespace errors before report |
| `git diff --check` (Surface) | 0 | no whitespace errors |

The concurrent build lock was an execution-orchestration collision, not a
source defect; a fresh sequential rerun completed successfully.
The npm audit findings are recorded here but were not automatically rewritten
with `npm audit fix`: dependency upgrades, especially breaking upgrades, are a
separate change requiring their own compatibility review.

## Lifecycle and cleanup result

Renderer-neutral lifecycle tests cover single-flight init/start, cancel and
idempotent dispose, adapter/mount cleanup ordering, stale-generation rejection,
listener failure, reentrant cleanup, retry/return races, pointer-lock release,
and cleanup-poison hard reload. They pass within the 444-test root suite.

Real Candidate S canvas, Worker, renderer, physics-world, event-listener, and
GPU-runtime cleanup: **NOT MEASURED**. The R1 lifecycle trace and soak ledger do
not exist.

## Remaining blockers and required user input

1. **Space review:** the exact 33-capture package is technically valid but
   awaits the user's `approved` or itemized revision request.
2. **Surface source:** 现在缺少经过批准的 AI Research landing-basin
   设计/采集源。The user must either approve autonomous creation of a
   production-intent source from the existing specification or supply the
   desired design/capture/scan/reference source.
3. **Surface human review:** cannot begin before all 16 real outputs and
   overlays exist.
4. **Candidate S and R1:** depend on the reviewed Surface handoff and must use
   real browser/runtime evidence.
5. **Renderer decision:** depends on R0, both human reviews, real Candidate S,
   and passing R1.

## Deep Space orbital-planet review addendum — 2026-08-12

This addendum records a later candidate-only visual checkpoint; it does not
change the earlier `PARTIALLY_COMPLETE` conclusion or fabricate R1 evidence.

- The strict-WebGPU spike now renders a 6,371km-radius planet from a pinned
  NASA-derived 8192x4096 surface map and independent 4096x2048 cloud map.
- It adds deterministic axial/differential rotation, an atmospheric limb,
  four distance bands, a 618km orbital hold, and a dedicated horizon camera.
- OpenAI image generation supplied the original composition/color keyframe.
  Its low-resolution texture experiments were rejected by real-browser review
  and are not shipped as runtime maps.
- The real Chrome review package is under
  `docs/atlas-deep-space/evidence/planet-art-direction/`: full globe plus two
  orbital-horizon PNGs, matching runtime JSON, and a summary. The run reported
  strict `webgpu`, one canvas, zero captured errors, and real position movement
  over twelve seconds.
- A follow-up real-browser inspection rejected the first near-orbit atmosphere
  as too dark and thick and exposed depth fragmentation between planetary
  shells. The final package enables logarithmic depth for the planetary camera
  and uses a 48km horizon-only additive Fresnel limb. The evidence PNGs and
  runtime JSON were regenerated only after both defects were removed.
- Exact texture rebuilds reproduced SHA-256
  `03c6470c94aad7ca9cf10494dc25597ccecce2c7db345ff6815ca46d77e9a6f7`
  and `f8cdb6ba9b5172fb1251997f33c2f7a0fb2ff88af62e641a19b66e4b2943201a`.
- Fresh verification: root **458/458**, renderer spike **162/162**, root lint
  exit 0, root production build exit 0 with **265/265** pages, renderer spike
  build exit 0, and `git diff --check` exit 0.

User approval of this exact planet package remains pending. The current scout
is still below the requested Bruno-level hero-vehicle art standard and is not
approved by this checkpoint. Candidate S, Surface, R1/soak, and the renderer
decision remain incomplete.

## Deep Space planet-lighting correction addendum — 2026-08-12

This later candidate-only addendum records the response to the user's finding
that the planet still looked artificially lit. It does not change the report's
`PARTIALLY_COMPLETE` result or create missing Candidate S/R1 evidence.

- Root cause: the daylight-derived albedo was also receiving vehicle ambient
  and hemisphere fill; clouds were effectively unlit; the surface retained a
  global emissive contribution; and night-side atmosphere visibility was too
  high. The defect was therefore a lighting architecture problem, not a request
  for a sharper texture.
- Correction: surface, close terrain, and rough PBR clouds now consume an
  explicit planet-owned off-axis directional sun through their TSL light node.
  The vehicle lights remain on their existing scene path but cannot contribute
  to those planet materials.
- Night floors are bounded to 0.8% albedo, 6% cloud visibility, and 8%
  atmospheric visibility. A separate 24km aerial-haze shell provides broad
  close-orbit scattering; the 48km outer limb is weaker and daylight weighted.
- Real-browser review iterated through five capture directories. Intermediate
  frames were rejected rather than promoted. The current v2 package under
  `evidence/planet-art-direction/` came from the final real Chrome route and
  preserves v1 for comparison.
- That run reported strict `webgpu`, one canvas, zero captured errors,
  `near-orbit-hold`, 617733.32m surface altitude, and real simulated movement
  over the twelve-second horizon pair.
- Fresh verification: root **458/458**, renderer spike **163/163**, focused
  planet/ship/view/runtime **58/58**, root lint exit 0, both production builds
  exit 0, Next generated **265/265** pages, isolation scan found no forbidden
  candidate dependency, and `git diff --check` exited 0.

The user replied `approve` to the lighting-corrected v2 images on 2026-08-12.
This records planet-lighting visual-direction approval only. It does not make
the Earth-derived candidate an original production planet, approve Space Asset
Readiness, select a renderer, or raise the temporary scout to the requested
Bruno-level authored art. The next user-directed slice is the latter vehicle
quality gap.

## Deep Space Bruno-standard direction addendum — 2026-08-13

This candidate-only addendum records implementation after the user authorized
continued work toward the Bruno-level art bar. The authorization is a direction
approval, not acceptance of the current vehicle and not the renderer decision.

- Hero source: CC0 `4060.b Spaceship` by thecali, via Benedikt Bitterli's PBR
  conversion; the exact source archive, license, URL, bytes, and SHA-256 are
  committed. Bruno Simon's public work remains a benchmark only and was not
  copied.
- Candidate artifact: 86 meshes, 9 materials, 341020 vertices, pale
  retrofuturist materials, bubble canopy, radial propulsion, mechanical detail,
  articulated airbrakes/gimbals/sensor/reactor, and separate thrust/boost/RCS
  effects. GLB SHA-256:
  `f18b902a56a37f83bcbfe1e7b92184b189fff0493fde8c6630e03f45c4896694`.
- Planet presentation: isolated oblique-star lighting, dark night side,
  restrained limb scattering, independent clouds/ocean response, axial and
  differential rotation, complete-globe framing, and a canopy-side orbital
  camera.
- Controls: real Chrome/WebGPU replay validated pointer lock, W thrust, Shift
  boost/large-engine animation, Ctrl descent, X brake/airbrakes, and correctly
  signed left/right mouse steering. Direction reversal crossed zero in 120ms.
- Lifecycle observation for these bounded replays: one canvas and zero captured
  console/page errors. This is not the missing R1 lifecycle/soak ledger.
- Fresh gates: root 458/458, spike 163/163, lint exit 0, both builds exit 0,
  production isolation 4/4, and diff/dependency scans clean.
- Commits: `84fc8d9`, `640adc0`, `34f89c2`.

The new candidate is materially stronger and ready for another user visual
review. It is not self-certified as Bruno parity. Candidate S, real Surface,
R1/soak, both formal asset reviews, and the renderer decision remain absent;
the report status therefore remains `PARTIALLY_COMPLETE`.

## Cinematic Deep Space art execution addendum — 2026-08-24

This addendum records the resumed Deep Space-only art pass from start commit
`81f3aef212bd7d2fe097eb5a0d846c873bcb4e0a` through implementation end commit
`44b09f825784644eb541556668d2f40c58eb7610`. Execution closed at
`2026-08-24T04:40:02-04:00`. It does not alter the report's earlier
`PARTIALLY_COMPLETE` result.

New commits:

- `f604924 feat(atlas): build Bruno-derived orbital research skiff`
- `6b9a0cf feat(atlas): add cinematic rotating planet lighting`
- `44b09f8 fix(atlas): tighten cinematic chase framing`

### Asset and runtime result

- Replaced the rejected temporary/CC0-spaceship direction with an attributed
  derivative of Bruno Simon's MIT Folio 2025 vehicle. Exact upstream identity:
  `default.glb` 237616 bytes / SHA-256
  `912c44cd353181a27a99e0267183c871dcf8756abbc3fa9a120d3e6b400b1a5d`;
  `VisualVehicle.js` 19226 bytes / SHA-256
  `5eb8e7319370adb35dc90de4b285209f9de27eaf775e685686efb629be2d6ff8`.
- The Atlas derivative is 61 meshes / 11 materials / 23449 vertices, bounded
  at 3.198m × 1.65m × 0.9m. It retains the mother hull, energy cells, palette
  topology, and wheel-guard fairings while replacing road-wheel behavior with
  four hover/attitude pods and a large aft propulsion system.
- Coordinate-frame investigation found that Blender's imported chassis used
  quaternion mode, so the earlier `rotation_euler` assignment was inert. The
  final builder preserves the Bruno source frame and rotates only a separate
  Atlas logical Y-up authoring frame. The manifest and runtime both bind +X
  forward, +Y up, and -X exhaust.
- Runtime motion now includes four-pod articulation, sequenced retained energy
  cells, a gimballed propulsion cluster, braking surfaces, sensor focus, and a
  Boost state in which the large central engine becomes dominant while the
  four auxiliary plumes recede.
- Added an 8192×4096 NASA Black Marble night-emission derivative, stricter
  night masking, unflipped geometry-normal atmospheric sunlight, differential
  cloud/surface rotation, and an explicit 3.2× presentation-time rotation
  scale. Rejected double-shell captures were not promoted.
- Tightened the chase camera while preserving the renderer-neutral 44° minimum
  FOV contract: shoulder `-21m`, subject `-8m`, base distance `17m`, height
  `5.5m`, maximum FOV `54°`.

### Real browser evidence

`node scripts/capture-candidate-planet-review.mjs http://127.0.0.1:5174/deep-space/ output/web-game/cinematic-deep-space-final-candidate`
exited 0. The summary reports strict WebGPU, one canvas, zero captured errors,
`near-orbit-hold`, 617733.3202m altitude, 28.6333m/s final speed, and actual
position change across the 12-second horizon pair. Evidence identities:

- summary: 673 bytes / SHA-256
  `bdc6370e88cb689e919d27d28c7863ed55b65f21fcb9bb516fa5072c29ec2ceb`;
- full globe PNG: 334485 bytes / SHA-256
  `d709ab595ec0ce4e5f4ce87c19312792ebe41620f28ea9070c957be5ab17d531`;
- near-orbit PNG: 310384 bytes / SHA-256
  `37a4139469cd88c0ee4d3cda8407a83a3291d85ad9a22038b9a0a2230fea0138`.

`node scripts/capture-candidate-vehicle-controls.mjs http://127.0.0.1:5174/deep-space/ output/web-game/cinematic-vehicle-controls-final`
exited 0. It measured W `1`, Shift `1`, Ctrl `-0.1125866`, X `1`, airbrake
`0.9992846`, mouse yaw `+0.1708876 / -0.1604372`, and 120ms reversal, with one
canvas and no captured browser errors. Summary identity: 594 bytes / SHA-256
`ee4662634fe2aa2d7ed7636b8b7f2fb3987240c181eee598d729004991e762bc`.

### Final command ledger

| Command | Exit/result |
| --- | --- |
| `npm test` | 0; 458/458 root tests passed |
| `npm run lint` | 0; zero warnings/errors |
| `npm run build` | 0; Next production build completed |
| `npm --prefix spikes/atlas-renderer-decision test` | 0; 164/164 passed |
| `npm --prefix spikes/atlas-renderer-decision run build` | 0 |
| `node --test tests/atlasRendererProductionIsolation.test.ts` | 0; 4/4 passed |
| `node scripts/verify-atlas-renderer-r0.mjs --mode evidence` | 0; evaluated; unsupported capabilities preserved |
| `node scripts/verify-atlas-renderer-assets.mjs --mode automated` | 0; 351 checks / 10 assets; combined gate blocked |
| `node scripts/verify-atlas-renderer-r1.mjs` | 1; `gate-r1-summary-missing` |
| `node scripts/verify-atlas-renderer-decision.mjs` | 1; `renderer-decision-missing` |
| `git diff --check` | 0 |

One intermediate root build returned nonzero because an earlier concurrent
Next build still held the build lock; after that process completed, the exact
root build command was rerun independently and exited 0. One intermediate
isolation command used the wrong filename and was not counted; the correct
command above was rerun and passed 4/4.

### Honest boundary

The user approval authorized pursuit of the Bruno/cinematic direction. It is
not recorded as final approval of this exact asset/capture set. “Cinematic” is
an art-direction and real-time presentation target, not a measured claim of
offline feature-film rendering parity. The production renderer remains
unselected; the production Space route remains unconfigured; real Surface,
Candidate S completion, reference-PC R1/soak, both formal human reviews, and
the plain renderer decision are still missing. Final status remains
`PARTIALLY_COMPLETE`.

## Final working-tree statement

- Main tracked tree was clean before this report; only the user-owned untracked
  amendment remained and was preserved.
- Surface worktree was clean at `c557f9b`.
- Website `master` worktree was not modified.
- No push and no pull request were performed.
- This checkpoint cannot be labelled `COMPLETE` because real assets, two
  human reviews, Candidate S, R1/soak, and the user renderer decision are still
  missing.

## 2026-08-24 current worktree statement

The historical statement above records its earlier checkpoint and is not
rewritten. At the close of the cinematic Deep Space addendum:

- `D:\Desktop\Evans-Website-atlas` is based on implementation head `566c832`;
  resolve the self-referential report commit with
  `git log -1 --format=%H -- docs/atlas-deep-space/reports/candidate-s-r1-execution-report.md`.
  It has no unrelated tracked diff; the pre-existing untracked
  `docs/atlas-deep-space/amendments/` directory remains preserved and was not
  committed.
- `D:\Desktop\Evans-Website-atlas-surface-assets` is at `03f45e26` and contains
  separate in-progress Surface semantic-verifier changes. This Deep Space pass
  did not edit, clean, stage, or commit them.
- `D:\Desktop\Evan's Website` remains on `master` at `8cd2f893`; its user-owned
  `package.json` modification and untracked review/growth/video files remain
  preserved. This pass did not modify that worktree.
- No push and no pull request were performed.

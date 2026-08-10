# Atlas progress register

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

# Atlas Deep-Space Status

> **Canonicalization note — 2026-07-28.** This document's dated integration
> evidence below remains an immutable historical record. The active Atlas
> scene-and-interaction branch is now `codex/atlas`, rebased onto the current
> `master` at this transition. Read `PROGRESS.md` for the live branch model,
> current verification status, and the separate Surface-asset handoff.

**Repository state rechecked:** 2026-07-22

**Last integrated verification:** 2026-07-22

## Current integrated reality

- Active integration branch: `codex/atlas-phase-ab-integration`, created from
  `f6e70abc3ae0015f70aaa1e79fc65775f458e38f` in the independent worktree
  `D:\Desktop\Evans-Website-atlas-phase-ab-integration`.
- Phase A was merged from
  `8750f3e180742ec630bdbac45a96e17afaf9d094`; the three Phase B commits were
  then cherry-picked in their original order. The deprecated
  `codex/atlas-gate-r0` branch was not merged.
- Final integrated regression before the status/report commit: root tests
  **215/215**, renderer targeted tests **41/41**, spike tests **33/33**, root
  lint **0 warnings / 0 errors**, root build **254/254 generated pages**, spike
  build passed, and the production Chromium Orbit-to-Space seam passed.
- The single renderer evidence root is
  `docs/atlas-deep-space/evidence/renderer-decision/`. No current verifier
  depends on the deprecated `docs/atlas-renderer-decision/` path.

## Plan 00 — integrated

- Phase A status: **COMPLETE and integrated**.
- `/knowledge` now emits versioned explore and targeted `LaunchIntent` URLs,
  releases the Orbit canvas before navigation, and mounts an independent
  `/knowledge/space` route.
- Real Chromium desktop verification passed Enter Galaxy, AI Research targeted
  launch, a second targeted launch (`rag`), invalid-target recovery, return to
  Orbit, reduced motion, three repeated enter/exit cycles, canvas/listener/timer
  cleanup, and zero console errors.
- `/knowledge/space` is still a true-black route shell. It is **not** the
  production flight, physics, navigation, streaming, or renderer runtime.

## Renderer proof ledger

### R0 — integrated and verified

- Status: `evaluated`.
- Result: **4 confirmed / 9 unsupported**.
- Confirmed: camera/foveation priority, global `maxPagedSplats`, disposal, and
  reinitialization.
- Unsupported Spark facts remain unsupported: target/velocity prefetch,
  reprioritization, stale-request cancellation, and exact requested/decoded/
  resident/evicted page telemetry. Integration does not promote them into
  supported capabilities.
- The integration run regenerated the raw request ledger and rebound the R0
  and Asset Readiness hashes; the evidence verifier passed with every cleanup
  flag true.

### PC scope contract — integrated and verified

- The active dependency graph is PC only: one named reference PC, primary
  Chromium desktop, keyboard/mouse/pointer lock, WebGPU Space, WebGL2/Spark
  Surface, and reduced motion.
- Mobile/touch, real-device mobile evidence, mobile 30 FPS, mobile resource
  budgets, and desktop/mobile parity do not block R1 or the renderer decision.
- `verify-atlas-real-mobile-evidence.mjs` remains a dormant standalone future
  re-entry tool and is not an R1 or decision dependency.

### Space Asset Readiness — automated passed; human review approved 2026-07-31

- Automated verifier: **323 checks passed**.
- Real Space asset set: **10 assets**.
- Reproducibility: **10/10 whole-file hashes stable** across rebuild A,
  rebuild B, and committed outputs.
- Offline review inputs: **33 regenerated captures**.
- Human Bruno-level review: **approved** by `DrPei12` on
  `2026-07-31T02:32:37Z`, recorded in
  `asset-readiness-space-review.md` and bound into `asset-readiness.json`.
  Combined Asset Readiness remains `blocked` on the Surface subset alone
  (`surface-final-assets`, `surface-human-approval`).

### Surface Asset Readiness — BLOCKED

- All **16** required final Surface items remain honestly missing, including
  the real design/capture source, PLY/SPZ/RAD, gameplay GLB/KTX2, collider,
  navmesh, coordinate anchors, interaction proxy, access-gate mechanism,
  blocked/open route proof, alignment checkpoints, and review captures.
- No placeholder, probe asset, empty file, fake Surface asset, or fabricated
  human approval was created.
- The active Surface contract is
  `ai-research-landing-basin-first-person-v2`.

### Candidate S — INCOMPLETE

- Candidate S contracts, schemas, PC metadata validation, raw evidence
  derivation, movement/interaction/alignment rules, lifecycle checks, and
  verifiers are integrated and tested.
- A complete runnable Space + Surface Candidate S runtime does not exist.
- No real Candidate S reference-PC route, recovery run, repeated lifecycle,
  reduced-motion run, or 20-minute soak has been run.

### R1 — BLOCKED

- Verifier result: exit `1`, exact blocker `gate-r1-summary-missing`.
- This is the expected honest state because the real Surface assets and
  Candidate S run do not exist. No fake `gate-r1-summary.json` was created.

### Renderer decision — NOT READY

- Verifier result: exit `1`, exact blocker `renderer-decision-missing`.
- No renderer has been selected, and the user should not be asked to make the
  renderer decision until Asset Readiness, both human reviews, and real R1 pass.
- After those prerequisites pass, one ordinary user decision in
  `renderer-decision.json` is sufficient; no signing or approval ceremony is
  allowed.

## Plans 01–05

- Status: **not started**.
- Plan 01 remains blocked by the renderer decision. Completing Plan 00 does
  not authorize starting Plan 01.
- Plans 02–05 remain sequentially downstream of Plan 01 and their documented
  prerequisites.

## Current next action

1. ~~The user reviews the Space asset screenshots and records an ordinary
   visual result.~~ Done 2026-07-31: `approved`.
2. Provide or approve the real AI Research landing-basin capture/design source.
3. Produce the 16 real Surface asset/evidence items from that source.
4. Complete ordinary Surface human visual/playability review.
5. Implement and run the complete Candidate S runtime.
6. Run reference-PC R1, including the fixed routes, lifecycle/recovery checks,
   raw movement/interaction/alignment ledgers, and 20-minute soak.
7. Only after R1 passes, request one ordinary renderer decision from the user.

## Permanent process boundary

Atlas is a personal playable knowledge base. Do not add passwords, key pairs,
Ed25519, signed receipts, nonce/challenge flows, trust roots, fingerprints,
replay ledgers, cryptographic provenance, Capability Exception approval
chains, cascaded context hashes, or multiple approval artifacts. Ordinary file
hashes, schemas, raw traces, screenshots, tests, and direct human review remain
appropriate because they verify observable product behavior.

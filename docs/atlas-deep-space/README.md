# Atlas Deep-Space Documentation

This directory is the independent, version-controlled documentation system for the new Atlas. It replaces the Atlas deep-space documents previously stored under `docs/superpowers/`.

## Read order

1. [Direction-reset brainstorm context](./BRAINSTORM-CONTEXT.md) is the current
   entry point while the Deep Space product direction is being reconsidered.
2. [Current progress](./PROGRESS.md) is the live progress and blocker register.
3. [Historical status snapshot](./STATUS.md) records the earlier canonicalization state; it is not the live ledger.
4. [Deep-Space Flight System](./specification/deep-space-flight-system.md) records the previous approved product and architecture direction; it is now a brainstorm input until superseded or reaffirmed.
5. [Roadmap](./roadmap.md) records the previous delivery order and phase gates.
6. [Execution guide](./execution-guide.md) defines evidence discipline and decision ownership that may remain useful across directions.
7. [Plans](./plans/) contain historical task-by-task implementation instructions; they are paused during the direction reset.
8. [Source migration](./SOURCE-MIGRATION.md) records what was moved and how the external guidance was incorporated.

## Authority

- Runtime code, routes, tests, and Git state are authoritative for what exists.
- During the 2026-08-25 direction reset, `BRAINSTORM-CONTEXT.md` is
  authoritative for which earlier decisions are facts, prototypes, paused
  assumptions, or open questions. It does not itself select a new direction.
- `PROGRESS.md` is the current progress ledger and must cite live verification evidence. `STATUS.md` and dated reports remain historical evidence and are not rewritten to manufacture current completion.
- The previous specification and roadmap remain preserved planning evidence;
  they do not authorize implementation while the direction reset is active.
- A plan may be implemented only after all prerequisites in the roadmap and that plan are satisfied.
- Renderer selection uses real PC capability, asset, playtest, performance,
  lifecycle, and visual evidence followed by one ordinary user decision
  recorded in `renderer-decision.json`.

## Scope boundary

The retained product asset is the Orbit Hub at `/knowledge`. The replacement adds an independent `/knowledge/space` runtime with semantic handoff, free exploration, target-directed launch, star-map navigation, and an explicit planet-entry contract. The first flagship planet then opens a third, independent first-person 3DGS Surface runtime. Its `ai-research-landing-basin-first-person-v2` validation is limited to bounded free walking/running, proxy-authoritative collision and interaction, one visible non-combat world-state change, newly opened traversal, and return to orbit. The current delivery and acceptance target is PC only: one named reference PC, a primary Chromium desktop browser, and keyboard/mouse input. Mobile and touch implementation, real-device mobile evidence, and mobile performance qualification are deferred and do not block the PC critical path. The legacy six worlds, Judgment Map, and old information architecture are migration inputs only and must not be restored as product requirements.

## Anti-overengineering rule

Atlas is a personal, playable knowledge-base experience. It is not a zero-trust, compliance, audit, identity, or multi-party approval system.

Do not add passwords, private/public key management, Ed25519 signatures, signed receipts, nonce/challenge flows, trust roots, key fingerprints, replay ledgers, cryptographic provenance, Capability Exception approval chains, cascaded context hashes, or separate confirmation/approval artifacts. These mechanisms were deliberately removed in `ec5a4d9` after they consumed development time without improving the playable product.

Ordinary SHA-256 file checks, JSON Schema validation, raw performance traces, screenshots/video, operator-entered device labels, automated tests, and plain human visual review remain allowed because they directly verify assets and runtime behavior.

## Maintenance rules

- Update `PROGRESS.md` in the same change that advances a plan, completes a gate, or changes a verified blocker. Preserve `STATUS.md` as its historical snapshot.
- Store future gate evidence beneath `evidence/`; do not create a second Atlas documentation root.
- Keep implementation plans as historical task records. Amend the roadmap or execution guide when the delivery model changes; do not silently rewrite completed evidence.
- Record the final renderer choice once, in the ordinary `renderer-decision.json`; do not create a surrounding signature or approval ceremony.

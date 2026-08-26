# Atlas Deep Space direction-reset context

- **Status:** `direction-reset / brainstorm-only`
- **Observed:** 2026-08-25
- **Purpose:** give a new, history-free Codex task enough verified project
  context to brainstorm independently without inheriting the conclusions or
  momentum of the implementation conversation that produced the current
  candidate.

## How to use this document

Start here, then inspect the linked source documents only when a historical or
technical detail is relevant. Do not treat the previous specification,
roadmap, visual references, renderer candidate, or implementation effort as a
direction that must be defended.

The next task is **brainstorming, not implementation**. It should first propose
meaningfully different product/experience directions. It must not modify code,
generate assets, select a renderer, or continue the current visual candidate
until the user chooses a new direction.

## Confirmed current facts

- The active Atlas checkout is `D:\Desktop\Evans-Website-atlas` on
  `codex/atlas`.
- The observed committed HEAD is
  `102a4807ae1909b8fb32fd3a6c23459353e1f83a`.
- `D:\Desktop\Evan's Website` is the website release worktree on `master` and
  must not be modified by Atlas brainstorming or implementation.
- The user has stopped the current Deep Space implementation because its
  direction needs to change.
- The user wants the next task to begin without this conversation's history,
  read the Atlas documentation system, and independently brainstorm.
- Surface work is paused. The immediate subject is Deep Space, but the next
  direction has not yet been chosen.
- No production renderer decision, Candidate S completion, R1 run, Surface
  asset approval, or final Space visual approval exists.
- Generated concept images and browser captures are evidence inputs, not proof
  that the real-time result reached their quality.

## Current working-tree state

The checkout was intentionally left dirty when the user stopped the old
direction. These files are not part of HEAD and must not be discarded,
committed, or presented as completed work during brainstorming:

- modified
  `spikes/atlas-renderer-decision/src/space/candidateSpaceRuntime.ts`;
- modified
  `spikes/atlas-renderer-decision/tests/candidateFlightView.test.ts`;
- modified
  `spikes/atlas-renderer-decision/tests/candidateSpaceRuntime.test.ts`;
- untracked
  `spikes/atlas-renderer-decision/src/space/candidateCinematicEnvironment.ts`;
- untracked
  `spikes/atlas-renderer-decision/tests/candidateCinematicEnvironment.test.ts`;
- user-owned, untracked `docs/atlas-deep-space/amendments/`.

The candidate environment work adds live procedural star layers, a
basic-geometry station, and instanced asteroids. An initial real Chrome/WebGPU
capture showed that it was technically live but visually inadequate: the
station read as a wire wheel, the asteroids as large dark spheres, and the
galaxy as sparse colored points. Later parameter edits were interrupted before
the complete focused verification set was rerun. Treat the whole dirty slice
as recoverable prototype work, not a current passing checkpoint and not a
direction to finish automatically.

## Historical planning, in brief

### 1. Deep-space replacement plan

The 2026-07-15 specification replaced the older six-world/page-interior model
with an Orbit Hub, a separate continuous Space route, explicit planet entry,
and a bounded Surface runtime. The roadmap later organized that into an
Orbit-to-Space seam, renderer-neutral foundations, renderer/asset evidence,
Space plans, Surface, and a PC release.

This is the most developed historical plan, not the answer to the new
direction reset.

### 2. Renderer and evidence work

The project deliberately simplified renderer acceptance to practical facts:
tests, hashes, real assets, browser traces, screenshots, lifecycle checks,
ordinary human review, and one plain user decision. Portable asset-toolchain
verification and renderer-neutral route/lifecycle foundations were completed.

A split WebGPU Space / WebGL2 Spark Surface arrangement has been evaluated as
Candidate S. It has **not** been selected for production. The untracked
2026-07-31 amendment proposes a different approval order and even describes
the split as fixed; that amendment is explicitly pending and non-authoritative.

### 3. Deep Space visual candidate iterations

From 2026-08-11 through 2026-08-24, work in the renderer spike added real
keyboard/mouse flight, assisted control, an Earth-scale planet presentation,
planet/cloud rotation, a chase camera, HUD changes, and several ship-art
iterations. The latest committed candidate uses an attributed MIT-licensed
Bruno Simon vehicle derivative as a mother asset, plus Atlas modifications.

This work proved useful control, lifecycle, asset, and browser techniques. It
did not prove that the product direction, vehicle fantasy, composition, or art
pipeline was correct. “Bruno level” was used as a quality benchmark; it is not
a requirement to retain Bruno's vehicle design or code lineage.

### 4. Image-first visual references

The user approved an image-first process: material visual decisions should be
explored as multiple image candidates, explicitly selected, then implemented
and compared against real browser captures. One orbital-hero candidate was
hash-bound under `evidence/renderer-decision/visual-baselines/` in commit
`102a480`.

That baseline remains a truthful record of a prior selection, but the direction
reset means it is not a mandatory composition for the next brainstorm. It may
be retained, revised, or retired only after the user chooses a new direction.

## Current implementation map

### Integrated product-side work

- `/knowledge` contains the retained Orbit Hub implementation.
- Orbit can create versioned semantic launch intent and navigate to
  `/knowledge/space`.
- `/knowledge/space` has route-local loading, error, recovery, compatibility,
  return, reduced-motion, semantic state, input, and lifecycle foundations.
- The shipping Space host still uses `runtimeFactory = null`; it is an honest
  renderer-unconfigured shell, not a playable production Deep Space scene.
- Production code is intentionally isolated from Spark and from the concrete
  renderer candidate.

### Renderer-spike work

- `spikes/atlas-renderer-decision/` contains a real strict-WebGPU candidate,
  flight simulation, keyboard/mouse controls, candidate planet, ship asset,
  camera, HUD, capture scripts, and renderer evidence.
- This spike is allowed to be concrete because it exists to test a candidate.
  It is not the production dependency graph and must not be mistaken for one.
- Dated Chrome/WebGPU captures under `output/web-game/` prove individual
  runs. They do not automatically describe the current dirty checkout.

### Work that remains prototype-only

- the committed Bruno-derived orbital skiff is candidate art, not an approved
  production ship;
- the Earth-derived planet and its cinematic lighting are a candidate
  presentation, not an approved original planet system;
- the uncommitted procedural station, asteroid, and galaxy layer is a rejected
  visual prototype;
- the selected orbital-hero bitmap is a reference, never a runtime plate;
- Surface fixtures and toolchain probes are not production Surface assets.

## Verification truth

The latest **committed checkpoint** recorded 458/458 root tests, 164/164 spike
tests, clean root/spike builds, clean lint, production-isolation checks, R0
evidence success, and automated Space asset checks. Those results are dated
2026-08-24 snapshots.

They are not a current clean-checkout claim for the dirty environment slice.
On 2026-08-25, after this direction-reset documentation was added:

- the root suite passed **463/463** tests;
- the five focused direction-reset/visual-baseline tests passed;
- focused ESLint for the new documentation test passed;
- `git diff --check` exited 0;
- full root lint exited 1 because the stopped, uncommitted
  `candidateCinematicEnvironment.ts:240` assigns to a local variable named
  `module`, which violates `@next/next/no-assign-module-variable`.

That lint failure is intentionally reported rather than fixed as a hidden
continuation of the paused visual prototype. The final parameter edits in the
uncommitted environment files also had not completed their full focused
spike-test/browser cycle when work stopped.

R1 and renderer-decision verifiers remain honestly blocked by missing real R1
and a missing user decision. Surface remains incomplete.

## Constraints that remain in force during brainstorming

These are process and truthfulness boundaries, not a preferred creative
answer:

- do not modify `master`, reset the Atlas checkout, discard dirty work, push,
  or create a PR;
- do not fabricate runtime evidence, asset provenance, licenses, visual
  approval, performance numbers, or renderer decisions;
- distinguish production code, candidate/spike code, concept images,
  prototypes, dated evidence, and current verified behavior;
- preserve a real interactive experience; do not propose a prerendered video
  or static image as though it were playable 3D;
- treat Surface as paused unless the user explicitly reopens it;
- do not perform implementation before the user chooses a brainstorm result.

## Not currently decided

The blank task must not assume answers to these questions merely because older
documents contain them:

- the core player fantasy and emotional target of Deep Space;
- how free or guided the experience should be;
- whether the Orbit Hub remains the only entry or becomes one of several entry
  patterns;
- what the player repeatedly does, discovers, or learns;
- how knowledge content relates to flight, destinations, and progression;
- whether a ship, probe, cursor, map, or another embodiment best serves the
  experience;
- the visual language, camera language, scale language, and audio identity;
- whether prior Bruno-derived art or the orbital-hero baseline should survive;
- which renderer candidate or asset-production route is appropriate;
- the role and timing of planets, stations, Surface, and long-distance travel;
- the smallest prototype that can distinguish the competing directions.

## Brainstorm brief for a new blank task

After reading this document and the repository entry points, the new task
should:

1. identify the product problem Atlas Deep Space should solve, not merely a
   page shape or renderer choice;
2. challenge the historical plan and explicitly flag assumptions that may no
   longer serve the product;
3. produce three to five genuinely different end-to-end directions rather
   than cosmetic variants of the current flight demo;
4. explain for each direction the player fantasy, repeatable interaction loop,
   relationship to knowledge, camera/control model, visual production model,
   strongest benefit, main risk, and smallest falsification prototype;
5. state which existing technical work each direction could reuse without
   making sunk cost a selection criterion;
6. recommend what questions the user should answer before any code resumes.

Do not choose a winner for the user. Do not continue implementation until the
user explicitly selects or combines a direction.

## Reference map

- [README](./README.md) — documentation authority and navigation.
- [Current progress](./PROGRESS.md) — live chronological ledger.
- [Previous specification](./specification/deep-space-flight-system.md) — the
  former active product design, now a brainstorm input.
- [Previous roadmap](./roadmap.md) — former delivery order and gate model.
- [Execution guide](./execution-guide.md) — evidence and lifecycle discipline
  worth reusing where direction-independent.
- [Visual baseline workflow](./VISUAL-BASELINE-WORKFLOW.md) — approved visual
  decision process, with its former scene order paused.
- [Historical status](./STATUS.md) and [reports](./reports/) — dated evidence,
  not current completion claims.

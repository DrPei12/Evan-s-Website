# Atlas Deep Space Phase A — Plan 00 Integration Report

## Metadata

| Field | Value |
| --- | --- |
| Date | 2026-07-22 (Asia/Shanghai) |
| Temporary task | Atlas Deep Space Phase A / Plan 00 integration |
| Branch | `codex/atlas-phase-a-plan00` |
| Worktree | `D:\Desktop\Evans-Website-atlas-phase-a-plan00` |
| Main repository | `D:\Desktop\Evan's Website` |
| Start commit | `f6e70abc3ae0015f70aaa1e79fc65775f458e38f` |
| Code end commit | `4e616a7442987bddcad70c3a0ea35bff76de9eb7` |
| Report/end commit | The commit containing this report. Its SHA is intentionally resolved with `git rev-parse HEAD` after commit because a commit cannot contain its own final hash. |
| Reference PC | `LAPTOP-P1PQ4DP9` |
| Reference browser | Playwright Chromium `148.0.7778.96`, desktop viewport `1440×1000` |

Reference-PC facts recorded during this task:

- Windows 11 Pro `10.0.26200`;
- AMD Ryzen 7 7840H, 16 logical processors;
- 15.2 GiB visible RAM;
- AMD Radeon 780M driver `31.0.14005.22001` and NVIDIA RTX 4060 Laptop GPU driver `32.0.15.8180`;
- 2560×1600 attached display;
- automated seam browser launched with `--use-angle=swiftshader`. This validates the Chromium route/scene lifecycle, not hardware-GPU performance.

### Commit list

| Commit | Subject |
| --- | --- |
| `d560cbdddd7dc469787ad48f77bda31250feadb6` | `feat: define Atlas space entity identities` |
| `6b40259a3195a07655c3c41795a8a5bf4d5958ad` | `feat: version Atlas launch intent URLs` |
| `d723e1ac1a51bd3bb9b1ff18d24d9b7aed149ef3` | `refactor: reduce Atlas root to the Orbit Hub` |
| `a7eb6c34bc0370b618376cc8f4e84d9dba9158d1` | `feat: add Orbit Hub launch controls` |
| `3e3f59918cefe538d7904ed25e2bfab8ee462702` | `feat: bridge Orbit Hub into the space shell` |
| `1020d1937a0d2e724e0264e85a58b3886ce7225b` | `test: verify the Atlas scene handoff` |
| `e92950b941b652ceb367ef17968abd552945a577` | `fix: retain handoff evidence across navigation` |
| `87ef208d9c3be1f0537f9a0a2c865b70d145eddb` | `test: enforce seam cleanup baseline` |
| `4c742c56046864ea7edf3dd664b0b49140a41e3b` | `fix: measure cleanup outside the browser ledger` |
| `4e616a7442987bddcad70c3a0ea35bff76de9eb7` | `test: distinguish Atlas timers from framework state` |
| report commit | `docs: report Phase A Plan 00 integration` |

## Objective

Phase A integrates Plan 00 on top of the fixed `f6e70abc` baseline:

- retain `/knowledge` only as the current Orbit Hub entry;
- establish stable semantic entity IDs;
- establish a versioned `LaunchIntent` URL contract for `explore` and `targeted` launches;
- expose **Enter Galaxy** and selected-planet **Launch** controls;
- stop and dispose the Orbit runtime before committing navigation;
- mount an independent true-black `/knowledge/space` route shell with loading, error, invalid-target recovery, refresh recovery, and return-to-Orbit surfaces;
- prove the seam in a real Chromium desktop browser with repeatable lifecycle evidence.

The delivery boundary is PC only: the named reference PC, Chromium desktop, keyboard/mouse-compatible Orbit interaction, pointer-capable UI, and reduced motion. Plan 00 does not create flight input or pointer lock because the production flight runtime belongs to Plan 01.

Explicit exclusions retained throughout the implementation:

- no mobile or touch controls, mobile resource profile, real-mobile evidence, or mobile 30 FPS claim;
- no production WebGPU flight runtime, Rapier flight, Spark, renderer singleton, autopilot, star map, or planet renderer;
- no extension of the legacy six-world interiors or Judgment Map;
- no deletion of legacy world sources that Plan 05 still owns;
- no edits to Phase B renderer files, evidence, STATUS, roadmap, specification, plans, or handoff documents.

## Initial state

The required pre-work commands were run in the main repository before creating the worktree:

```text
git rev-parse --show-toplevel
D:/Desktop/Evan's Website

git branch --show-current
codex/atlas-space-flight-design

git rev-parse HEAD
f6e70abc3ae0015f70aaa1e79fc65775f458e38f

git status --short
?? .tmp-atlas-asset-closure-review/
```

`git merge-base --is-ancestor f6e70abc... HEAD` returned `0`. The task-owned worktree was then created directly from that commit. The same four commands in the new worktree returned the expected worktree root, branch `codex/atlas-phase-a-plan00`, HEAD `f6e70abc...`, and a clean status.

No physical `AGENTS.md` file exists in the checkout (`rg --files -g AGENTS.md` returned no match). The AGENTS instructions embedded in the task were treated as authoritative. The unrelated main-workspace directory `.tmp-atlas-asset-closure-review/` was never opened, modified, staged, or deleted.

Baseline product facts:

- `/knowledge` still mounted the Orbit Hub plus Judgment Map link, search/index rail, recent updates, and 2D planet links;
- there was no `/knowledge/space` route or `knowledge-space` library;
- reduced motion and compact viewports selected a non-3D Orbit fallback;
- legacy planet entry still navigated directly into old world routes.

Candidate facts:

- candidate branch/worktree: `codex/atlas-plan00-implementation` / `D:\Desktop\Evans-Website-atlas-plan00`;
- candidate HEAD: `29a3bc8fb22b6414b228d80bf303aed8879d3566`;
- candidate status was clean;
- `f6e70abc` was not an ancestor of the candidate (`merge-base` was `338d02c...`), so the branch was not merged or wholesale cherry-picked.

## Candidate review

| Candidate commit | Candidate behavior | Decision | Current integration | Reason |
| --- | --- | --- | --- | --- |
| `b5a6d06` | Six stable planet IDs plus navigation-station ID and type guard | Adopt directly | Cherry-picked as `d560cbd` | Matches the current semantic-only identity boundary and imports no transforms, camera state, or renderer objects. |
| `cad2524` | `explore` / `targeted` parse and serialization | Adopt after rewrite | Reimplemented in `6b40259` with `v=1`, missing-version, unsupported-version, illegal-mode, missing-target, unknown-target, and explore-with-target recovery | Candidate called the contract versioned but did not serialize a version, so it could not reject stale/unsupported intents. |
| `3c1483a` | Removes discovery UI from `/knowledge`, narrows page props, preserves legacy sources | Adopt directly | Cherry-picked as `d723e1a`; current metadata copy was later aligned to Deep Space | Matches the current Orbit-only entry boundary. The small `JudgmentAtlasPage` type split keeps the disconnected legacy route compiling without deleting it. |
| `3e513e7` | Hoists selection, adds Enter Galaxy and Launch, keeps 3D scene under reduced motion, removes compact/reduced fallback | Adopt directly | Cherry-picked as `a7eb6c3` | Matches PC-only and reduced-motion requirements. It does not add touch/mobile controls. |
| `a7e1f7c` | Adds overlay, URL navigation, true-black Space shell, loading/error/return surfaces | Adopt after lifecycle rewrite | Integrated as `3e3f599` | Candidate kept Orbit running until the navigation timer fired. Current code disables/unmounts Orbit in the charging commit, observes canvas removal, then enters handoff and finally navigates. |
| `29a3bc8` | Browser runner for explore, one RAG target, invalid target, screenshots, basic listener cleanup | Adopt after major expansion | Reworked across `1020d19..4e616a7` | Candidate lacked AI Research, a second target, three cycles, reduced motion, versioned URLs, timer/RAF baselines, and full failure diagnostics. |

Rejected candidate details:

- unversioned `?mode=...` URLs;
- treating any non-`targeted` mode as valid exploration without a visible warning;
- direct `router.push` while the Orbit canvas/runtime was still mounted;
- a browser assertion that chased a short-lived handoff DOM node instead of retaining transition evidence;
- interpreting React/Next's first-navigation stylesheet `unsuspend` timeout as an Atlas leak.

No candidate documentation history, renderer work, mobile work, or unrelated commit was imported.

## Implementation

### Final route flow

```text
Orbit idle (one canvas, one Orbit RAF)
→ user chooses Enter Galaxy or selected-planet Launch
→ launch controls disable and transition overlay enters charging
→ OrbitStage runtimeEnabled=false
→ AtlasOrbit3D effect cleanup cancels RAF, removes input/listeners, disposes scene/renderer, and removes canvas
→ MutationObserver confirms the Orbit root contains no canvas
→ overlay enters handoff
→ a second canvas assertion passes
→ router.push(/knowledge/space?v=1&mode=...)
→ independent Space shell mounts with zero canvas and zero flight runtime
```

Orbit and Space never share scene objects, coordinates, camera state, or Three.js instances. The route passes only URL-serialized semantic intent.

### LaunchIntent contract

- Version key: `v=1`.
- Explore URL: `/knowledge/space?v=1&mode=explore`.
- Targeted URL example: `/knowledge/space?v=1&mode=targeted&target=ai-research`.
- Explore intent derives `autopilot: false` and contains no `targetId`.
- Targeted intent derives `autopilot: true` and preserves the validated stable planet ID.
- Direct `/knowledge/space` entry recovers cleanly to exploration.
- Missing/unsupported version, illegal mode, explore-with-target, missing target, and unknown target recover to exploration with a visible warning.
- Invalid targets are never replaced by another planet.

### Entity identity

`SPACE_PLANET_IDS` defines the six launchable IDs and `SPACE_ENTITY_IDS` adds `atlas-navigation-station`. `SpacePlanetId` is consumed by Orbit selection, launch requests, parser validation, and future registry code. No Orbit geometry or runtime object is exported.

### Lifecycle and recovery

- `AtlasOrbit3D` cancels its animation frame, removes canvas/document/window listeners, disposes Three resources, disposes the renderer, and removes its canvas on unmount.
- Charging cannot advance until the DOM confirms the canvas is absent.
- Handoff throws rather than navigating if an Orbit canvas reappears.
- All transition timers are operation-scoped and cleared on unmount.
- The Space shell owns no renderer, physics system, worker, singleton, or canvas.
- `loading.tsx` and `error.tsx` remain true-black; the error boundary exposes retry and return-to-Orbit actions.
- Invalid URL recovery remains readable and preserves a safe Return to Orbit Hub link.
- Refreshing a valid targeted URL preserves target and derived autopilot state.

### Reduced motion

Reduced motion keeps the full 3D Orbit scene. Orbit/camera motion scales down, the transition removes the streak background and strong transforms, and the static Space shell remains unchanged. It does not select the deleted compact/reduced fallback and does not add a low-quality route.

## Changed files

| Path | Change | Reason |
| --- | --- | --- |
| `package.json` | Added `verify:atlas-space-seam` only | Required Plan 00 verifier command. |
| `scripts/verify-atlas-space-seam.mjs` | Added managed production-server/Chromium runner, screenshots, browser logs, lifecycle ledger, three cycles, reduced-motion context, cleanup, and failure diagnostics | Proves the real route seam and resource invariants. |
| `src/app/knowledge/page.tsx` | Removed discovery data loading/props and updated metadata description | `/knowledge` is now the Orbit-only entry. |
| `src/app/knowledge/space/page.tsx` | Added versioned intent parsing and independent route | Real route boundary and refresh recovery. |
| `src/app/knowledge/space/loading.tsx` | Added true-black loading surface | Route loading state. |
| `src/app/knowledge/space/error.tsx` | Added true-black retry/return error boundary | Safe initialization recovery. |
| `src/components/knowledge-atlas/AtlasOrbit3D.tsx` | Converted entry to controlled selection, removed old world-entry timer/double-click, added reduced-motion scaling, retained deterministic disposal | Orbit becomes selection-only and cleans up before navigation. |
| `src/components/knowledge-atlas/JudgmentAtlasPage.tsx` | Uses its separated legacy prop type | Keeps the disconnected legacy migration route compiling. |
| `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx` | Removed legacy entry UI, owns launch state machine, canvas-release observation, timer cleanup, and router handoff | Implements the route seam lifecycle. |
| `src/components/knowledge-atlas/LaunchTransitionOverlay.tsx` | Added charging/handoff overlay and reduced-motion-safe visual markers | Visual continuity around the real teardown. |
| `src/components/knowledge-atlas/OrbitCompatibilityError.tsx` | Added explicit WebGL capability message | No silent low-quality fallback. |
| `src/components/knowledge-atlas/OrbitLaunchPanel.tsx` | Added Enter Galaxy and selected-target Launch controls | Supports both intent modes. |
| `src/components/knowledge-atlas/OrbitStage.tsx` | Hoists semantic selection, removes compact/reduced fallback, controls runtime mount | Keeps reduced motion 3D and lets the parent stop Orbit deterministically. |
| `src/components/knowledge-atlas/types.ts` | Separates Orbit page props from retained Judgment legacy props | Removes legacy client data from the current entry without deleting legacy runtime. |
| `src/components/knowledge-space/KnowledgeSpacePage.tsx` | Added independent shell, parsed-intent markers, warning, initializing state, and return link | Plan 00 Space destination without Plan 01 runtime. |
| `src/components/knowledge-space/knowledgeSpace.module.css` | Full-viewport `#000` shell and readable overlays; reduced-motion transition removal | True-black independent scene boundary. |
| `src/lib/knowledge-space/entityDefinitions.ts` | Stable planet/station IDs and guard | Shared semantic identity contract. |
| `src/lib/knowledge-space/launchIntent.ts` | Versioned serializer/parser and explicit recovery reasons | Durable URL handoff. |
| `tests/knowledgeAtlas.test.ts` | Updated root expectations while retaining legacy migration assertions | Confirms cutover without deleting old sources. |
| `tests/knowledgeAtlasCutover.test.ts` | Added entry-removal, launch-control, semantic-ID, reduced-motion, and no-mobile source checks | Protects product boundary. |
| `tests/knowledgeSpaceEntities.test.ts` | Added stable/unique ID checks | Protects identity contract. |
| `tests/knowledgeSpaceLaunchIntent.test.ts` | Added explore, targeted, direct, invalid, missing, unsupported-version, and illegal-mode checks | Protects URL contract and recovery. |
| `tests/knowledgeSpaceRoute.test.ts` | Added independent/black shell, lifecycle order, loading/error/recovery checks | Protects route ownership. |
| `tests/knowledgeSpaceSeamRunner.test.ts` | Verifies the runner contains the complete acceptance and cleanup matrix | Prevents verifier regression. |
| `docs/atlas-deep-space/reports/phase-a-plan00-integration-report.md` | This report | Complete Phase A audit and handoff. |

## Verification table

All commands were run from `D:\Desktop\Evans-Website-atlas-phase-a-plan00`.

| Command | Exit | Result | Duration | Log / artifact |
| --- | ---: | --- | ---: | --- |
| `npm ci` (final clean retry) | 0 | 708 packages installed; audit reported 7 inherited vulnerabilities | 26.78s | `output/atlas-phase-a-plan00/npm-ci-retry.log` |
| `git diff --check` (pre-report) | 0 | pass, no output | 0.21s | `output/atlas-phase-a-plan00/git-diff-check-pre-report.log` |
| `npm run lint` | 0 | pass, zero warnings from ESLint | 12.20s | `output/atlas-phase-a-plan00/lint.log` |
| `npm test` | 0 | 174 passed, 0 failed, 0 skipped | 8.41s | `output/atlas-phase-a-plan00/npm-test.log` |
| `npm run build` (final) | 0 | compile/type-check/page generation pass; 254 pages; `/knowledge/space` listed | 44.25s | `output/atlas-phase-a-plan00/build-final.log` |
| `node --test tests/knowledgeAtlas.test.ts` | 0 | 12 passed, 0 failed | 7.02s | `output/atlas-phase-a-plan00/targeted-knowledgeAtlas.test.log` |
| `node --test tests/knowledgeAtlasCutover.test.ts` | 0 | 2 passed, 0 failed | 0.23s | `output/atlas-phase-a-plan00/targeted-knowledgeAtlasCutover.test.log` |
| `node --test tests/knowledgeSpaceEntities.test.ts` | 0 | 1 passed, 0 failed | 0.20s | `output/atlas-phase-a-plan00/targeted-knowledgeSpaceEntities.test.log` |
| `node --test tests/knowledgeSpaceLaunchIntent.test.ts` | 0 | 6 passed, 0 failed | 0.23s | `output/atlas-phase-a-plan00/targeted-knowledgeSpaceLaunchIntent.test.log` |
| `node --test tests/knowledgeSpaceRoute.test.ts` | 0 | 3 passed, 0 failed | 0.23s | `output/atlas-phase-a-plan00/targeted-knowledgeSpaceRoute.test.log` |
| `node --test tests/knowledgeSpaceSeamRunner.test.ts` | 0 | 2 passed, 0 failed | 0.22s | `output/atlas-phase-a-plan00/targeted-knowledgeSpaceSeamRunner.test.log` |
| `npm run verify:atlas-space-seam` (after final build) | 0 | 3 desktop cycles + reduced-motion context passed; cleanup passed | 31.77s | `output/atlas-phase-a-plan00/verify-atlas-space-seam-final-build.log`; `output/playwright/atlas-space-seam/atlas-space-seam-evidence.json` |

Expected existing Node `MODULE_TYPELESS_PACKAGE_JSON` warnings remained during `.ts` tests. The final build also emitted the existing stale `caniuse-lite` advisory; neither changed exit status.

### Failure diagnostics retained

Failures were not rewritten as passes:

| Attempt | Exit | Actual cause | Evidence |
| --- | ---: | --- | --- |
| First `npm ci` | tool timeout | The outer tool invocation was incorrectly limited to 5 seconds and interrupted installation | task transcript |
| Immediate `npm ci` retry | `-4051` | `ENOTEMPTY` from the interrupted partial `node_modules`; the partial tree was isolated, a clean retry passed, and the task-owned quarantine was later deleted | `output/atlas-phase-a-plan00/npm-ci.log`, `npm-ci.meta.txt` |
| First build | 1 | Type-check scanned the quarantined partial dependencies under `output/`; moving that task-owned diagnostic directory outside the repo fixed the environment | `output/atlas-phase-a-plan00/build-pre-browser.log` |
| Seam attempt 1 | 1 | Runner waited for a 260ms handoff DOM node after the route had already succeeded | `verify-atlas-space-seam.log`, `failure-desktop-diagnostics.json` |
| Seam attempt 2 | 1 | First-return framework timeout was compared to fresh-load Orbit state | `verify-atlas-space-seam-retry.log` |
| Seam attempt 3 | 1 | `page.waitForFunction` polluted its own timeout/RAF ledger | `verify-atlas-space-seam-final.log` |
| Seam attempt 4 | 1 | A React/Next ~59.7s stylesheet `unsuspend` timeout was still misclassified as Atlas-owned | `verify-atlas-space-seam-final-2.log`, `verify-atlas-space-seam-diagnostic.log` |
| Final seam runs | 0 | Persistent observer evidence, Node-side polling, exact Atlas 420/260ms timer classification, and steady-state no-growth checks passed | `verify-atlas-space-seam-pass.log`, `verify-atlas-space-seam-final-build.log` |

## Browser acceptance matrix

Shared evidence: `D:\Desktop\Evans-Website-atlas-phase-a-plan00\output\playwright\atlas-space-seam\atlas-space-seam-evidence.json`. Browser log: `browser-logs.json`.

| Scenario | Expected | Observed | Result | Screenshot / resource evidence |
| --- | --- | --- | --- | --- |
| Initial Orbit | Full 3D Orbit, one canvas, Enter Galaxy | Six hotspots visible; one canvas; one Orbit RAF | PASS | `orbit-initial.png`; `canvases=1` |
| Enter Galaxy | `v=1`, `mode=explore`, no target | `/knowledge/space?v=1&mode=explore`; no `target`; Space mode `explore` | PASS | `space-explore.png` |
| AI Research Launch | Preserve `ai-research`, targeted/autopilot intent, refresh recovery | URL target `ai-research`; DOM target `ai-research`; autopilot `true`; reload preserved target; canvas remained 0 | PASS | `space-ai-research.png` |
| Second targeted launch | Preserve another stable ID | RAG launch reached `v=1&mode=targeted&target=rag` | PASS | `space-rag.png` |
| Invalid target | Visible warning; no arbitrary target substitution | `missing` produced explore mode, no target attribute, visible warning, and return link | PASS | `space-invalid-target.png` |
| Return to Orbit | Remount one fresh Orbit runtime | Every return reached `/knowledge`, one canvas, one Orbit RAF, zero detached-canvas listeners | PASS | lifecycle JSON |
| Three consecutive cycles | No canvas/listener/timer/resource accumulation | Enter Galaxy, AI Research, and RAG each recorded charging=0, handoff=0, Space=0, return=1 canvas; Atlas transition timers=0 after exit | PASS | lifecycle JSON |
| Reduced motion | Keep 3D, reduce strong transition motion | Orbit canvas=1; CSS media query matched; streak background computed to `none`; Space canvas=0 | PASS | `orbit-reduced-motion.png`, `space-reduced-motion.png` |
| Console/page/network errors | Zero errors | Desktop errors=0; reduced-motion errors=0 | PASS | `browser-logs.json` |
| Process cleanup | Browser and owned server stop even on failure | `browserClosed=true`, `serverStopped=true` on final and failed attempts | PASS | evidence JSON |

Lifecycle detail for each of the three full cycles:

- charging: 0 canvases;
- handoff: 0 canvases;
- Space: 0 canvases, 0 Orbit RAF, 0 connected/disconnected canvas listeners, 0 Atlas transition timers;
- returned Orbit: 1 canvas, 1 Orbit RAF, 0 disconnected canvas listeners, 0 Atlas transition timers;
- the first client navigation creates one React/Next stylesheet `unsuspend` timeout (~59.7s). It is recorded separately; later cycles did not increase it, and no 420/260ms Atlas transition timer survived route exit.

Screenshots were opened and inspected after the automated painted-frame guard. Orbit and Space are visibly distinct, Space is true black, the invalid warning is legible, and reduced motion still renders the complete Orbit scene.

## Risks and limitations

- `/knowledge/space` is intentionally a shell. The persistent “Initializing deep space…” label is not a stalled production renderer; Plan 01 owns the real runtime after the renderer decision.
- Pointer lock, keyboard flight, mouse flight, WebGPU, Rapier, autopilot, star map, planets, and Spark were not initialized or simulated. This is required scope discipline, not a missing Plan 00 feature.
- The automated browser used Playwright Chromium with SwiftShader. It proves real Chromium DOM/WebGL route behavior and lifecycle, but does not qualify hardware-GPU rendering or performance.
- Loading and error files are covered by source-level tests; the final browser matrix did not inject a production route exception. Invalid-target recovery and return navigation were exercised in Chromium.
- `npm ci` reported 7 dependency audit findings (1 low, 2 moderate, 4 high). No package version was changed because `package.json` ownership in this phase was limited to the seam command. This is an inherited repository maintenance risk, not a Phase A regression.
- Existing `.ts` module-type and `caniuse-lite` warnings remain. They do not fail tests, lint, or build.
- Legacy world routes and Judgment Map still exist for migration. They are disconnected from the new `/knowledge` entry and remain Plan 05 cleanup work.
- No Phase B or Plan 01 file was changed. Phase B can continue independently.

None of these limitations blocks Phase A. They constrain what may be claimed from this result.

## Integration handoff

- Start: `f6e70abc3ae0015f70aaa1e79fc65775f458e38f`.
- Code range: `f6e70abc3ae0015f70aaa1e79fc65775f458e38f..4e616a7442987bddcad70c3a0ea35bff76de9eb7`.
- Final range: `f6e70abc3ae0015f70aaa1e79fc65775f458e38f..HEAD` after the report commit.
- Recommended integration: merge or fast-forward the clean `codex/atlas-phase-a-plan00` branch onto a branch containing the required baseline. If cherry-picking is required, preserve the commit order above and include the final report commit.
- Recommended merge order: Phase A first, then the separately reviewed Phase B renderer candidate. Phase A establishes the production route/intent seam that later runtime work consumes; it does not merge or select the Phase B renderer.
- Phase B boundary: this branch does not touch `spikes/atlas-renderer-decision/**`, renderer verifiers, renderer tests, evidence, or decision documents. The only root package change is the Plan 00 seam script entry.
- After integrating both branches, rerun at minimum:
  - `npm ci`
  - `git diff --check`
  - `npm run lint`
  - `npm test`
  - `npm run build`
  - `npm run verify:atlas-space-seam`
  - the Phase B PC renderer checks owned by the integration task.

Final ownership audit before the report found no changed path matching any prohibited Phase A pattern.

## Final status

**COMPLETE**

Phase A meets the Plan 00 route, intent, cutover, lifecycle, test, build, and real Chromium acceptance requirements on the named PC boundary. There is no Phase A blocker. Phase B renderer selection and Plan 01 runtime implementation remain explicitly outside this result.

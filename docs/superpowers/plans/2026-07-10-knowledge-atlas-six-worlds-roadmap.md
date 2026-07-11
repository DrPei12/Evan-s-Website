# Knowledge Atlas Six-World Release Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Coordinate the stabilization, six independent world implementations, and atomic Knowledge Atlas release defined by the approved design.

**Architecture:** The orbit hub, Judgment Map, and six world routes are separate product surfaces. Six world plans own separate component trees, route parsers, fallbacks, styles, assets, and tests; the final integration plan connects them only after every route passes its own gates.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, Tailwind CSS, CSS Modules, Node test runner, Playwright.

---

## Plan Set

Execute these plans as one release program:

1. [`2026-07-10-atlas-00-stabilize-and-split-judgments.md`](./2026-07-10-atlas-00-stabilize-and-split-judgments.md)
2. [`2026-07-10-atlas-01-ai-research-orbital-station.md`](./2026-07-10-atlas-01-ai-research-orbital-station.md)
3. [`2026-07-10-atlas-02-ai-agents-research-station.md`](./2026-07-10-atlas-02-ai-agents-research-station.md)
4. [`2026-07-10-atlas-03-rag-library-atrium.md`](./2026-07-10-atlas-03-rag-library-atrium.md)
5. [`2026-07-10-atlas-04-developer-tools-greenhouse.md`](./2026-07-10-atlas-04-developer-tools-greenhouse.md)
6. [`2026-07-10-atlas-05-product-judgment-museum.md`](./2026-07-10-atlas-05-product-judgment-museum.md)
7. [`2026-07-10-atlas-06-personal-systems-ruins.md`](./2026-07-10-atlas-06-personal-systems-ruins.md)
8. [`2026-07-10-atlas-07-integration-release.md`](./2026-07-10-atlas-07-integration-release.md)

The six world plans depend on Plan 00 but do not depend on one another. Plan 07 depends on all six world plans.

## File Ownership

| Plan | Exclusive ownership during implementation |
| --- | --- |
| 00 | Claim gating, Judgment Map route, global world-route helpers, baseline lint |
| 01 | `ai-research` route, orbital-station components/data/styles/tests |
| 02 | `ai-agents` route, research-station components/data/styles/tests |
| 03 | `rag` route, library-atrium components/data/styles/tests |
| 04 | `developer-tools` route, greenhouse components/data/styles/tests |
| 05 | `product-judgment` route, museum components/data/styles/tests |
| 06 | `personal-systems` route, ruins components/data/styles/tests |
| 07 | Orbit integration, legacy redirects, global search links, SEO, browser release runner |

World plans must not edit another world's directory. Shared files may be edited only in Plan 00 or Plan 07.

## Release Sequence

### Task 1: Prepare an isolated implementation worktree

- [ ] **Step 1: Invoke the required worktree skill**

Use `superpowers:using-git-worktrees` before implementation. Create an isolated worktree from `codex/atlas-six-worlds-design` on a new branch named `codex/atlas-six-worlds-implementation`.

- [ ] **Step 2: Verify the isolated branch**

Run:

```powershell
git branch --show-current
git status --short --branch
```

Expected: branch is `codex/atlas-six-worlds-implementation` and the tracked worktree is clean.

### Task 2: Establish the green stabilization baseline

- [ ] **Step 1: Execute Plan 00 completely**

Do not begin a world route while the Personal Systems blank-page regression or lint failure remains.

- [ ] **Step 2: Record the baseline**

Run:

```powershell
npm test
npm run lint
npm run build
```

Expected: all commands exit `0`; the test count is at least the current 44-test baseline plus Plan 00 regressions.

### Task 3: Build the six independent worlds

- [ ] **Step 1: Execute Plans 01 through 06**

Recommended implementation order is RAG, AI Research, AI Agents, Developer Tools, Product Judgment, then Personal Systems because the RAG branch offers reference material and Personal Systems benefits from the final routing lessons. The public release remains atomic regardless of implementation order.

- [ ] **Step 2: Verify each route before moving to the next plan**

For each completed world, run its targeted unit test, `npm run lint`, and `npm run build`. Capture the desktop and mobile screenshots named by that plan.

- [ ] **Step 3: Confirm world isolation**

Run:

```powershell
rg -n "frontier-station|agent-research-station|library-atrium|developer-greenhouse|product-museum|personal-ruins" src/app/knowledge src/components/knowledge-worlds
```

Expected: each world route imports only its own component folder. Cross-world imports are limited to canonical data and base-route helpers.

### Task 4: Integrate and release atomically

- [ ] **Step 1: Execute Plan 07 completely**

Do not add the new world links to the public orbit hub until all six route plans pass.

- [ ] **Step 2: Run the whole release story**

Run:

```powershell
npm test
npm run lint
npm run build
npm run verify:atlas-worlds
```

Expected: all commands exit `0`; the browser runner verifies orbit, Judgment Map, six desktop routes, six mobile routes, six reduced-motion routes, six no-WebGL routes, and legacy redirects.

- [ ] **Step 3: Review the artifact set**

Review every PNG under:

```text
output/playwright/atlas-six-worlds/
```

Expected: no blank page, clipped navigation, unreadable label, canvas-only detail, or placeholder world is accepted.

## Atomic Release Gate

The program is complete only when all statements are true:

- [ ] Orbit hub links to all six stable routes.
- [ ] Judgment Map is independent and Personal Systems cannot render an empty claim map.
- [ ] Every world has six approved route areas.
- [ ] Every public entry is placed in every relevant world.
- [ ] Every world has desktop, mobile, reduced-motion, and no-WebGL paths.
- [ ] Every world has its own error boundary and cleanup verification.
- [ ] Old `planet`, `continent`, `entry`, and `claim` links redirect correctly.
- [ ] `/knowledge` and all seven child surfaces are present in sitemap and `llms.txt`.
- [ ] Tests, lint, production build, browser smoke, and visual review are green.
- [ ] No `.superpowers`, `.next`, `output`, local environment file, or secret is staged.

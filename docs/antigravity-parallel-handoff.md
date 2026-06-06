# Antigravity Frontend Handoff

## Summary

- Goal: build Knowledge Beta V1 frontend at `/knowledge` as a premium public knowledge console and assistant surface.
- Base branch: `master`
- Codex control branch: `codex/knowledge-beta`
- Integration branch: `codex/knowledge-beta`
- Worktree root: `D:\Desktop`
- Antigravity execution mode: selected by phase 03a
- Development model: single ongoing implementation stream with closed-loop scoring, not multi-candidate parallel selection.

## Source Brief

- Brief: `docs/ui-redesign-brief.md`
- Product plan: `docs/knowledge-beta-v1-plan.md`
- Iteration protocol: `docs/knowledge-beta-v1-plan-iteration.md`
- Non-negotiable behavior:
  - Preserve existing homepage, blog, topics, projects, RSS, admin, and content rendering.
  - Add `/knowledge` without replacing the current site.
  - Add visible homepage and navbar entries.
  - Keep all agent actions read-only.
  - Do not call GitHub/admin write APIs.
  - Do not add dependencies without explicit approval.
- Forbidden files:
  - `.env*`, credentials, keys, token files, browser/session files.
  - `.github/workflows/**`, `.vercel/**`, `.omx/**`, `node_modules/**`, `.next/**`.
  - `src/app/api/admin/**`, `src/app/api/github/route.ts`, admin/auth/security libraries.
- Quality commands:
  - `npm run lint`
  - `npm run test`
  - `npm run build`

## Decomposition Strategy

- Strategy: single-stream route/module implementation.
- Rationale: the user explicitly wants a long-running closed-loop iteration protocol, not parallel candidate screening. A single Antigravity/Gemini task can implement the first `/knowledge` frontend version, then continue from Codex review feedback.
- Why this avoids conflict: one implementation branch owns all `/knowledge` frontend files and the minimal homepage/navbar entry points.
- Serial prerequisites: none beyond reading the brief and task file.

## Task Map

| Task ID | Branch | Worktree | Mode | Owns | Depends On | Merge Order |
|---|---|---|---|---|---|---:|
| AG-01 | `ag/AG-01-knowledge-console` | `D:\Desktop\Evan-Website-ag-01-knowledge-console` | single-stream | `/knowledge` frontend, knowledge data aggregation, homepage/nav entries, API skeletons | brief | 1 |

## Ownership Matrix

No other Antigravity thread may write these files while AG-01 is active.

| File / Glob | Owner Task | Other Tasks May Read? | Notes |
|---|---|---|---|
| `src/app/knowledge/**` | AG-01 | yes | new route |
| `src/components/knowledge/**` | AG-01 | yes | new knowledge components |
| `src/components/Knowledge*.tsx` | AG-01 | yes | optional component naming |
| `src/lib/knowledge.ts` | AG-01 | yes | public content aggregation |
| `src/app/api/knowledge/index/route.ts` | AG-01 | yes | index API skeleton |
| `src/app/api/knowledge/chat/route.ts` | AG-01 | yes | streaming chat API skeleton |
| `src/components/HomePageContent.tsx` | AG-01 | yes | add `/knowledge` entry only |
| `src/components/Navbar.tsx` | AG-01 | yes | add Knowledge Beta nav item only |
| `src/lib/i18n.ts` | AG-01 | yes | labels only if needed |
| `tests/**` | AG-01 | yes | lightweight tests only if needed |

## Branch And Worktree Commands

These are suggested commands. Review them before running.

```powershell
git worktree add -b ag/AG-01-knowledge-console "D:\Desktop\Evan-Website-ag-01-knowledge-console" codex/knowledge-beta
```

If the branch already exists:

```powershell
git worktree add "D:\Desktop\Evan-Website-ag-01-knowledge-console" ag/AG-01-knowledge-console
```

## Merge Order

1. Review AG-01 independently against `docs/knowledge-beta-v1-plan-iteration.md`.
2. Reject or fix forbidden file changes before integration.
3. If AG-01 scores 88+ with no hard gate failure, integrate into `codex/knowledge-beta`.
4. If AG-01 scores 80-87 with no hard gate failure, Codex may perform minimal fixes before integration.
5. If AG-01 scores below 80 or fails a hard gate, continue the development loop.

## Integration Strategy

- Do not merge automatically.
- Review the AG-01 branch diff before integration.
- Run the required evidence checklist after every iteration.
- Preserve the original product direction and RAG architecture.
- Convert review feedback into the next Antigravity/Gemini prompt when the score is below pass.
- If Antigravity quota is exhausted, Codex may continue implementation, but scoring must be performed by an independent expert subagent.

## Required Per-Iteration Artifacts

- Changed-file summary.
- Commands-run summary.
- Desktop screenshot.
- Mobile screenshot.
- `/knowledge` walkthrough.
- Accessibility notes.
- Risk notes and follow-ups.
- Existing route smoke check: `/`, `/blog`, `/topics`, `/projects`, `/knowledge`.
- No-write-action confirmation.
- Implementer identity.
- Evaluator identity.

## Local Antigravity Dispatch Evidence

Record only non-secret evidence.

| Task ID | Mode | Job ID | Dispatch Status | Completion Status |
|---|---|---|---|---|
| AG-01 | selected by phase 03a | | pending | pending |

# AG-01: Knowledge Console Frontend

## Task Summary

- Task ID: AG-01
- Mode: single-stream
- Branch: `ag/AG-01-knowledge-console`
- Worktree: `D:\Desktop\Evan-Website-ag-01-knowledge-console`
- Depends on: `docs/ui-redesign-brief.md`
- Merge order: 1

## Goal

Implement the first complete frontend version of Knowledge Beta V1 at `/knowledge`.

The output should feel like a premium public knowledge console and personal intelligent assistant surface. It must preserve the existing Evan personal website and add a new visible product entry, not replace the current homepage.

## Owned Files

These are the only files or globs this thread may modify:

- `src/app/knowledge/**`
- `src/components/knowledge/**`
- `src/components/Knowledge*.tsx`
- `src/lib/knowledge.ts`
- `src/app/api/knowledge/index/route.ts`
- `src/app/api/knowledge/chat/route.ts`
- `src/components/HomePageContent.tsx`
- `src/components/Navbar.tsx`
- `src/lib/i18n.ts`
- `tests/**` for lightweight API/data contract tests only if needed

## Read-Only Context

This thread may inspect these files but must not modify them unless already listed under Owned Files:

- `docs/ui-redesign-brief.md`
- `docs/knowledge-beta-v1-plan.md`
- `docs/knowledge-beta-v1-plan-iteration.md`
- `src/app/page.tsx`
- `src/app/blog/page.tsx`
- `src/app/topics/page.tsx`
- `src/app/topics/[topic]/page.tsx`
- `src/app/projects/page.tsx`
- `src/components/BlogPageContent.tsx`
- `src/components/ProjectsPageContent.tsx`
- `src/components/MarkdownContent.tsx`
- `src/lib/blog.ts`
- `src/lib/projects.ts`
- `src/lib/topics.ts`
- `src/lib/site.ts`
- `src/app/globals.css`
- `tailwind.config.js`
- `package.json`

## Forbidden Files

Inherited from `docs/ui-redesign-brief.md`.

Do not modify:

- `.env*`
- credentials, private keys, OAuth tokens, browser profiles, and session files
- `.github/workflows/**`
- `.vercel/**`
- `.omx/**`
- `node_modules/**`
- `.next/**`
- `src/app/api/admin/**`
- `src/app/api/github/route.ts`
- `src/lib/adminAuth.ts`
- `src/lib/gitSecurity.ts`
- `src/lib/githubSecurity.ts`
- `src/lib/contentSecurity.ts`
- deployment and infrastructure config

## Non-Negotiable Behavior

- Preserve routing semantics.
- Preserve API contracts outside `/api/knowledge/**`.
- Preserve admin/auth behavior.
- Preserve existing data loading and content rendering.
- Preserve existing homepage purpose.
- Preserve blog filtering/search behavior.
- Preserve topic/project routes.
- Do not introduce write-capable agent behavior.
- Do not call GitHub/admin write APIs.
- Do not add new dependencies without explicit approval.
- Do not implement RAG-Anything inside the Next.js runtime.

## Implementation Notes

Build the frontend around existing public content:

- Blog posts from `src/lib/blog.ts`
- Projects from `src/lib/projects.ts`
- Topics from `src/lib/topics.ts`

Expected implementation shape:

- `src/app/knowledge/page.tsx` loads public metadata server-side.
- A client component renders the interactive knowledge console and assistant UI.
- `src/lib/knowledge.ts` aggregates posts, projects, topics, reading paths, recent updates, and featured knowledge links.
- `GET /api/knowledge/index` returns the same public metadata shape for future client refresh.
- `POST /api/knowledge/chat` exposes the future streaming contract and safe placeholder behavior until the Python RAG adapter is connected.

The chat UI must include:

- Idle prompt examples.
- User message state.
- Assistant streaming state.
- Retrieval/status state.
- Citation/source UI.
- Suggested read-only action chips.
- Error state.
- Rate-limited state.
- Backend unavailable state.

## Acceptance Criteria

- `/knowledge` renders as a complete first-version knowledge console.
- It does not look like a normal blog list.
- The assistant panel looks like a real personal intelligent copilot surface.
- Topics, blog posts, projects, and reading paths are clearly connected.
- Homepage includes a clear `/knowledge` entry.
- Navbar includes a clear Knowledge Beta entry.
- Desktop, tablet, and mobile layouts are usable.
- Clear integration points exist for `GET /api/knowledge/index` and `POST /api/knowledge/chat`.
- Existing routes still work: `/`, `/blog`, `/topics`, `/projects`, `/knowledge`.
- No forbidden files changed.
- No new dependencies added.
- No write-capable agent action exists.

## Commands To Run

| Purpose | Command | Required? |
|---|---|---|
| lint | `npm run lint` | yes |
| test | `npm run test` | yes |
| build | `npm run build` | yes |
| browser | smoke check `/`, `/blog`, `/topics`, `/projects`, `/knowledge` | yes |

## Required Artifacts

- Changed-file summary.
- Commands-run summary.
- Desktop screenshot.
- Mobile screenshot.
- `/knowledge` walkthrough.
- Accessibility notes.
- Risk notes and follow-ups.
- Existing route smoke check.
- No-write-action confirmation.
- Implementer identity.

## Thread Prompt

Read `docs/ui-redesign-brief.md` and this task file first.

You own AG-01 only. Implement the Knowledge Beta V1 frontend at `/knowledge` in the assigned branch/worktree. Use existing Next.js App Router, Tailwind CSS, local components, `lucide-react`, and existing content helpers. Do not add dependencies.

Build a real page, not a placeholder. It must include the knowledge console, assistant UI states, citations, reading paths, topic map, recent updates, project connections, homepage entry, navbar entry, and API integration points.

After implementation, run the required commands and provide the required artifacts. Stop after one development round so Codex can score it with `docs/knowledge-beta-v1-plan-iteration.md`.

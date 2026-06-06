# UI Redesign Brief

## Goal

Create the first complete frontend implementation for Knowledge Beta V1 at `/knowledge`.

This is not a redesign of the whole personal website. The current Evan homepage, blog, projects, topics, RSS, admin, and content rendering flows must remain intact. The new `/knowledge` route should feel like a premium, independent product surface that still belongs visually to the existing Evan personal site.

The desired outcome is a public knowledge entry console with an AI assistant surface. It should help visitors explore Evan's public writing, topics, projects, and recommended reading paths, then make it obvious where the future RAG-backed personal intelligent copilot will connect.

## Source Of Truth

- Product plan: `docs/knowledge-beta-v1-plan.md`
- Iteration and scoring plan: `docs/knowledge-beta-v1-plan-iteration.md`
- Antigravity SOP: `C:\Users\lenovo\.codex\skills\antigravity-frontend-outsourcing\SKILL.md`

## Repository Summary

- Framework: Next.js App Router, currently `next@16.2.6`
- Package manager: npm, lockfile is `package-lock.json`
- Language: TypeScript
- React: `react@19.2.4`
- Styling system: Tailwind CSS with global styles in `src/app/globals.css`
- Component system: local React components in `src/components`
- Icons: `lucide-react`
- Animation: `framer-motion`
- Markdown/content: `gray-matter`, `react-markdown`, `remark-gfm`, `rehype-*`, Mermaid support
- Test framework: Node test runner via `node --test tests/*.test.ts`
- Dev command: `npm run dev`
- Build command: `npm run build`
- Lint command: `npm run lint`
- Test command: `npm run test`
- Browser/screenshot helper: `npm run screenshot:page`

## Branches And Worktrees

- Base branch: `master`
- Codex control branch: `codex/knowledge-beta`
- Codex worktree: `D:\Desktop\Evan's Website`
- Antigravity branch namespace: `ag/knowledge-beta-*`
- Antigravity worktree pattern: sibling worktrees such as `D:\Desktop\Evan Website AG 01 Knowledge Shell`
- Antigravity execution mode: selected by phase 03a
- Execution fallback: if Antigravity quota is exhausted, Codex may implement, but evaluation must be performed by a professional independent expert subagent.

Concurrency rule:

- Codex owns the control worktree.
- Each Antigravity thread owns exactly one AG worktree.
- Codex and Antigravity must not edit the same working tree at the same time.
- Two Antigravity threads must not own the same writable files.

Current state note:

- The control branch contains planning documents that should be committed or otherwise made available before creating implementation worktrees.
- Do not create, delete, or overwrite worktrees from inside an Antigravity task unless the handoff explicitly assigns that operation.

## Pages / Routes In Scope

| Route | Purpose | Priority | Notes |
|---|---|---:|---|
| `/knowledge` | New Knowledge Beta product console | High | Primary implementation target |
| `/` | Existing homepage | Medium | Add clear entry to `/knowledge`; do not redesign or rebuild the page |
| Global nav | Existing navigation | Medium | Add visible Knowledge Beta entry while preserving current nav behavior |

## Pages / Routes To Preserve

| Route | Requirement |
|---|---|
| `/blog` | Must continue to render, filter, search, and link posts |
| `/blog/[slug]` | Must continue to render markdown articles |
| `/topics` | Must continue to render topic index |
| `/topics/[topic]` | Must continue to render topic pages |
| `/projects` | Must continue to render projects |
| `/projects/[slug]` | Must continue to render project details |
| `/rss.xml` | Must continue to work |
| `/llms.txt` | Must continue to work |
| `/admin` | Must not be redesigned or made public beyond existing auth behavior |
| `/api/admin/**` | Must not be called from the public assistant UI |
| `/api/github` | Must not be called from the public assistant UI |

## Components And Files In Scope

Allowed frontend targets:

- `src/app/knowledge/**`
- `src/components/Knowledge*.tsx`
- `src/components/knowledge/**`
- `src/lib/knowledge.ts`
- `src/app/api/knowledge/index/route.ts`
- `src/app/api/knowledge/chat/route.ts`
- `src/components/HomePageContent.tsx`
- `src/components/Navbar.tsx`
- `src/lib/i18n.ts`
- Tests under `tests/**` if needed for content aggregation or API contract validation

The preferred structure is:

- Server route/page for `/knowledge` to load public content metadata.
- Client component for interactive console and assistant UI.
- A small `src/lib/knowledge.ts` aggregation layer that composes posts, projects, topics, and reading paths.
- API route skeletons for `GET /api/knowledge/index` and `POST /api/knowledge/chat`.

## Forbidden Files And Areas

Do not modify:

- `.env*`
- `**/*.pem`
- `**/*.key`
- `**/*secret*`
- `**/*token*`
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
- Deployment config unless Codex explicitly approves it later

Do not add dependencies unless explicitly approved.

## Non-Negotiable Behavior

- Preserve all existing route semantics.
- Preserve existing homepage identity and layout except for adding a clear `/knowledge` entry.
- Preserve existing nav theme toggle and language toggle behavior.
- Preserve existing blog filtering, search, RSS, markdown rendering, and topic pages.
- Preserve admin authentication and admin-only behavior.
- Preserve API contracts outside the new `/api/knowledge/**` routes.
- Do not introduce write-capable agent behavior.
- Do not call GitHub/admin write APIs.
- Do not introduce uploads, private notes, draft access, or publishing workflows.
- Do not implement RAG-Anything inside the Next.js runtime.
- Do not change the RAG architecture from the product plan.

## Knowledge Beta UI Requirements

The `/knowledge` page must include:

- Hero command area with a search/ask affordance.
- AI assistant chat panel.
- Streaming-ready chat states.
- Citation/source UI.
- Loading state.
- Error state.
- Rate-limited state.
- Empty state.
- Core topic map.
- Recommended reading paths.
- Recent public knowledge updates.
- Project-to-knowledge connections.
- Next reading suggestions.

The page should not look like a normal blog index. It should feel like a knowledge operating surface.

## Assistant UI Requirements

The assistant frontend should communicate the V1/V2 direction without pretending the local RAG service is already deployed.

Required states:

- Idle welcome state.
- User message.
- Assistant streaming state.
- Retrieval/status state.
- Citation list.
- Suggested read-only actions.
- Error state.
- Rate-limited state.
- Backend unavailable state.

Read-only action chips may include:

- Open related article.
- Open related project.
- Explore topic.
- Generate reading path.
- Summarize this page.
- Recommend next reading.

Prohibited actions:

- Edit content.
- Publish content.
- Create posts.
- Call GitHub write APIs.
- Call admin write APIs.
- Change site settings.

## API Integration Points

Leave clear frontend integration points for:

- `GET /api/knowledge/index`
  - returns public knowledge metadata for the console
  - can be backed by `src/lib/knowledge.ts`
- `POST /api/knowledge/chat`
  - accepts messages and optional current page context
  - will later stream assistant output, citations, and read-only actions
  - must not call admin/GitHub write APIs

The chat UI may use a local placeholder only if the API contract and all UI states are real. Do not ship a hollow page that only says the feature is coming soon.

## Visual Direction

Desired feel:

- Premium knowledge console.
- Independent product surface.
- Dense but calm.
- High signal, not decorative.
- Visually close to the existing Evan site.
- Works in light and dark mode.
- Strong hierarchy for command area, assistant panel, topic map, and reading paths.

Avoid:

- A normal blog list with a different title.
- Marketing-only hero.
- Overly decorative gradients or unrelated visual noise.
- Nested cards inside cards.
- Large one-note color palettes.
- Text that overlaps or overflows on mobile.

## Responsive Acceptance Criteria

Check at minimum:

- Mobile: 375px width
- Tablet: 768px width
- Desktop: 1440px width

Requirements:

- The assistant panel remains usable on mobile.
- Topic and reading path sections remain scannable on mobile.
- Navigation entry does not break the existing navbar.
- No text overlaps.
- No button labels overflow their containers.
- No horizontal scroll unless intentionally used for a controlled content area.
- Chat, citations, and action chips remain readable and tappable.

## Accessibility Criteria

- Use semantic landmarks and headings.
- Buttons must be buttons, links must be links.
- Interactive elements need focus states.
- Icon-only controls need accessible labels.
- The assistant input needs a visible or screen-reader label.
- Loading and error states should be perceivable.
- Color cannot be the only state indicator.

## Evaluation Protocol

Every frontend iteration is evaluated with `docs/knowledge-beta-v1-plan-iteration.md`.

Pass threshold:

- Pass: score is 88 or higher and no hard gate fails.
- Conditional pass: score is 80 to 87 and no hard gate fails. Codex may perform minimal fixes, but the work cannot merge directly.
- Not pass: score is below 80 or any hard gate fails.

Hard gates:

- Do not delete or rebuild the existing homepage.
- Do not break `/blog`, `/topics`, `/projects`, RSS, admin, or content rendering.
- Do not introduce write-capable agent behavior.
- Do not call GitHub/admin write APIs.
- Do not add unapproved dependencies.
- Do not ship only an empty shell mock.
- Do not leave mobile unusable.
- Do not omit chat/citation UI.
- Do not omit API integration points.

## Acceptance Criteria

- `/knowledge` renders as a complete first-version knowledge console.
- Homepage includes a visible `/knowledge` entry.
- Navbar includes a visible Knowledge Beta entry.
- Existing routes still work: `/`, `/blog`, `/topics`, `/projects`, `/knowledge`.
- Desktop screenshot or walkthrough is produced.
- Mobile screenshot or walkthrough is produced.
- `npm run lint` passes.
- `npm run test` passes.
- `npm run build` passes.
- No forbidden files changed.
- No new dependencies added.
- No write-capable agent actions exist.
- No GitHub/admin write APIs are called.
- Clear integration points exist for `GET /api/knowledge/index` and `POST /api/knowledge/chat`.

## QA Checklist

- Home page renders and retains its original purpose.
- Knowledge Beta entry is visible from home.
- Navbar works on desktop and mobile.
- Theme toggle still works.
- Language toggle still works.
- `/knowledge` renders in light and dark mode.
- Assistant panel shows idle, loading, streaming, citation, error, and rate-limited states.
- Reading paths link to real blog/project/topic routes.
- Topic map links to real topic routes.
- Project connections link to real project routes.
- Existing blog search/filter behavior still works.
- No console errors on `/knowledge`.
- Layout works at 375px, 768px, and 1440px.

## Commands

| Purpose | Command | Notes |
|---|---|---|
| install | `npm install` | Usually already installed in this repo |
| dev | `npm run dev` | Runs Next dev server on port 3001 |
| lint | `npm run lint` | Must pass |
| test | `npm run test` | Must pass |
| build | `npm run build` | Must pass |
| screenshot | `npm run screenshot:page` | Use when configured for visual evidence |

## Required Iteration Evidence

Every implementation round must provide:

- Changed files summary.
- Desktop screenshot.
- Mobile screenshot.
- `/knowledge` walkthrough.
- Known risks.
- `npm run lint`.
- `npm run test`.
- `npm run build`.
- Existing route smoke check: `/`, `/blog`, `/topics`, `/projects`, `/knowledge`.
- No-write-action confirmation.
- Implementer identity: Antigravity/Gemini or Codex.
- Evaluator identity. If Codex implemented the round, name the independent expert subagent or independent review surface.

## Parallel Decomposition Candidates

Candidate boundaries for phase 03:

- AG-01: Knowledge data model and API contract skeleton.
- AG-02: `/knowledge` route and console layout.
- AG-03: Assistant panel UI and state model.
- AG-04: Homepage and navbar entry integration.
- AG-05: Responsive polish, accessibility, and visual QA.

Files likely to conflict if run in parallel:

- `src/components/Navbar.tsx`
- `src/components/HomePageContent.tsx`
- `src/lib/i18n.ts`
- any shared `src/components/knowledge/**` barrel/index files if created

## Known Risks And Assumptions

- Some existing Chinese strings appear mojibake in source output. Do not expand the scope to fix global encoding issues unless Codex assigns it.
- RAG-Anything integration is a later phase and must stay outside the Next.js runtime.
- Public AI chat can create abuse/cost risk; rate-limited UI must exist even before backend integration.
- The first UI implementation may use frontend state and API skeletons, but it must not be a hollow mock.
- Antigravity quota may be exhausted. If so, Codex may continue implementation, but independent expert subagent scoring is mandatory.

## Local Antigravity Invocation Notes

- Use only approved Antigravity execution paths from the installed SOP.
- Use the Antigravity worktree as the workspace path.
- Do not write sensitive runtime details, account identifiers, tokens, local ports, or session material into repository files.
- If local invocation is unavailable, proceed with manual Markdown handoff.

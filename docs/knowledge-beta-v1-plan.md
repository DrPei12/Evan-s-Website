# Knowledge Beta V1 Plan

## Decision

Build `/knowledge` as a public beta knowledge entry point inside the existing personal website. The current homepage, blog, projects, topics, and contact flows stay intact. The new surface is a parallel product experience that makes Evan's public writing and projects explorable through a knowledge console and an AI assistant.

## Product Positioning

`/knowledge` is for public visitors first. It should answer:

- What does Evan think about?
- What has Evan built around those ideas?
- Which articles, projects, and topics connect to this question?
- Can I ask an intelligent assistant to reason with Evan's public knowledge?

The assistant is not only site search. It is a personal intelligent copilot that uses Evan's content as context, then helps visitors answer questions, draft plans, review ideas, summarize pages, and connect knowledge points.

## Route And Exposure

- Add a primary public route: `/knowledge`.
- Add a visible navigation item: `Knowledge Beta` or localized equivalent.
- Add a clear homepage entry into `/knowledge`.
- Keep the original homepage as the main identity and portfolio surface.
- Keep `/blog`, `/topics`, and `/projects` as canonical content pages.

## Content Scope

V1 uses public content only:

- `content/blog/*.md`
- `content/projects/*.md`
- `content/projects-cn/*.md` when useful for bilingual matching
- topic definitions from `src/lib/topics.ts`
- existing public metadata, RSS, sitemap, and `llms.txt`

V1 excludes:

- private notes
- drafts
- admin-only content
- GitHub write operations
- publishing workflows
- site configuration edits
- private document upload

## UI Shape

The `/knowledge` page should feel like an independent product, but visually close to the current site. It should preserve the existing brand, dark mode, typography direction, and accent color while moving toward a denser control-console layout.

Required V1 sections:

- Hero command area with search and assistant entry.
- AI chat panel with streaming answer states.
- Core topic map.
- Recommended reading paths.
- Recent public knowledge updates.
- Project to knowledge connections.
- Citation/source panel for AI answers.
- Empty, loading, error, and rate-limited states.

The page should not feel like a normal blog list. It should feel like a knowledge operating surface.

## Frontend Outsourcing Plan

The frontend implementation for `/knowledge` can be outsourced to Gemini 3.5 Flash through Antigravity. This should be treated as a bounded implementation lane, not as product ownership.

Execution source:

- Follow the installed `antigravity-frontend-outsourcing` SOP at `C:\Users\lenovo\.codex\skills\antigravity-frontend-outsourcing\SKILL.md`.
- Treat that parent skill as the orchestrator for frontend outsourcing stage detection and routing.
- Use its child phases for worktree preparation, UI brief generation, parallel task handoff, execution capability checks, review, QA, integration, and final merge readiness.
- Prefer Gemini 3.5 Flash for the frontend implementation lane.
- Use only approved Antigravity execution paths from the SOP. Do not scrape sessions, call private endpoints directly, or let Codex and Antigravity edit the same working tree at the same time.

Codex owns:

- Product requirements.
- Data contracts.
- API route contracts.
- RAG integration.
- Rate limits.
- Security boundaries.
- Final code review.
- Final verification before merge.

Antigravity/Gemini owns:

- First-pass `/knowledge` page implementation.
- Responsive layout.
- Visual polish inside the existing brand direction.
- Assistant panel UI.
- Loading, empty, error, citation, and rate-limited UI states.
- Component structure that fits the existing Next.js App Router project.

The frontend handoff prompt should include:

- This plan file as the source of truth.
- Generated Antigravity handoff artifacts from the SOP when available: `docs/ui-redesign-brief.md`, `docs/antigravity-parallel-handoff.md`, `docs/antigravity-coordinator-prompt.md`, and `docs/antigravity-tasks/AG-*.md`.
- Existing relevant files: `src/app/page.tsx`, `src/components/HomePageContent.tsx`, `src/components/Navbar.tsx`, `src/app/blog/page.tsx`, `src/components/BlogPageContent.tsx`, `src/app/topics/page.tsx`, `src/lib/blog.ts`, `src/lib/projects.ts`, and `src/lib/topics.ts`.
- Required route: `/knowledge`.
- Required visible entry from homepage and navigation.
- No write-capable agent actions.
- No new dependencies unless explicitly approved.
- Preserve existing homepage, blog, projects, topics, RSS, and admin behavior.

Acceptance criteria for the outsourced frontend:

- It builds a complete first version of the `/knowledge` UI, not a placeholder mock.
- It uses existing design tokens, theme behavior, language behavior, and component conventions where practical.
- It does not break existing routes.
- It includes mobile and desktop layouts.
- It includes realistic UI states for streaming chat and citations.
- It leaves clear integration points for `GET /api/knowledge/index` and `POST /api/knowledge/chat`.
- It avoids write actions and any GitHub/admin operations.

## Assistant Behavior

Language follows the user's input language.

The assistant must:

- Use Evan's public knowledge as grounding context.
- Answer in the user's language.
- Cite source articles, projects, or topic pages when using site knowledge.
- Say when the public knowledge base does not contain enough evidence.
- Help with synthesis, planning, critique, explanation, and recap when grounded by retrieved context.
- Stream responses.

The assistant must not:

- Modify content.
- Publish posts.
- Call GitHub write APIs.
- Change site configuration.
- Access private notes or admin-only content.
- Pretend uncited content came from Evan's knowledge base.

## Read-Only Agent Actions

V1 agent actions are read-only page operations:

- Navigate to a relevant article.
- Navigate to a relevant project.
- Navigate to a topic.
- Filter or focus a topic cluster.
- Summarize the current page.
- Generate a reading path.
- Recommend what to read next.

Actions should be represented as structured suggestions first. The UI can render them as buttons or command chips. No write action ships in V1.

## RAG Architecture

Use RAG-Anything through a Python service, not inside the Next.js runtime.

Recommended local architecture:

- Next.js renders `/knowledge`.
- Next.js API routes handle browser requests and rate limiting.
- A local Python RAG adapter wraps RAG-Anything.
- RAG-Anything handles ingestion, retrieval, and answer generation.
- Next.js streams the adapter response to the browser.

Official project: https://github.com/HKUDS/RAG-Anything

RAG-Anything is Python-first and built on LightRAG. It supports document processing, multimodal retrieval, knowledge graph behavior, hybrid retrieval, and OpenAI-compatible model configuration.

## Proposed API Surface

Next.js:

- `GET /api/knowledge/index`
  - returns public knowledge metadata for the console
- `POST /api/knowledge/chat`
  - accepts messages and optional current page context
  - rate limited
  - streams assistant output and citations

Python RAG adapter:

- `POST /query/stream`
  - accepts normalized user query, chat history, language hint, and current page context
  - returns server-sent events or chunked JSON
- `POST /ingest`
  - local development only in V1
  - rebuilds the RAG index from exported public markdown
- `GET /health`
  - confirms the local RAG service is available

## Streaming Contract

The browser should receive structured stream events:

- `status`
  - retrieval started, retrieval complete, generation started
- `delta`
  - answer text chunk
- `citation`
  - source title, URL, type, snippet if available
- `action`
  - read-only navigation or reading path suggestion
- `error`
  - user-safe error message
- `done`
  - completion marker

## Rate Limits

Public beta defaults:

- AI chat: 5 requests per minute per IP.
- AI chat: 30 requests per day per IP.
- Max prompt length: 2,000 characters.
- Max retained client history per request: 12 messages.
- Max stream duration: 60 seconds.
- Max concurrent chat streams per IP: 1.
- Non-AI knowledge index reads: 60 requests per minute per IP.

These values should be configurable by environment variables before deployment.

## Implementation Phases

### Phase 1: Knowledge Console UI And Data Model

- Add `/knowledge`.
- Add visible nav and homepage entry.
- Outsource first-pass frontend implementation to Gemini 3.5 Flash through Antigravity, following the installed `antigravity-frontend-outsourcing` SOP.
- Build a real console UI, not a placeholder.
- Add content aggregation helpers for posts, projects, topics, and reading paths.
- Add assistant panel UI with streaming, citation, loading, error, and rate-limited states.
- Add API route shapes with typed request and response contracts.
- Review and integrate the outsourced frontend before moving to RAG integration.

### Phase 2: Local RAG-Anything Integration

- Add a Python adapter service outside the Next.js request lifecycle.
- Export public markdown into an ingestion corpus.
- Ingest blog, project, and topic metadata into RAG-Anything.
- Connect `POST /api/knowledge/chat` to the local RAG adapter.
- Validate streaming answers with citations.

### Phase 3: Beta Hardening

- Add rate limiting.
- Add request validation and safe error handling.
- Add tests for content aggregation, API validation, and read-only action contracts.
- Run lint, tests, and production build.
- Keep the beta label visible.

### Phase 4: Deployment Prep

- Decide independent backend hosting for the Python RAG service.
- Configure secrets and model provider.
- Add monitoring around RAG latency, errors, and rate-limit hits.
- Keep local mode documented for development.

## MVP Success Criteria

V1 is successful when:

- `/knowledge` works as a high-quality public knowledge entry console.
- Existing homepage, blog, topics, projects, RSS, and deployment flow still work.
- Visitors can browse public knowledge by topic, project, and recommended path.
- The assistant UI is complete and supports streaming states.
- Local RAG-Anything answers real questions over public site content.
- Answers cite sources.
- The assistant follows the user's language.
- Read-only actions are represented safely.
- Public chat is rate limited.
- No write-capable agent action is shipped.

## Key Risks

- RAG-Anything is Python-first, so deployment needs a separate backend service.
- Public AI chat can create cost and abuse risk without strict limits.
- Citation quality matters more than answer cleverness.
- The assistant must not blur the line between Evan-sourced knowledge and general model reasoning.
- Existing Chinese encoding issues should be checked before expanding the knowledge surface.
- Outsourced frontend work can drift from product intent unless the handoff prompt, acceptance criteria, and review loop stay strict.

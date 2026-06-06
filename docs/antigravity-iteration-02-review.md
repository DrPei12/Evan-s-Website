### Iteration 2 Review

Score: 74/100
Hard gates: FAIL
Decision: continue

Breakdown:
- Information architecture: 16/20
- Visual quality and product feel: 14/20
- Assistant experience: 14/20
- Knowledge connection quality: 12/15
- Responsive execution: 7/10
- Integration readiness: 7/10
- Safety and scope control: 4/5

Must Fix:
- Make `npm run lint` pass with zero errors and zero warnings. Current blockers include `no-explicit-any`, unused imports, unused variables, and unused catch bindings in:
  - `src/app/api/knowledge/chat/route.ts`
  - `src/components/knowledge/KnowledgeConsoleClient.tsx`
  - `src/lib/knowledge.ts`
  - `tests/knowledge.test.ts`
- Make `npm run test` pass. Current failure is caused by Node's built-in test runner being unable to resolve the `@/lib/*` aliases imported by `src/lib/knowledge.ts`.
- Remove all public QA/simulation controls from `/knowledge`. The public UI must not show "QA Mode" or expose `trigger-error`, `trigger-rate-limit`, or `trigger-unavailable` behavior through visitor-facing controls.
- Remove explicit `any` types from the chat route and client. Use typed SSE payload helpers and `unknown`/narrowing for caught errors.
- Keep the generated `/knowledge` page complete, but do not add new dependencies, do not rebuild the existing homepage, and do not touch write/admin/GitHub behavior.

Should Improve:
- Replace newly introduced broken/mojibake copy with clean, intentional product copy. Prefer English fallback copy unless reliable localized source strings already exist.
- Reduce the homepage entry to a confident visible entry point that does not feel like a separate marketing landing page bolted into the existing homepage.
- Make assistant states feel product-native: streaming, citations, loading, error, rate-limited, and backend-unavailable states should exist without exposing internal testing controls.
- Keep API contracts clear and stable:
  - `GET /api/knowledge/index`
  - `POST /api/knowledge/chat`

Nice To Have:
- Tighten visual hierarchy in the knowledge console so topics, blog, projects, and reading paths are scannable at a glance.
- Add small affordances for "next reading" and "follow this path" that feel like knowledge exploration rather than a static directory.

Evidence:
- `npm run build`: PASS. The app builds successfully and includes `/knowledge`, `/api/knowledge/index`, and `/api/knowledge/chat`.
- `npm run lint`: FAIL. The command reports 2 lint errors and 10 warnings.
- `npm run test`: FAIL. `tests/knowledge.test.ts` cannot import `@/lib/blog` through `src/lib/knowledge.ts`.
- Public QA leakage confirmed in `src/components/knowledge/KnowledgeConsoleClient.tsx`: `simulationMode`, "QA Mode", `trigger-error`, `trigger-rate-limit`, and `trigger-unavailable` are still present.

Next Development Prompt:
- Continue in the same worktree and same implementation direction. Do not restart the UI direction, do not expand scope, and do not add dependencies.
- Fix only the blockers listed above:
  1. Make lint clean with zero warnings.
  2. Make tests pass under the existing test command.
  3. Remove public QA/simulation controls and trigger strings from visitor-facing code.
  4. Replace explicit `any` with safe typed helpers.
  5. Clean broken/mojibake strings introduced by this feature.
- Preserve the complete `/knowledge` page, the nav/homepage entry point, the readonly assistant scope, citations UI, streaming UI, and the two API integration points.
- After changes, provide evidence for:
  - changed files summary
  - `npm run lint`
  - `npm run test`
  - `npm run build`
  - no-write-action confirmation

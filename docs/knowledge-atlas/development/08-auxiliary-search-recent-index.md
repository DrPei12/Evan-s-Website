# 08 Auxiliary Search, Recent Updates, and Index Mode

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 8

## Goal

Add practical non-3D entrances: search, recent updates, and complete index/list mode. These entrances are secondary to the atlas, but they are essential for visitors who already know what they want, for accessibility, and for mobile fallback.

## Scope

- Search/filter over planets, continents, entries, related posts, and projects.
- Recent updates list.
- Index/list mode.
- Empty state and no-results state.
- URL-friendly links into planet/continent/entry states.

## Non-Goals

- No full-text site search engine in V1 unless already available.
- No vector search.
- No RAG chat.
- No real-time signal feed.
- No signal/revision automation beyond data already present.

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
- [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md)

## Output Files or Modules

Recommended outputs:

- `src/components/knowledge-atlas/AtlasSearch.tsx`
- `src/components/knowledge-atlas/RecentAtlasUpdates.tsx`
- `src/components/knowledge-atlas/AtlasIndexMode.tsx`
- Helper functions in `src/lib/knowledgeAtlas.ts`

## Dependencies

- Depends on [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md).
- Depends on [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md).
- Feeds [11 Accessibility, Reduced Motion, and Responsive QA](./11-accessibility-responsive-qa.md).

## Development Tasks

1. Add search input with accessible label.
2. Implement lightweight local filtering across atlas data.
3. Rank matches by title, planet, continent, entry summary, related post/project title.
4. Render search results with destination links.
5. Add recent updates from latest entries/posts/projects.
6. Include revision updates once revision notes exist.
7. Add complete index/list mode grouped by planet and continent.
8. Add empty/no-results states.
9. Ensure links preserve URL state.

## Acceptance Criteria

- Search can find planets, continents, and entries.
- Search result links open the correct atlas state.
- Recent updates show latest posts/projects and atlas entries.
- Index mode exposes all public planets, continents, and entries without 3D.
- No-results state is clear.
- Mobile auxiliary panel is usable.

## Review Gate

- PRD alignment review: confirm auxiliary entrances are secondary, not competing with atlas.
- Engineering review: confirm search remains lightweight and maintainable.
- Design/UX review: confirm search/recent/index do not overwhelm the orbit or planet surface.
- Accessibility review: confirm search input and results are keyboard usable.

## Test Gate

- targeted tests: filtering helpers, recent-update ordering, index grouping, and result URLs.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify search, recent updates, and index mode on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Search feels weak without full text | Scope it as atlas search, not site search. | Rename to "Filter atlas" in V1. |
| Recent updates over-promises signal freshness | Use latest posts/projects first. | Hide signal/revision updates until data is ready. |
| Index mode duplicates planet UI | Keep it plain and utility-focused. | Move index mode into a drawer. |

## Links

- Previous: [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
- Next: [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)
- QA consumer: [11 Accessibility, Reduced Motion, and Responsive QA](./11-accessibility-responsive-qa.md)

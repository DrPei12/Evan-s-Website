# 07 Entry Detail and Content Cards

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 7

## Goal

Make atlas entries credible. Cards and details must show what the entry is, how certain it is, where its evidence comes from, which posts/projects support it, and whether it has revision or stale status.

## Scope

- Entry card component.
- Entry detail panel on desktop.
- Entry detail full-screen sheet on mobile.
- Status labels.
- Priority labels for frontier signals.
- Source links.
- Related posts and projects.
- Revision notes.
- Staleness labels.
- Entry URL state integration.

## Non-Goals

- No full markdown renderer for long wiki pages unless needed.
- No editing UI.
- No user comments.
- No automated source checking.

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md)
- [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md)

## Output Files or Modules

Recommended outputs:

- `src/components/knowledge-atlas/AtlasEntryCard.tsx`
- `src/components/knowledge-atlas/AtlasEntryDetail.tsx`
- `src/components/knowledge-atlas/EntryStatusBadge.tsx`
- `src/components/knowledge-atlas/SourceLinkList.tsx`
- `src/components/knowledge-atlas/RelatedEvidence.tsx`

## Dependencies

- Depends on [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md).
- Depends on [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md).
- Feeds [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md).
- Feeds [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md).

## Development Tasks

1. Build entry card layout.
2. Build detail panel/sheet.
3. Render type, status, priority, summary, and judgment.
4. Render source links with source type.
5. Render related blog post links.
6. Render related project links.
7. Render revision notes and staleness label when present.
8. Wire entry open/close to URL state.
9. Add mobile sheet behavior.
10. Add safe empty states for missing optional fields.

## Acceptance Criteria

- Every real entry card shows type, status, title, and summary.
- Signal cards show priority.
- Entry details show sources when present.
- Entry details show related posts/projects when present.
- Revised or stale entries visibly show revision/stale metadata.
- Entry URL state opens the correct detail.
- Mobile entry detail is readable and dismissible.

## Review Gate

- PRD alignment review: confirm entry fields match PRD and maintenance workflow.
- Design/UX review: confirm evidence density is clear but not overwhelming.
- Engineering review: confirm detail state is not duplicated across components.
- Accessibility review: confirm detail panel focus handling, escape/close behavior, and link labels.

## Test Gate

- targeted tests: card rendering by entry type, URL-driven entry open, source rendering, related content rendering, and revision metadata.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify cards and detail state on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Cards become too dense | Keep core fields on cards and move evidence to detail. | Hide secondary metadata behind detail. |
| Status labels feel performative | Use neutral labels and tie them to real fields. | Show status only in detail until content improves. |
| Mobile detail sheet traps focus | Use accessible dialog/sheet pattern. | Fall back to inline expanded detail. |

## Links

- Previous: [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md)
- Related: [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md)
- Next: [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md)

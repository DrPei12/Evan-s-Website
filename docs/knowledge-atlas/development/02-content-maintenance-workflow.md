# 02 Content Maintenance Workflow

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 2

## Goal

Turn the PRD's Entry SOP, Staleness Policy, and Revision Cadence into concrete authoring rules, data fields, and review checks. This phase makes the atlas maintainable before cards and detail views render maintenance metadata.

## Scope

- Add entry authoring checklist documentation.
- Ensure atlas entry types support public/internal/deferred decisions.
- Add stale label, review date, and revision note fields.
- Add helper functions for due-review and stale content.
- Define how recent updates will later include revisions.
- Prepare for future `log.md` or wiki log output without implementing LLM ingestion.

## Non-Goals

- No admin CMS.
- No automated scheduled job.
- No internal wiki implementation.
- No source crawling.
- No public editing UI.

## Input Documents

- [Knowledge Atlas PRD](../prd.md), especially section `7.7A Public Atlas Maintenance Workflow`
- [01 IA and Data Foundation](./01-ia-data-foundation.md)

## Output Files or Modules

Recommended outputs:

- Updates to `src/lib/knowledgeAtlasTypes.ts` or `src/lib/knowledgeAtlas.ts`
- Optional docs: `docs/knowledge-atlas-entry-sop.md`, only if the SOP becomes too long for code comments.
- Tests in `tests/knowledgeAtlas.test.ts`

## Dependencies

- Depends on [01 IA and Data Foundation](./01-ia-data-foundation.md).
- Feeds [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md).
- Feeds [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md).

## Development Tasks

1. Add fields:
   - `createdAt`
   - `lastUpdated`
   - `lastReviewed`
   - `nextReviewDue`
   - `staleness`
   - `revisionNotes`
   - `visibility`, if useful for public/internal/deferred separation.
2. Add `AtlasRevisionNote` type from PRD.
3. Add `staleness` values: `fresh`, `needs-review`, `stale`, `archived`.
4. Add helpers:
   - `getEntriesDueForReview`
   - `getStaleEntries`
   - `getPublicAtlasEntries`
   - `getDeferredEntries`, if deferred entries are represented in code.
   - `getRecentRevisionUpdates`
5. Add tests for review date parsing and stale label behavior.
6. Document authoring checklist in code comments or a short docs file.
7. Ensure every seed entry has sensible maintenance metadata.

## Acceptance Criteria

- Every public seed entry has `lastUpdated`.
- Time-sensitive entry types have `lastReviewed` or `nextReviewDue`.
- Revision notes can store date, summary, reason, evidence links, previous status, and next status.
- Archived entries do not appear in default prominent lists.
- Due-review helper can identify entries whose review date has passed.
- No internal/private/deferred entry appears in public atlas output by accident.

## Review Gate

- PRD alignment review: confirm Entry SOP, Staleness Policy, and Revision Cadence are represented.
- Engineering review: confirm maintenance fields do not overcomplicate V1.
- Content review: confirm visible status/staleness labels are honest.

## Test Gate

- targeted tests: due-review helpers, stale label behavior, public filtering, and revision-note shape.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: not applicable to data-only output yet; downstream card/detail phases must verify maintenance labels on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Maintenance fields become unused clutter | Only require fields that entry views will display or future phases need. | Remove optional fields and keep SOP in docs only. |
| Public/internal boundary is unclear | Use explicit `visibility` or a public-only export helper. | Hide all non-public entries from UI until reviewed. |
| Stale labels make prototype look incomplete | Use clear labels and only mark truly outdated content stale. | Temporarily show stale labels only in detail views. |

## Links

- Previous: [01 IA and Data Foundation](./01-ia-data-foundation.md)
- Later consumer: [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
- Later consumer: [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md)

# 01 IA and Data Foundation

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 1

## Goal

Create the information architecture and data foundation for the full Knowledge Atlas. This phase defines the six planets, their continents, entry types, status fields, source links, related posts/projects, and visual metric inputs before UI work depends on them.

## Scope

- Create a structured atlas data module.
- Define `LocaleText`, `AtlasPlanet`, `AtlasContinent`, `AtlasEntry`, status, priority, source, and revision types.
- Seed all six planets and all PRD-defined continents.
- Seed a small set of real entries mapped to existing blog posts and projects.
- Add helper functions to retrieve planets, continents, entries, related posts, related projects, recent updates, and visual metric inputs.
- Keep support for future internal wiki data.

## Non-Goals

- No 3D implementation.
- No final UI polish.
- No search UI.
- No automated LLM wiki ingestion.
- No public write/admin actions.

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [Knowledge Atlas Development Plan](../development-plan.md)
- Existing content under `content/blog`
- Existing content under `content/projects`
- Existing topic reference in `src/lib/topics.ts`, used only as reference because current localized copy is not reliable.

## Output Files or Modules

Recommended outputs:

- `src/lib/knowledgeAtlas.ts`
- `src/lib/knowledgeAtlasTypes.ts`, if types become large.
- `tests/knowledgeAtlas.test.ts`

No UI files should be required in this phase.

## Dependencies

- Depends on PRD only.
- Blocks all later phases.
- Feeds [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md), [03 Bilingual and i18n Repair](./03-bilingual-i18n-repair.md), [04 URL State and Routing](./04-url-state-routing.md), and all UI work.

## Development Tasks

1. Define atlas TypeScript types.
2. Add six planets with bilingual titles, descriptions, slugs, and default continents.
3. Add all continent definitions from the PRD.
4. Add status and priority label maps.
5. Add seed entries for each planet using current blog/project content.
6. Add source link structure and related post/project slug fields.
7. Add visual metric fields or helper inputs, but do not implement final visual encoding yet.
8. Add helpers:
   - `getAtlasPlanets`
   - `getAtlasPlanet`
   - `getAtlasContinent`
   - `getAtlasEntries`
   - `getEntriesForPlanet`
   - `getEntriesForContinent`
   - `getRelatedPostsForEntry`
   - `getRelatedProjectsForEntry`
   - `getRecentAtlasUpdates`
9. Add validation tests for slug uniqueness, default continent validity, related slug shape, required bilingual fields, and status values.

## Acceptance Criteria

- All six planets exist.
- Every planet has at least one continent and a valid default continent.
- Every continent belongs to exactly one planet in the static IA.
- Every seed entry has a type, status, bilingual title, bilingual summary, planet mapping, continent mapping, and last updated date.
- Real entries that use external claims have at least one source or related post/project.
- Tests fail if any slug is duplicated or any default slug points to a missing object.
- No mojibake appears in atlas data.

## Review Gate

- PRD alignment review: confirm six planets and all continent names match PRD.
- Engineering review: confirm data model is clear, typed, and not over-coupled to UI.
- Content review: confirm seed entries are honest and not pretending placeholder data is real.

## Test Gate

- targeted tests: atlas helper tests for slug uniqueness, required bilingual fields, default continent validity, and related content references.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: not applicable to data-only output yet; downstream UI phases must verify this data renders on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Data model becomes too broad | Keep V1 fields close to PRD and defer unused fields. | Revert new module and replace with smaller typed config. |
| Manual seed entries become hard to maintain | Use a narrow seed set and clear source fields. | Remove low-confidence seed entries. |
| Existing topic data leaks corrupted Chinese | Do not import localized strings from `src/lib/topics.ts` into atlas copy. | Replace with new atlas-owned locale data. |

## Links

- Next: [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md)
- Parallel after this: [03 Bilingual and i18n Repair](./03-bilingual-i18n-repair.md), [04 URL State and Routing](./04-url-state-routing.md)

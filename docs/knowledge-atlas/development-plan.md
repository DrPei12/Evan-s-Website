# Knowledge Atlas Development Plan

Status: Draft V1  
Created: 2026-06-09  
Source PRD: [Knowledge Atlas PRD](./prd.md)
Design brief: [Knowledge Atlas Design Brief](./design-brief.md)

## Purpose

This document is the execution bridge between the Knowledge Atlas PRD and implementation work. It keeps the full product direction intact: 2.5D Knowledge Atlas, six planets, URL state, bilingual content, auxiliary entrances, data-driven visual encoding, accessibility, and phased release.

It does not reduce scope. It turns the PRD into ordered development phases with dependencies, deliverables, review gates, and test gates.

The [Knowledge Atlas Design Brief](./design-brief.md) is the design bridge between PRD and UI implementation. UI phases should use it for low-fidelity prototype scope, visual direction, interaction rules, responsive behavior, accessibility requirements, and design review criteria.

## Recommended Execution Order

| Order | Plan | Depends On | Why This Comes Here |
| --- | --- | --- | --- |
| 1 | [IA and Data Foundation](./development/01-ia-data-foundation.md) | PRD | Defines planets, continents, entries, statuses, source links, and data contracts before any UI. |
| 2 | [Content Maintenance Workflow](./development/02-content-maintenance-workflow.md) | 1 | Turns Entry SOP, Staleness Policy, and Revision Cadence into usable data and authoring rules. |
| 3 | [Bilingual and i18n Repair](./development/03-bilingual-i18n-repair.md) | 1 | Fixes trust-breaking Chinese copy and creates one localization path before UI spreads strings. |
| 4 | [URL State and Routing](./development/04-url-state-routing.md) | 1 | Makes planet, continent, and entry state shareable and restorable before full UI composition. |
| 5 | [2D Fallback and Proof Experience](./development/05-2d-fallback-proof-experience.md) | 1, 3, 4 | Proves the content experience works without 3D. This is the credibility baseline. |
| 6 | [Planet Surface and Continent Views](./development/06-planet-surface-continent-views.md) | 5 | Builds the main 2D browsing experience inside each planet. |
| 7 | [Entry Detail and Content Cards](./development/07-entry-detail-content-cards.md) | 2, 5, 6 | Makes status, source, related posts/projects, and revisions visible to users. |
| 8 | [Auxiliary Search, Recent Updates, and Index Mode](./development/08-auxiliary-search-recent-index.md) | 5, 7 | Adds efficient non-3D entry points after core content shape exists. |
| 9 | [3D Orbit and Transition Layer](./development/09-3d-orbit-transition-layer.md) | 5, 6 | Adds the 2.5D entry feeling as enhancement over a working 2D product. |
| 10 | [Data-Driven Visual Encoding](./development/10-data-driven-visual-encoding.md) | 1, 7, 9 | Connects planet size, satellites, rings, glow, dark zones, and orbit behavior to real data. |
| 11 | [Accessibility, Reduced Motion, and Responsive QA](./development/11-accessibility-responsive-qa.md) | 5, 8, 9, 10 | Hardens the whole experience across desktop, mobile, keyboard, reduced motion, and fallback paths. |

## Dependency Map

```mermaid
flowchart TD
  PRD["Knowledge Atlas PRD"] --> IA["01 IA and Data Foundation"]
  IA --> MW["02 Content Maintenance Workflow"]
  IA --> I18N["03 Bilingual and i18n Repair"]
  IA --> URL["04 URL State and Routing"]
  I18N --> Proof["05 2D Fallback and Proof Experience"]
  URL --> Proof
  IA --> Proof
  Proof --> Surface["06 Planet Surface and Continent Views"]
  MW --> Entry["07 Entry Detail and Content Cards"]
  Surface --> Entry
  Entry --> Aux["08 Search, Recent Updates, Index Mode"]
  Surface --> Orbit["09 3D Orbit and Transition Layer"]
  Entry --> Encoding["10 Data-Driven Visual Encoding"]
  Orbit --> Encoding
  Proof --> QA["11 Accessibility, Reduced Motion, Responsive QA"]
  Aux --> QA
  Orbit --> QA
  Encoding --> QA
```

## Phase Deliverables

| Phase | Core Deliverables |
| --- | --- |
| 1 | Atlas data module, planet/continent schema, seed entries, source/project/post mapping. |
| 2 | Public/internal/deferred rules, entry authoring checklist, stale/revision metadata fields. |
| 3 | Repaired Chinese labels, structured locale text, no mojibake in atlas UI copy. |
| 4 | Query-state parser, URL writer, invalid-state handling, direct-link restore behavior. |
| 5 | 2D planet list, continent navigation, route shell, fallback proof experience. |
| 6 | Planet header, mini navigation placeholder, continent pages, active continent views. |
| 7 | Entry cards, detail panel/sheet, source/status/revision display. |
| 8 | Search/filter, recent updates, index/list mode. |
| 9 | Orbit view, slow revolution, click-to-enter, atmosphere transition, mini star map. |
| 10 | Visual metrics computation and mapping to planet size, satellites, rings, glow, dark zones. |
| 11 | Accessibility pass, reduced-motion pass, responsive QA, desktop/mobile smoke checks. |

## Cross-Phase Review Gates

Every phase must pass:

- PRD alignment review.
- Engineering review.
- Targeted tests for changed behavior.
- Lint, typecheck, and build if code changed.
- Documentation update if the implementation changes plan assumptions.

UI phases must also pass:

- Design/UX review.
- Design brief alignment review.
- Accessibility review.
- Desktop smoke check.
- Mobile smoke check.
- Reduced-motion check if motion or transitions are involved.

## Risks

| Risk | Affected Plans | Mitigation |
| --- | --- | --- |
| 3D distracts from credibility | 09, 10, 11 | Keep 2D proof complete. Treat 3D as enhancement. |
| Content model becomes too manual | 01, 02, 07 | Use structured fields now and prepare for future wiki/log ingestion. |
| Chinese copy remains corrupted | 03, 05, 06, 07 | Block UI release until atlas-visible strings pass i18n review. |
| URL state becomes brittle | 04, 05, 09 | Centralize parse/write logic and test invalid query states. |
| Planet visuals imply false data | 10 | Separate real metrics from placeholder metrics and show safe defaults. |
| Mobile interaction becomes cramped | 05, 06, 07, 09, 11 | Use 2D mobile-first fallback and full-screen entry sheet. |
| Maintenance workflow is ignored | 02, 07, 08 | Make stale/revision/status fields visible in cards and details. |

## Global Acceptance Criteria

The whole first prototype is ready when:

- `/knowledge` shows the full Knowledge Atlas direction from the PRD.
- All six planets exist.
- The 2D content path is complete without 3D.
- The 3D orbit and transition layer enhances the experience without blocking content.
- Planet, continent, and entry URL state works.
- Search, recent updates, and index mode exist as auxiliary entrances.
- Entry details show status, sources, related posts/projects, and revision notes when present.
- Chinese and English UI labels are correct.
- Reduced-motion and mobile paths are usable.
- Data-driven visual encoding uses documented metrics or marked placeholder values.
- Existing site routes are not broken.

## Recommended Next Development Entry

Start with [01 IA and Data Foundation](./development/01-ia-data-foundation.md). Do not start with 3D. The atlas needs a stable content and state model before motion work.

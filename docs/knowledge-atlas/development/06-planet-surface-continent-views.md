# 06 Planet Surface and Continent Views

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 6

## Goal

Build the 2D planet surface and continent browsing experience. This phase turns each planet from a simple list item into a structured domain page with a default continent, continent navigation, and content sections.

## Scope

- Planet header with bilingual title and description.
- Continent navigation.
- Active continent overview.
- Entry grid/list for selected continent.
- Mini star-map placeholder or 2D planet switcher for navigation before 3D mini map exists.
- Desktop and mobile layouts.

## Non-Goals

- No 3D mini star map yet.
- No final entry detail panel.
- No data-driven visual encoding.
- No automated content maintenance UI.

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)

## Output Files or Modules

Recommended outputs:

- `src/components/knowledge-atlas/PlanetSurface.tsx`
- `src/components/knowledge-atlas/ContinentNav.tsx`
- `src/components/knowledge-atlas/ContinentOverview.tsx`
- `src/components/knowledge-atlas/MiniPlanetNav.tsx`

## Dependencies

- Depends on [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md).
- Feeds [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md).
- Feeds [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md), which will replace or enhance the mini navigation.

## Development Tasks

1. Render planet header from atlas data.
2. Render continent navigation with active state.
3. Connect continent selection to URL state.
4. Render continent description and entry counts.
5. Render entries for the selected continent using basic cards.
6. Add same-page planet switching through mini navigation.
7. Add mobile horizontal planet switcher.
8. Add empty/low-content states that do not pretend content exists.
9. Check text wrapping for bilingual labels.

## Acceptance Criteria

- Each planet page shows the correct default continent.
- User can switch continents without losing planet context.
- URL updates when active continent changes.
- Mobile planet switcher is usable.
- Continent labels do not overflow cards or tabs.
- Empty states are honest and non-promotional.

## Review Gate

- PRD alignment review: confirm planet and continent structure exactly matches PRD.
- Design/UX review: confirm subdomains feel like thinking structure, not content-type buckets.
- Engineering review: confirm components can later support 3D mini map without rewrite.
- Accessibility review: confirm tabs/nav controls have clear focus and labels.

## Test Gate

- targeted tests: planet/continent selection, default continent fallback, and empty-state rendering if component tests are available.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify every planet surface on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Continents feel like too much information | Use default continent plus compact navigation. | Collapse secondary continents behind "More". |
| Planet switcher competes with content | Keep mini navigation compact. | Move switcher into a drawer on small screens. |
| Placeholder continents reduce trust | Label limited content clearly and route users to real entries. | Hide continents without public-ready entries until seeded. |

## Links

- Previous: [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)
- Next: [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
- Later enhancement: [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)

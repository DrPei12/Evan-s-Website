# 05 2D Fallback and Proof Experience

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 5

## Goal

Build a complete 2D Knowledge Atlas experience that works before any 3D layer exists. This is the credibility baseline: if WebGL, motion, or the orbit layer fails, visitors can still understand the planets, continents, entries, sources, and project evidence.

## Scope

- Create `/knowledge` route shell.
- Render all six planets as 2D navigable items.
- Render selected planet and default continent using URL state.
- Provide basic planet-to-continent navigation.
- Provide placeholder slots for entry cards and detail.
- Support desktop and mobile layout.
- Support reduced-motion users by default.

## Non-Goals

- No 3D orbit.
- No final data-driven visual encoding.
- No advanced search.
- No complete entry detail UI, which is handled in [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md).

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [01 IA and Data Foundation](./01-ia-data-foundation.md)
- [03 Bilingual and i18n Repair](./03-bilingual-i18n-repair.md)
- [04 URL State and Routing](./04-url-state-routing.md)

## Output Files or Modules

Recommended outputs:

- `src/app/knowledge/page.tsx`
- `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- `src/components/knowledge-atlas/PlanetList.tsx`
- `src/components/knowledge-atlas/AtlasShell.tsx`
- Initial styles in existing CSS/Tailwind patterns.

## Dependencies

- Depends on [01 IA and Data Foundation](./01-ia-data-foundation.md).
- Depends on [03 Bilingual and i18n Repair](./03-bilingual-i18n-repair.md).
- Depends on [04 URL State and Routing](./04-url-state-routing.md).
- Feeds [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md), [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md), and [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md).

## Development Tasks

1. Add `/knowledge` route.
2. Load atlas data on the page.
3. Render 2D atlas overview with six planets.
4. Render selected planet based on URL state.
5. Render default continent when no continent query is present.
6. Add basic language-aware labels.
7. Add mobile-first layout.
8. Add accessible buttons/links for every planet.
9. Add empty-state messaging for planets or continents with limited seed entries.
10. Ensure the 2D experience can stand alone without any 3D layer.

## Acceptance Criteria

- `/knowledge` loads and shows all six planets.
- A visitor can select any planet using HTML controls.
- Direct URL state can render selected planet and continent.
- The page works with reduced motion.
- Mobile view does not depend on tiny orbit controls.
- No important content is inside canvas.
- Existing site routes still render.

## Review Gate

- PRD alignment review: confirm six planets and default continents match PRD.
- Engineering review: confirm route and component structure are simple and reusable.
- Design/UX review: confirm 2D layout feels like a knowledge atlas, not a generic blog category page.
- Accessibility review: confirm planet controls are keyboard reachable.

## Test Gate

- targeted tests: route/component tests for overview, planet selection, fallback content, and invalid URL recovery where feasible.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify `/knowledge` on desktop and mobile.
- reduced-motion check: verify 2D fallback remains usable when motion is reduced.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| 2D page feels too plain | Use atlas IA, strong cards, and evidence links, not decorative overload. | Keep 2D functional and defer visual richness to later phases. |
| URL state and component state diverge | Drive selected state from routing helpers. | Simplify to server-derived initial state plus client updates. |
| Mobile layout gets cramped | Use stacked sections and horizontal planet switcher. | Hide dense metadata on mobile cards and expose it in detail. |

## Links

- Previous: [04 URL State and Routing](./04-url-state-routing.md)
- Next: [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md)
- Later enhancement: [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)

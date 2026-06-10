# 09 3D Orbit and Transition Layer

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 9

## Goal

Add the 2.5D entry feeling: orbiting planets, slow revolution, planet focus, short fly-in transition, atmosphere/cloud transition, and mini star-map navigation after entry. This layer enhances the complete 2D product. It must never block content.

## Scope

- Full orbit view for `/knowledge`.
- Slow planet revolution.
- Click-to-enter transition.
- Atmosphere/cloud transition.
- Mini star map after entering a planet.
- Reduced-motion behavior.
- WebGL/canvas fallback.
- Mobile-friendly simplification.

## Non-Goals

- No pure 3D planet terrain.
- No game mechanics.
- No NPCs, quests, points, or achievements.
- No important text rendered only in canvas.
- No final data-driven visual encoding, handled in [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md).

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)
- [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md)
- [04 URL State and Routing](./04-url-state-routing.md)

## Output Files or Modules

Recommended outputs:

- `src/components/knowledge-atlas/OrbitStage.tsx`
- `src/components/knowledge-atlas/OrbitPlanet.tsx`
- `src/components/knowledge-atlas/AtlasTransition.tsx`
- `src/components/knowledge-atlas/MiniStarMap.tsx`
- Optional 3D utility module.

Dependency decision:

- If using Three.js or React Three Fiber, document the dependency choice before adding it.
- If using CSS/Canvas/Framer for V1, document why it is enough.

## Dependencies

- Depends on [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md).
- Depends on [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md).
- Uses [04 URL State and Routing](./04-url-state-routing.md).
- Feeds [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md).
- Feeds [11 Accessibility, Reduced Motion, and Responsive QA](./11-accessibility-responsive-qa.md).

## Development Tasks

1. Decide rendering approach: Three.js/R3F, canvas, CSS, or hybrid.
2. Build orbit stage with six planets.
3. Add slow revolution and pause/focus behavior.
4. Add click handler that updates route state.
5. Add short transition from orbit to planet surface.
6. Add cloud/atmosphere visual transition.
7. Add mini star map for entered state.
8. Add reduced-motion path that skips fly-in.
9. Add WebGL/canvas failure fallback to 2D view.
10. Add mobile simplification.

## Acceptance Criteria

- `/knowledge` shows orbiting planets in full-motion mode.
- Clicking a planet opens the correct planet URL state.
- Transition duration stays within the PRD target range.
- Reduced-motion users skip or greatly simplify transition.
- Mini star map lets users switch planets after entry.
- Content remains accessible through 2D controls.
- Mobile does not require tiny 3D click targets.

## Review Gate

- PRD alignment review: confirm 3D is entry feeling, not content carrier.
- Design/UX review: confirm animation feels restrained and professional.
- Engineering review: confirm rendering choice is maintainable and performance-aware.
- Accessibility review: confirm fallback and keyboard path remain intact.

## Test Gate

- targeted tests: route updates from planet clicks, mini star-map navigation, transition state, and fallback behavior where feasible.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify orbit, transition, and entered mini star map on both breakpoints.
- reduced-motion check: verify fly-in is skipped or simplified.
- WebGL/canvas fallback check, if rendering approach uses WebGL/canvas.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| 3D performance hurts page load | Lazy-load orbit and keep 2D fallback first. | Disable orbit and render 2D atlas overview. |
| Animation feels gimmicky | Keep short, restrained, skippable. | Replace with CSS fade/scale transition. |
| New 3D dependency increases complexity | Decide dependency explicitly and keep orbit isolated. | Remove dependency and keep CSS/Canvas star map. |

## Links

- Previous: [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md)
- Depends on: [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)
- Next: [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md)

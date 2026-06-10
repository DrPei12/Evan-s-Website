# 04 URL State and Routing

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 4

## Goal

Implement URL state so planet, continent, and entry selections are shareable, restorable, and compatible with same-page transitions.

## Scope

- Parse `/knowledge` query parameters.
- Support `planet`, `continent`, and `entry`.
- Restore state on refresh.
- Update query state when users select planets, continents, and entries.
- Handle invalid slugs safely.
- Keep URL state compatible with reduced-motion and direct-link behavior.

## Non-Goals

- No separate dynamic routes for each planet in V1.
- No server-side content generation per entry.
- No 3D transition logic.
- No analytics implementation, though hooks can be left ready.

## Input Documents

- [Knowledge Atlas PRD](../prd.md), section `7.3 URL State`
- [01 IA and Data Foundation](./01-ia-data-foundation.md)

## Output Files or Modules

Recommended outputs:

- `src/lib/knowledgeAtlasRouting.ts`
- Tests for routing helpers.
- Integration into `/knowledge` route in later UI phases.

## Dependencies

- Depends on [01 IA and Data Foundation](./01-ia-data-foundation.md).
- Should complete before [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md).
- Feeds [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md).

## Development Tasks

1. Define route state type:
   - no planet
   - planet only
   - planet plus continent
   - planet plus continent plus entry
2. Implement parser from search params to route state.
3. Implement serializer from route state to search params.
4. Validate slugs against atlas data.
5. Define fallback behavior:
   - invalid planet: return orbit/home state with safe message.
   - invalid continent: use planet default continent.
   - invalid entry: show continent without detail panel.
6. Add tests for valid, partial, invalid, and empty states.
7. Define direct-link behavior for motion:
   - direct link may skip full fly-in.
   - in-app click can play transition.

## Acceptance Criteria

- `/knowledge` resolves to orbit state.
- `/knowledge?planet=rag` resolves to RAG default continent.
- `/knowledge?planet=rag&continent=knowledge-compilation` resolves to that continent.
- `/knowledge?planet=rag&continent=knowledge-compilation&entry=...` opens the entry if valid.
- Invalid query states do not crash.
- Browser back/forward can be wired to state changes in UI phases.

## Review Gate

- PRD alignment review: confirm URL states match PRD examples.
- Engineering review: confirm parser/serializer is centralized and testable.
- Accessibility review in later UI phase: confirm URL state does not trap focus.

## Test Gate

- targeted tests: parser/serializer tests, invalid slug fallback, language/theme coexistence, and entry-state round trip.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: once connected to UI, verify the same URL restores the same planet/continent/entry state on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Query state gets duplicated in components | Centralize parser and serializer. | Move all query logic back into one route-state helper. |
| Invalid URLs create broken UI | Validate against atlas data. | Fall back to `/knowledge` orbit state. |
| Direct links replay annoying animations | Track navigation source in UI phase. | Skip transition for direct load. |

## Links

- Previous: [01 IA and Data Foundation](./01-ia-data-foundation.md)
- Next: [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)
- Later consumer: [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)

# 10 Data-Driven Visual Encoding

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 10

## Goal

Connect atlas visuals to real content data. Planet size, satellites, orbit crossings, rings, glow, dark zones, and orbit speed should express current site/wiki state rather than decoration.

## Scope

- Compute planet visual metrics.
- Map posts, projects, theses, open questions, statuses, revisions, and recent updates to visual inputs.
- Render visual features in the orbit and mini star map.
- Mark placeholder values when real data is not available.
- Add tests for metric calculation.

## Non-Goals

- No new planet IA.
- No automatic content generation.
- No advanced analytics.
- No false visual claims.

## Input Documents

- [Knowledge Atlas PRD](../prd.md), section `7.8 Data-Driven Visual Encoding`
- [01 IA and Data Foundation](./01-ia-data-foundation.md)
- [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
- [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)

## Output Files or Modules

Recommended outputs:

- `src/lib/knowledgeAtlasVisuals.ts`
- Updates to `OrbitStage`, `OrbitPlanet`, and `MiniStarMap`
- Tests for visual metric helpers.

## Dependencies

- Depends on [01 IA and Data Foundation](./01-ia-data-foundation.md).
- Depends on [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md).
- Depends on [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md).
- Feeds [11 Accessibility, Reduced Motion, and Responsive QA](./11-accessibility-responsive-qa.md).

## Development Tasks

1. Define `AtlasVisualMetrics`.
2. Implement content density score.
3. Implement project satellite count.
4. Implement recent activity score.
5. Implement thesis/ring count.
6. Implement open question/dark zone count.
7. Implement cross-domain connection count.
8. Implement capped scaling formulas from PRD.
9. Add safe defaults for missing metrics.
10. Add explicit placeholder flag when values are not real.
11. Wire metrics into orbit visuals.
12. Add tests for metric calculations and caps.

## Acceptance Criteria

- Planet size is based on documented metric inputs.
- Satellites are based on related projects.
- Rings are based on thesis count or marked placeholder values.
- Glow is based on recent activity or marked placeholder values.
- Dark zones are based on open questions/working hypotheses or marked placeholder values.
- No visual implies data that does not exist.
- Metric formulas are testable.

## Review Gate

- PRD alignment review: confirm visual meanings match PRD.
- Engineering review: confirm metric helpers are deterministic and testable.
- Design/UX review: confirm visual encoding is legible but not noisy.
- Accessibility review: confirm visual differences are supported by text/status alternatives.
- Content review: confirm placeholder values are not presented as truth.

## Test Gate

- targeted tests: visual metric calculation, cap/clamp behavior, placeholder-safe defaults, and deterministic output.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify encoded visuals on both breakpoints.
- reduced-motion check: verify visual encoding does not depend on motion alone.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Visuals become misleading | Keep formula documented and expose placeholder state. | Revert to static visual config. |
| Metrics overfit current content | Use compressed scaling and caps. | Simplify to content count plus project count only. |
| Orbit gets visually noisy | Limit rings, satellites, dark patches, and crossings. | Hide secondary visual features until later. |

## Links

- Previous: [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)
- Depends on: [01 IA and Data Foundation](./01-ia-data-foundation.md)
- Next: [11 Accessibility, Reduced Motion, and Responsive QA](./11-accessibility-responsive-qa.md)

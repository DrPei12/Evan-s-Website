# 11 Accessibility, Reduced Motion, and Responsive QA

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 11

## Goal

Harden the full Knowledge Atlas prototype across accessibility, reduced motion, desktop, tablet, mobile, browser fallback, and existing route safety.

## Scope

- Keyboard navigation.
- Focus management.
- Reduced-motion behavior.
- Desktop and mobile smoke checks.
- WebGL/canvas fallback check if applicable.
- Text wrapping and overflow checks.
- Existing route smoke checks.
- Build/lint/test verification.

## Non-Goals

- No new product features.
- No new planet or continent IA.
- No visual redesign unless QA finds blocking issues.
- No performance deep profiling beyond obvious load/render risks.

## Input Documents

- [Knowledge Atlas PRD](../prd.md)
- All previous subplans:
  - [01 IA and Data Foundation](./01-ia-data-foundation.md)
  - [02 Content Maintenance Workflow](./02-content-maintenance-workflow.md)
  - [03 Bilingual and i18n Repair](./03-bilingual-i18n-repair.md)
  - [04 URL State and Routing](./04-url-state-routing.md)
  - [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)
  - [06 Planet Surface and Continent Views](./06-planet-surface-continent-views.md)
  - [07 Entry Detail and Content Cards](./07-entry-detail-content-cards.md)
  - [08 Auxiliary Search, Recent Updates, and Index Mode](./08-auxiliary-search-recent-index.md)
  - [09 3D Orbit and Transition Layer](./09-3d-orbit-transition-layer.md)
  - [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md)

## Output Files or Modules

Recommended outputs:

- QA notes in `docs/knowledge-atlas-qa-notes.md`, if needed.
- Test additions where gaps are found.
- Small fixes in components or styles if QA reveals issues.

## Dependencies

- Depends on all prior phases.
- This is the final hardening gate before prototype review.

## Development Tasks

1. Run keyboard walkthrough:
   - orbit overview
   - planet selection
   - continent selection
   - entry open/close
   - search
   - index mode
2. Verify focus states.
3. Verify entry detail focus handling and close behavior.
4. Verify reduced-motion behavior.
5. Verify desktop layout.
6. Verify mobile layout.
7. Verify text wrapping in English and Chinese.
8. Verify no content is canvas-only.
9. Verify WebGL/canvas fallback if applicable.
10. Smoke check existing routes.
11. Run lint, tests, and build.
12. Capture screenshots for review.

## Acceptance Criteria

- Keyboard users can reach all important atlas interactions.
- Reduced-motion users can use the full product without fly-in animation.
- Mobile users can browse planets, continents, entries, search, and index mode.
- Entry detail does not trap focus or hide close controls.
- Chinese and English text does not overflow important UI.
- WebGL/canvas failure does not hide core content.
- Existing routes still work.
- Lint, tests, and build pass or known gaps are documented.

## Review Gate

- PRD alignment review: confirm final prototype still matches full PRD direction.
- Engineering review: confirm no brittle hacks were introduced during QA fixes.
- Design/UX review: confirm desktop and mobile states are usable and visually coherent.
- Accessibility review: confirm keyboard, focus, labels, and reduced motion.
- Product review: confirm the atlas still communicates the intended professional impression.

## Test Gate

- targeted tests: regression tests for bugs found during QA, including URL state, detail focus, filtering, and reduced-motion behavior.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify `/knowledge` and core atlas states on both breakpoints.
- Direct URL smoke checks:
  - `/knowledge`
  - `/knowledge?planet=rag`
  - `/knowledge?planet=rag&continent=knowledge-compilation`
  - `/knowledge?planet=rag&continent=knowledge-compilation&entry=...`
- Existing route smoke checks:
  - `/`
  - `/blog`
  - `/projects`
  - `/topics`
  - `/rss.xml`
- Reduced-motion check.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| QA finds foundational accessibility issue | Fix before launch. | Disable 3D and ship 2D path only until repaired. |
| Mobile layout cannot support mini star map | Use horizontal planet switcher. | Hide mini 3D on mobile. |
| Build fails due to 3D dependency | Isolate and lazy-load 3D. | Remove 3D layer and preserve 2D route. |
| Too many issues found late | Prioritize blocking issues: content access, navigation, mobile, reduced motion. | Ship internal prototype only, not public launch. |

## Links

- Previous: [10 Data-Driven Visual Encoding](./10-data-driven-visual-encoding.md)
- Master plan: [Knowledge Atlas Development Plan](../development-plan.md)
- PRD: [Knowledge Atlas PRD](../prd.md)

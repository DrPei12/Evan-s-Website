# 03 Bilingual and i18n Repair

Parent plan: [Knowledge Atlas Development Plan](../development-plan.md)  
Source PRD: [Knowledge Atlas PRD](../prd.md)  
Recommended order: 3

## Goal

Make bilingual copy trustworthy before it spreads across the new UI. The atlas must support English and Chinese, and Chinese mode must use natural Chinese instead of corrupted strings or awkward direct translations.

## Scope

- Create or reuse a reliable i18n path for atlas labels.
- Repair atlas-visible Chinese copy.
- Avoid importing corrupted Chinese strings from existing topic data.
- Add tests or static checks that catch obvious mojibake in atlas copy.
- Define terminology rules for technical terms.

## Non-Goals

- No full-site localization rewrite.
- No translation of all historical blog content.
- No machine translation pipeline.
- No redesign of the global language provider unless needed.

## Input Documents

- [Knowledge Atlas PRD](../prd.md), especially Bilingual Rules.
- [01 IA and Data Foundation](./01-ia-data-foundation.md)
- Existing `src/lib/languagePreference.ts`
- Existing `src/components/LanguageProvider.tsx`

## Output Files or Modules

Recommended outputs:

- Atlas locale fields in `src/lib/knowledgeAtlas.ts`
- Optional `src/lib/knowledgeAtlasI18n.ts`
- Tests in `tests/knowledgeAtlas.test.ts` or a focused i18n test.

## Dependencies

- Depends on [01 IA and Data Foundation](./01-ia-data-foundation.md).
- Should complete before [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md).
- Supports all UI phases.

## Development Tasks

1. Audit atlas-visible strings.
2. Create central maps for status, priority, content type, planet, continent, and UI labels.
3. Preserve common English technical terms in Chinese mode where appropriate: Agent, RAG, LLM, MCP, GPU.
4. Use natural Chinese for terms like 具身智能, AI 治理, 前沿模型, AI 基础设施, 知识编译层.
5. Add a static check for common mojibake tokens such as `鍏`, `鈥`, and replacement characters in atlas data.
6. Confirm language switching does not break URL state.
7. Add a content review checklist for bilingual entries.

## Acceptance Criteria

- All atlas planet and continent labels render correctly in English and Chinese.
- No atlas-visible Chinese string contains mojibake.
- Chinese mode does not over-translate common technical terms.
- English mode does not include stray Chinese labels except where intentionally bilingual.
- Status, priority, and content type labels come from centralized data.
- Tests or checks fail on obvious mojibake in atlas data.

## Review Gate

- PRD alignment review: confirm bilingual rules match PRD terminology.
- Engineering review: confirm locale lookup is centralized and does not duplicate strings across components.
- Design/UX review: confirm labels fit cards, tabs, and mobile surfaces.
- Native-language content review: confirm Chinese copy sounds natural.

## Test Gate

- targeted tests: i18n/static string tests for language fallback, common English technical terms, and localized Chinese terms.
- lint/typecheck/build: run existing lint, typecheck if configured, and production build.
- desktop/mobile smoke check: verify English and Chinese atlas surfaces on both breakpoints.

## Risks and Rollback

| Risk | Mitigation | Rollback |
| --- | --- | --- |
| Existing corrupted strings leak in | Use atlas-owned copy maps. | Remove dependency on corrupted topic localization. |
| Copy is technically correct but unnatural | Review Chinese strings manually. | Replace awkward terms with simpler Chinese. |
| Layout breaks with longer Chinese labels | Test compact cards and mobile views early. | Add responsive wrapping and shorter labels. |

## Links

- Previous: [01 IA and Data Foundation](./01-ia-data-foundation.md)
- Next UI consumer: [05 2D Fallback and Proof Experience](./05-2d-fallback-proof-experience.md)

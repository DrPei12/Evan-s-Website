// ⚠️ SCRIPT-OWNED DATA FILE — do not hand-edit the arrays below.
// This module is the single owner of claim/question data. The extraction script
// and the local review CLI rewrite it wholesale; hand edits go through the CLI
// so a regeneration never clobbers manual logic. It contains ONLY plain data
// (no inline filters/derivations) so a full rewrite is always safe, and it
// NEVER touches ATLAS_ENTRIES (which carries hand-tuned logic, e.g.
// knowledgeAtlas.ts:641).
//
// Seed claims are derived from the `judgment` fields Evan already wrote on the
// RAG-domain entries (conclusion = that judgment, reasoning = that entry's
// summary). They are real authored judgments re-shaped into claims, not invented
// stances. epistemicStatus is chosen explicitly per claim — it is NOT auto-mapped
// from the referenced entry's `status` (that auto-mapping would silently hide a
// public draft like clothingrecycler-retrospective; see DM2).

import type { AtlasClaim, AtlasQuestion } from './knowledgeAtlasTypes.ts'

export const ATLAS_QUESTIONS: AtlasQuestion[] = [
  {
    slug: 'rag-shape-personal-system',
    planetSlug: 'rag',
    title: {
      en: 'What should RAG actually be in a personal knowledge system?',
      zh: 'RAG 在个人知识系统里到底该是什么？',
    },
    intro: {
      en: 'Where the value of retrieval really sits — the compile step or the query step.',
      zh: '检索的价值到底在哪一层——编译，还是查询。',
    },
  },
  {
    slug: 'what-makes-personal-knowledge-useful',
    planetSlug: 'rag',
    title: {
      en: 'What makes a personal knowledge system actually useful?',
      zh: '个人知识系统怎样才算真的有用？',
    },
    intro: {
      en: 'The test is not how much it stores, but whether it changes what gets built and revised.',
      zh: '衡量标准不是存了多少，而是它有没有改变实际构建和修订的行为。',
    },
  },
]

export const ATLAS_CLAIMS: AtlasClaim[] = [
  {
    slug: 'claim-rag-knowledge-compilation',
    conclusion: {
      en: 'At small scale, index and log discipline matters more than heavier retrieval infrastructure.',
      zh: '在小规模阶段，index 与 log 的纪律比更重的检索基础设施更重要。',
    },
    epistemicStatus: 'tentative',
    reasoning: {
      en: 'For a personal knowledge system, RAG is most useful when raw sources compile into a persistent wiki before query time. The compile step, not retrieval recall, is where the value is.',
      zh: '在个人知识系统中，RAG 最有价值的形态是先把原始资料编译成持久 Wiki，再进入查询。价值在编译这一步，不在检索召回。',
    },
    entrySlug: 'rag-as-knowledge-compilation',
    planetSlugs: ['rag', 'personal-systems'],
    homePlanetSlug: 'rag',
    homeQuestionSlug: 'rag-shape-personal-system',
    links: [{ toSlug: 'claim-local-first-wiki', relation: 'supports' }],
    origin: 'authored',
    draftState: 'published',
    reviewedAt: '2026-06-25',
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-25',
    evolution: [
      {
        date: '2026-06-09',
        summary: {
          en: 'Moved from an abstract RAG framing to an in-practice atlas/wiki rebuild judgment.',
          zh: '从抽象 RAG 观点推进为正在实践的知识星图 / Wiki 重建判断。',
        },
        reason: {
          en: 'SecondBrain and the public wiki rebuild provide project evidence.',
          zh: 'SecondBrain 与公开 Wiki 重建提供了项目证据。',
        },
        evidenceLinks: ['content/projects/secondbrain.md'],
      },
    ],
  },
  {
    slug: 'claim-local-first-wiki',
    conclusion: {
      en: 'The atlas should expose public proof while leaving room for a deeper private wiki workflow.',
      zh: '知识星图应展示公开证据，同时为更深的私有 Wiki 工作流留出空间。',
    },
    epistemicStatus: 'confident',
    reasoning: {
      en: 'SecondBrain is concrete evidence for structured memory, local-first knowledge, and retrieval-assisted reasoning — the public atlas is the visible surface of a larger private system.',
      zh: 'SecondBrain 为结构化记忆、本地优先知识库和检索辅助推理提供具体证据——公开星图只是更大私有系统的可见一面。',
    },
    entrySlug: 'local-first-wiki-second-brain',
    planetSlugs: ['rag'],
    homePlanetSlug: 'rag',
    homeQuestionSlug: 'rag-shape-personal-system',
    links: [],
    origin: 'authored',
    draftState: 'published',
    reviewedAt: '2026-06-25',
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-25',
  },
  {
    slug: 'claim-knowledge-system-changes-behavior',
    conclusion: {
      en: 'A personal knowledge system is only useful if it changes what gets built and revised.',
      zh: '个人知识系统只有在改变实际构建与修订行为时才真正有用。',
    },
    epistemicStatus: 'tentative',
    reasoning: {
      en: 'Inputs become thinking models, writing, projects, retrospectives, and revised judgments over time. If the loop does not change behavior, the store is dead weight.',
      zh: '输入会逐步变成思维模型、文章、项目、复盘和被修订的判断。如果这个循环不改变行为，存下来的东西就是死重。',
    },
    entrySlug: 'creative-output-loop',
    planetSlugs: ['rag', 'personal-systems'],
    homePlanetSlug: 'rag',
    homeQuestionSlug: 'what-makes-personal-knowledge-useful',
    links: [{ toSlug: 'claim-rag-knowledge-compilation', relation: 'derives' }],
    origin: 'authored',
    draftState: 'published',
    reviewedAt: '2026-06-25',
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-25',
  },
]

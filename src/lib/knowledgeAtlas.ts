import { getBlogPosts, type BlogPostSummary } from './blog.ts'
import { getProjectSummaries, type ProjectSummary } from './projects.ts'
import type {
  AtlasClaim,
  AtlasEntry,
  AtlasEntryType,
  AtlasIndexPlanetGroup,
  AtlasLabelMap,
  AtlasPlanet,
  AtlasPlanetSlug,
  AtlasRecentUpdate,
  AtlasSearchResult,
  AtlasStatus,
  AtlasStaleness,
  LocaleText,
  SignalPriority,
} from './knowledgeAtlasTypes.ts'
import { buildAtlasHref } from './knowledgeAtlasRouting.ts'

export const KNOWLEDGE_ATLAS_PRODUCT_NAME: LocaleText = {
  en: 'Knowledge Atlas',
  zh: '知识星图',
}

export const ATLAS_STATUS_LABELS: AtlasLabelMap<AtlasStatus> = {
  observing: { en: 'Observing', zh: '观察中' },
  'working-hypothesis': { en: 'Working hypothesis', zh: '工作假设' },
  'in-practice': { en: 'In practice', zh: '实践中' },
  verified: { en: 'Verified', zh: '已验证' },
  revised: { en: 'Revised', zh: '已修订' },
  draft: { en: 'Draft', zh: '草稿' },
  'needs-review': { en: 'Needs review', zh: '待复核' },
}

export const ATLAS_STALENESS_LABELS: AtlasLabelMap<AtlasStaleness> = {
  fresh: { en: 'Fresh', zh: '新近' },
  'needs-review': { en: 'Needs review', zh: '待复核' },
  stale: { en: 'Stale', zh: '已过期' },
  archived: { en: 'Archived', zh: '已归档' },
}

export const ATLAS_PRIORITY_LABELS: AtlasLabelMap<SignalPriority> = {
  major: { en: 'Major', zh: '重大' },
  'industry-reference': { en: 'Industry reference', zh: '行业参照' },
  'discussion-worthy': { en: 'Discussion-worthy', zh: '值得讨论' },
}

export const ATLAS_ENTRY_TYPE_LABELS: AtlasLabelMap<AtlasEntryType> = {
  signal: { en: 'Signal', zh: '信号' },
  thesis: { en: 'Thesis', zh: '核心判断' },
  explainer: { en: 'Explainer', zh: '解释' },
  'case-study': { en: 'Case study', zh: '案例拆解' },
  'project-evidence': { en: 'Project evidence', zh: '项目证据' },
  'practice-note': { en: 'Practice note', zh: '实践记录' },
  'open-question': { en: 'Open question', zh: '开放问题' },
  revision: { en: 'Revision', zh: '修订记录' },
  resource: { en: 'Resource', zh: '资源' },
  'tool-evaluation': { en: 'Tool evaluation', zh: '工具评估' },
}

export const ATLAS_UI_LABELS = {
  orbit: {
    title: KNOWLEDGE_ATLAS_PRODUCT_NAME,
    subtitle: {
      en: 'A living map of writing, projects, principles, and open questions.',
      zh: '以星轨为序，收纳我正在生长的认知碎片。',
    },
    core: {
      en: 'Evan Payne / Knowledge System',
      zh: 'Evan Payne / 知识系统',
    },
  },
  legend: [
    {
      key: 'size',
      label: { en: 'Size = content density', zh: '星球大小 = 内容密度' },
    },
    {
      key: 'satellites',
      label: {
        en: 'Satellites = projects, posts, evidence, recent signals',
        zh: '人造卫星 = 项目、文章、证据与近期信号',
      },
    },
    {
      key: 'crossings',
      label: {
        en: 'Orbit crossings = cross-domain connections',
        zh: '轨道交叉 = 跨领域连接',
      },
    },
    {
      key: 'rings',
      label: { en: 'Rings = recurring principles', zh: '星环 = 反复出现的原则' },
    },
    {
      key: 'glow',
      label: { en: 'Glow = recent activity', zh: '发光程度 = 最近活跃度' },
    },
    {
      key: 'dark',
      label: {
        en: 'Dark regions = open questions / unverified hypotheses',
        zh: '暗区 = 开放问题 / 未验证假设',
      },
    },
  ],
}

export const ATLAS_PLANETS: AtlasPlanet[] = [
  {
    slug: 'ai-research',
    title: {
      en: 'AI Research / Frontier Signals',
      zh: '前沿 AI 信号',
    },
    shortTitle: { en: 'AI Research', zh: '前沿 AI' },
    description: {
      en: 'A signal-processing station for frontier models, infrastructure, governance, embodied intelligence, and research-to-product translation.',
      zh: '记录前沿模型、AI 基础设施、治理、具身智能，以及研究如何进入产品与工程实践。',
    },
    defaultContinentSlug: 'frontier-signal-log',
    visualSeed: { color: '#2f7d7e', accent: '#d8a052', orbitRank: 6 },
    continents: [
      {
        slug: 'frontier-signal-log',
        title: { en: 'Frontier Signal Log', zh: '前沿信号档案' },
        description: {
          en: 'Major events and durable signals with a short judgment, evidence boundary, and revision path.',
          zh: '记录重要事件与长期信号，并附上判断、证据边界和后续修订路径。',
        },
      },
      {
        slug: 'frontier-models',
        title: { en: 'Frontier Models', zh: '前沿模型' },
        description: {
          en: 'Model capability shifts across long context, tool use, multimodal systems, and reliability.',
          zh: '跟踪长上下文、工具调用、多模态和可靠性等模型能力变化。',
        },
      },
      {
        slug: 'ai-infrastructure',
        title: { en: 'AI Infrastructure', zh: 'AI 基础设施' },
        description: {
          en: 'Compute, inference cost, GPUs, model serving, and local or edge deployment constraints.',
          zh: '关注算力、推理成本、GPU、模型服务，以及本地和边缘部署约束。',
        },
      },
      {
        slug: 'embodied-intelligence',
        title: { en: 'Embodied Intelligence', zh: '具身智能' },
        description: {
          en: 'Robotics, world models, LiDAR, and AI systems that must reason with physical context.',
          zh: '研究机器人、世界模型、LiDAR，以及需要理解物理环境的 AI 系统。',
        },
      },
      {
        slug: 'ai-governance',
        title: { en: 'AI Governance', zh: 'AI 治理' },
        description: {
          en: 'Policy, safety, copyright, privacy, labor impact, and governance signals worth tracking.',
          zh: '跟踪政策、安全、版权、隐私、劳动影响和治理相关信号。',
        },
      },
      {
        slug: 'research-to-product',
        title: { en: 'Research-to-Product Translation', zh: '研究到产品转化' },
        description: {
          en: 'How frontier research becomes workflows, user value, engineering decisions, or product surfaces.',
          zh: '观察前沿研究如何转化为工作流、用户价值、工程决策或产品界面。',
        },
      },
      {
        slug: 'business-career-signals',
        title: { en: 'Business and Career Signals', zh: '商业与职场信号' },
        description: {
          en: 'AI business models, frontier deployment work, new roles, and career signals that deserve follow-up.',
          zh: '记录 AI 商业模式、前沿部署岗位、新角色和职业变化中的重要信号。',
        },
      },
    ],
  },
  {
    slug: 'ai-agents',
    title: { en: 'AI Agents', zh: 'AI Agents' },
    shortTitle: { en: 'AI Agents', zh: 'AI Agents' },
    description: {
      en: 'Architectures, memory, models, multi-agent patterns, skills, MCP, and practical agent workflows.',
      zh: '梳理 Agent 架构、记忆、模型、多 Agent 范式、Skills、MCP 与真实工作流。',
    },
    defaultContinentSlug: 'agent-architecture',
    visualSeed: { color: '#5b6ea8', accent: '#7ea4d6', orbitRank: 3 },
    continents: [
      {
        slug: 'agent-architecture',
        title: { en: 'Agent Architecture', zh: 'Agent 架构' },
        description: {
          en: 'When to use ReAct, planner-executor, tool-calling, reflection, workflow agents, or autonomous agents.',
          zh: '比较 ReAct、planner-executor、工具调用、反思、工作流 Agent 和自主 Agent 的适用边界。',
        },
      },
      {
        slug: 'agent-models',
        title: { en: 'Agent Models', zh: 'Agent 模型' },
        description: {
          en: 'Comparisons across coding ability, long context, tool use, reliability, cost, and failure modes.',
          zh: '从编码能力、长上下文、工具调用、可靠性、成本和失败模式比较模型。',
        },
      },
      {
        slug: 'agent-memory',
        title: { en: 'Agent Memory', zh: 'Agent 记忆' },
        description: {
          en: 'Short-term, long-term, project, user-profile, semantic, and episodic memory for agents.',
          zh: '研究短期、长期、项目、用户画像、语义和情景记忆如何改变 Agent 行为。',
        },
      },
      {
        slug: 'multi-agent-work-patterns',
        title: { en: 'Multi-Agent Work Patterns', zh: '多 Agent 工作范式' },
        description: {
          en: 'Dispatcher-worker, planner-reviewer, specialist routing, critic loops, and parallel exploration.',
          zh: '记录调度-执行、计划-审查、专家路由、批判循环和并行探索等工作方式。',
        },
      },
      {
        slug: 'skills-mcp-recommendations',
        title: { en: 'Skills and MCP Recommendations', zh: 'Skills 与 MCP 推荐' },
        description: {
          en: 'Useful tool surfaces with where they help, where they fail, and when to avoid them.',
          zh: '记录有用的工具面，并说明它们适合什么、不适合什么。',
        },
      },
      {
        slug: 'agent-product-workflows',
        title: { en: 'Agent Product Workflows', zh: 'Agent 产品工作流' },
        description: {
          en: 'Debugging, coding, research, knowledge maintenance, operations, and personal productivity workflows.',
          zh: '把调试、编码、研究、知识维护、运营和个人效率中的 Agent 流程拆开看。',
        },
      },
    ],
  },
  {
    slug: 'rag',
    title: { en: 'RAG / Knowledge Systems', zh: 'RAG / 知识系统' },
    shortTitle: { en: 'RAG', zh: 'RAG' },
    description: {
      en: 'RAG as long-term knowledge infrastructure: compilation, retrieval, trust, memory, and local-first wiki practice.',
      zh: '把 RAG 作为长期知识基础设施来理解：知识编译、检索、可信度、记忆和本地优先 Wiki。',
    },
    defaultContinentSlug: 'knowledge-compilation',
    visualSeed: { color: '#557c55', accent: '#9dbb8b', orbitRank: 5 },
    continents: [
      {
        slug: 'knowledge-compilation',
        title: { en: 'Knowledge Compilation', zh: '知识编译层' },
        description: {
          en: 'RAG as a compilation layer between raw sources and persistent wiki, not only query-time retrieval.',
          zh: '把 RAG 看作原始资料与持久 Wiki 之间的知识编译层，而不只是查询时检索。',
        },
      },
      {
        slug: 'rag-basics',
        title: { en: 'RAG Basics', zh: 'RAG 基础范式' },
        description: {
          en: 'Chunking, embeddings, hybrid search, reranking, long context, and citation boundaries.',
          zh: '梳理 chunking、embedding、混合搜索、rerank、长上下文和引用边界。',
        },
      },
      {
        slug: 'retrieval-indexing',
        title: { en: 'Retrieval and Indexing', zh: '检索与索引' },
        description: {
          en: 'Index files, logs, BM25, vector search, query metadata, and when heavier search is justified.',
          zh: '记录 index、log、BM25、向量搜索、查询元数据，以及何时需要更重的检索系统。',
        },
      },
      {
        slug: 'trust-hallucination-control',
        title: { en: 'Trust and Hallucination Control', zh: '可信度与幻觉控制' },
        description: {
          en: 'Source boundaries, citations, refusal, contradiction checks, stale claims, and revision records.',
          zh: '关注来源边界、引用、拒答、矛盾检查、过期判断和修订记录。',
        },
      },
      {
        slug: 'long-term-memory-agent-context',
        title: {
          en: 'Long-Term Memory and Agent Context',
          zh: '长期记忆与 Agent 上下文',
        },
        description: {
          en: 'Working, project, user-profile, semantic, and episodic memory as context for agents.',
          zh: '研究工作记忆、项目记忆、用户画像、语义记忆和情景记忆如何成为 Agent 上下文。',
        },
      },
      {
        slug: 'local-first-wiki-workflow',
        title: { en: 'Local-First Wiki Workflow', zh: '本地优先 Wiki 工作流' },
        description: {
          en: 'Markdown, Git, raw sources, schema, ingest, query, lint, and revision operations.',
          zh: '用 Markdown、Git、原始资料、schema、摄取、查询、检查和修订维护知识库。',
        },
      },
      {
        slug: 'personal-practice-projects',
        title: { en: 'Personal Practice and Projects', zh: '个人实践与项目' },
        description: {
          en: 'SecondBrain, this public atlas rebuild, implementation tradeoffs, mistakes, and evidence.',
          zh: '把 SecondBrain、公开知识星图重建、实现取舍、错误和证据连接起来。',
        },
      },
    ],
  },
  {
    slug: 'developer-tools',
    title: { en: 'Developer Tools', zh: '开发者工具' },
    shortTitle: { en: 'Dev Tools', zh: '开发工具' },
    description: {
      en: 'AI coding workflows, debugging loops, automation, prompt systems, tool evaluation, DevEx, and reliability.',
      zh: '整理 AI 编程工作流、调试闭环、自动化、Prompt 系统、工具评估、DevEx 与可靠性。',
    },
    defaultContinentSlug: 'ai-coding-workflow',
    visualSeed: { color: '#a86943', accent: '#d8b073', orbitRank: 2 },
    continents: [
      {
        slug: 'ai-coding-workflow',
        title: { en: 'AI Coding Workflow', zh: 'AI 编程工作流' },
        description: {
          en: 'Human and AI division of labor, review, tests, rollback, and hallucination control in coding.',
          zh: '记录 AI 编程中的人机分工、审查、测试、回滚和幻觉控制。',
        },
      },
      {
        slug: 'debugging-error-repair',
        title: { en: 'Debugging and Error Repair', zh: '调试与错误修复' },
        description: {
          en: 'Reproduction, logs, root-cause isolation, repair loops, and agentic debugging evidence.',
          zh: '关注复现、日志、根因隔离、修复闭环和 Agent 调试项目证据。',
        },
      },
      {
        slug: 'workflow-automation',
        title: { en: 'Workflow Automation', zh: '重复工作自动化' },
        description: {
          en: 'Scripts, CLIs, agent workflows, and narrow tools built for repeated work.',
          zh: '把重复任务沉淀为脚本、CLI、Agent 工作流和窄工具。',
        },
      },
      {
        slug: 'prompt-agent-workflow-design',
        title: {
          en: 'Prompt and Agent Workflow Design',
          zh: 'Prompt 与 Agent 工作流设计',
        },
        description: {
          en: 'Reusable prompts, schemas, prompt chains, versioning, and workflow tests.',
          zh: '记录可复用 Prompt、schema、Prompt 链、版本管理和工作流测试。',
        },
      },
      {
        slug: 'ai-native-tool-design',
        title: { en: 'AI-Native Tool Design', zh: 'AI 原生工具设计' },
        description: {
          en: 'Context management, tool calling, feedback loops, safety boundaries, and failure recovery.',
          zh: '关注上下文管理、工具调用、反馈循环、安全边界和失败恢复。',
        },
      },
      {
        slug: 'tool-evaluation',
        title: { en: 'Tool Evaluation', zh: '工具评估与取舍' },
        description: {
          en: 'Tool comparisons by use case, reliability, cost, model behavior, stability, and setup friction.',
          zh: '按场景、可靠性、成本、模型行为、稳定性和配置成本评估工具。',
        },
      },
      {
        slug: 'devex-reliability',
        title: { en: 'DevEx and Reliability', zh: '开发者体验与可靠性' },
        description: {
          en: 'Tools that remain debuggable, testable, recoverable, and low-friction after the demo.',
          zh: '关注 demo 之后仍然可调试、可测试、可恢复、低摩擦的工具体验。',
        },
      },
    ],
  },
  {
    slug: 'product-judgment',
    title: { en: 'Product Judgment', zh: '产品判断' },
    shortTitle: { en: 'Product', zh: '产品判断' },
    description: {
      en: 'A system for accumulating AI product case studies, user problems, frameworks, feature design, and retrospectives.',
      zh: '积累 AI 产品案例、用户问题、判断框架、功能设计、商业观察和复盘的系统。',
    },
    defaultContinentSlug: 'ai-product-case-studies',
    visualSeed: { color: '#6f5f85', accent: '#b8a1c9', orbitRank: 4 },
    continents: [
      {
        slug: 'ai-product-case-studies',
        title: { en: 'AI Product Case Studies', zh: 'AI 产品案例拆解' },
        description: {
          en: 'Break down AI products by user job, workflow, differentiation, trust, and failure point.',
          zh: '按用户任务、工作流、差异化、可信度和失败点拆解 AI 产品。',
        },
      },
      {
        slug: 'user-problems-use-cases',
        title: { en: 'User Problems and Use Cases', zh: '用户问题与场景' },
        description: {
          en: 'Move from features to user jobs, scenarios, pains, alternatives, and adoption constraints.',
          zh: '从功能回到用户任务、场景、痛点、替代方案和采用约束。',
        },
      },
      {
        slug: 'product-judgment-frameworks',
        title: { en: 'Product Judgment Frameworks', zh: '产品判断框架' },
        description: {
          en: 'Value density, workflow embedding, trust cost, switching cost, and model boundary frameworks.',
          zh: '整理价值密度、工作流嵌入、信任成本、切换成本和模型能力边界等框架。',
        },
      },
      {
        slug: 'ai-feature-design',
        title: { en: 'AI Feature Design', zh: 'AI 功能设计' },
        description: {
          en: 'Input/output design, controllability, citations, confirmation steps, fallback, and human handoff.',
          zh: '关注输入输出、可控性、引用、确认步骤、降级和人工交接。',
        },
      },
      {
        slug: 'growth-monetization-observations',
        title: {
          en: 'Growth and Monetization Observations',
          zh: '增长与商业化观察',
        },
        description: {
          en: 'Pricing, conversion, retention, PLG, B2B/B2C, subscription, and usage-based tradeoffs.',
          zh: '观察定价、转化、留存、PLG、B2B/B2C、订阅与按量计费的取舍。',
        },
      },
      {
        slug: 'product-retrospectives',
        title: { en: 'Product Retrospectives', zh: '产品复盘' },
        description: {
          en: 'Review projects, decisions, experiments, what worked, what failed, and why.',
          zh: '复盘项目、决策和实验，记录什么有效、什么失效，以及原因。',
        },
      },
      {
        slug: 'pm-skill-stack',
        title: { en: 'PM Skill Stack', zh: '产品经理能力栈' },
        description: {
          en: 'Requirements, interviews, data awareness, PRD, roadmap, communication, and cross-functional work.',
          zh: '积累需求、访谈、数据意识、PRD、路线图、沟通和跨职能协作能力。',
        },
      },
    ],
  },
  {
    slug: 'personal-systems',
    title: { en: 'Personal Systems', zh: '个人系统' },
    shortTitle: { en: 'Systems', zh: '个人系统' },
    description: {
      en: 'How inputs become ideas, judgments, writing, projects, retrospectives, and revisions over time.',
      zh: '记录输入如何变成想法、判断、文章、项目、复盘和修订。',
    },
    defaultContinentSlug: 'creative-output-loop',
    visualSeed: { color: '#8b5259', accent: '#d6938d', orbitRank: 1 },
    continents: [
      {
        slug: 'idea-inbox',
        title: { en: 'Idea Inbox', zh: '想法收件箱' },
        description: {
          en: 'Signals and observations that may become questions, prototypes, articles, or projects.',
          zh: '收集可能发展成问题、原型、文章或项目的信号与观察。',
        },
      },
      {
        slug: 'concept-prototypes',
        title: { en: 'Concept Prototypes', zh: '概念原型' },
        description: {
          en: 'More formed product drafts, feature ideas, and system architecture sketches.',
          zh: '较成形的产品草案、功能想法和系统架构草图。',
        },
      },
      {
        slug: 'personal-vision',
        title: { en: 'Personal Vision', zh: '个人愿景' },
        description: {
          en: 'Long-term directions framed as what is being tested, not grand declarations.',
          zh: '把长期方向表达为正在验证的假设，而不是宏大宣言。',
        },
      },
      {
        slug: 'thinking-models',
        title: { en: 'Thinking Models', zh: '思维模型' },
        description: {
          en: '5D thinking, metacognition, systems thinking, and reusable judgment frameworks.',
          zh: '整理 5D 思维、元认知、系统思维和可复用判断框架。',
        },
      },
      {
        slug: 'learning-system',
        title: { en: 'Learning System', zh: '学习系统' },
        description: {
          en: 'How reading, knowledge organization, judgment, writing, and projects compound.',
          zh: '记录阅读、知识组织、判断、写作和项目如何复利。',
        },
      },
      {
        slug: 'creative-output-loop',
        title: { en: 'Creative Output Loop', zh: '创作输出循环' },
        description: {
          en: 'The loop from input to judgment, article, project, retrospective, and revision.',
          zh: '输入、判断、文章、项目、复盘和修订之间的循环。',
        },
      },
      {
        slug: 'self-review',
        title: { en: 'Self-Review', zh: '自我复盘' },
        description: {
          en: 'Reviews of ideas, projects, judgments, and workflows, including where they changed.',
          zh: '复盘想法、项目、判断和工作流，并记录它们如何改变。',
        },
      },
    ],
  },
]

export const ATLAS_ENTRIES: AtlasEntry[] = [
  {
    slug: 'frontier-signal-nvidia-personal-agent-pc',
    type: 'signal',
    priority: 'industry-reference',
    title: {
      en: 'Personal agent hardware is becoming a frontier signal',
      zh: '个人 Agent 硬件正在成为前沿信号',
    },
    summary: {
      en: 'The RTX Spark thread is tracked as infrastructure evidence for local agents, inference economics, and personal AI workstations.',
      zh: 'RTX Spark 相关内容被记录为本地 Agent、推理成本和个人 AI 工作站的基础设施证据。',
    },
    judgment: {
      en: 'The useful signal is not the hardware launch alone, but whether local compute changes the cost and privacy boundary of agent workflows.',
      zh: '真正值得跟踪的不是硬件发布本身，而是本地算力是否改变 Agent 工作流的成本和隐私边界。',
    },
    status: 'observing',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['ai-research'],
    continentSlugs: ['frontier-signal-log', 'ai-infrastructure'],
    relatedPostSlugs: ['nvidia-rtx-spark-personal-agent-pc'],
    relatedProjectSlugs: [],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-08-09',
  },
  {
    slug: 'frontier-deployment-engineer-signal',
    type: 'signal',
    priority: 'discussion-worthy',
    title: {
      en: 'Frontier deployment work is becoming a product-engineering role',
      zh: '前沿部署工作正在变成产品工程角色',
    },
    summary: {
      en: 'FDE-style work is tracked as a bridge between model capability, customer workflow, and implementation judgment.',
      zh: 'FDE 式工作被记录为模型能力、客户工作流和落地判断之间的桥梁。',
    },
    judgment: {
      en: 'The durable question is which parts of AI product work move closer to implementation and customer context.',
      zh: '长期问题是：AI 产品工作中哪些部分会更靠近实现和客户场景。',
    },
    status: 'working-hypothesis',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['ai-research', 'product-judgment'],
    continentSlugs: ['business-career-signals', 'user-problems-use-cases'],
    relatedPostSlugs: ['fde-ai-frontier-deployment-engineer'],
    relatedProjectSlugs: [],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-07-20',
  },
  {
    slug: 'agent-harness-before-autonomy',
    type: 'thesis',
    title: {
      en: 'Harness comes before autonomy',
      zh: '先有测试沙箱，再谈自主性',
    },
    summary: {
      en: 'Useful agents need evaluation harnesses, execution boundaries, and repair loops before autonomy can be trusted.',
      zh: '可用 Agent 需要先有评估沙箱、执行边界和修复闭环，之后才谈得上可信的自主性。',
    },
    judgment: {
      en: 'Agent quality is shaped less by a single clever prompt and more by the system around the model.',
      zh: 'Agent 质量更多由模型周围的系统决定，而不是某个聪明 Prompt。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['ai-agents', 'developer-tools'],
    continentSlugs: ['agent-architecture', 'devex-reliability'],
    relatedPostSlugs: [
      'harness-engineering-agent-era',
      'ouroboros-self-evolving-agent',
      'claude-agent-teams',
    ],
    relatedProjectSlugs: ['errorpare'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-09-09',
  },
  {
    slug: 'multi-agent-team-patterns',
    type: 'practice-note',
    title: {
      en: 'Multi-agent teams work best as bounded work patterns',
      zh: '多 Agent 团队更适合作为有边界的工作范式',
    },
    summary: {
      en: 'Dispatcher-worker and planner-reviewer patterns are useful when ownership, state, and verification are explicit.',
      zh: '当所有权、状态和验证方式明确时，调度-执行与计划-审查模式才真正有用。',
    },
    judgment: {
      en: 'Parallel agents improve throughput only when the work can be sliced cleanly and reviewed centrally.',
      zh: '只有任务能清晰拆分并由中心审查时，并行 Agent 才会提高吞吐量。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['ai-agents', 'developer-tools'],
    continentSlugs: ['multi-agent-work-patterns', 'prompt-agent-workflow-design'],
    relatedPostSlugs: ['claude-agent-teams', 'agent-workflow-guide'].filter(
      (slug) => slug !== 'agent-workflow-guide'
    ),
    relatedProjectSlugs: [],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-09-09',
  },
  {
    slug: 'rag-as-knowledge-compilation',
    type: 'thesis',
    title: {
      en: 'RAG can be a knowledge compilation layer',
      zh: 'RAG 可以成为知识编译层',
    },
    summary: {
      en: 'For a personal knowledge system, RAG is most useful when raw sources compile into a persistent wiki before query time.',
      zh: '在个人知识系统中，RAG 最有价值的形态，是先把原始资料编译成持久 Wiki，再进入查询。',
    },
    judgment: {
      en: 'At small scale, index and log discipline may matter more than heavier retrieval infrastructure.',
      zh: '在小规模阶段，index 与 log 的纪律可能比更重的检索基础设施更重要。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['rag', 'personal-systems'],
    continentSlugs: ['knowledge-compilation', 'learning-system'],
    relatedPostSlugs: ['karpathy-ai-learning-system', '5d-thinking-ai-engineer'],
    relatedProjectSlugs: ['secondbrain'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-09-09',
    revisionNotes: [
      {
        date: '2026-06-09',
        summary: {
          en: 'Moved from abstract RAG framing to an in-practice atlas/wiki rebuild thesis.',
          zh: '从抽象 RAG 观点推进为正在实践的知识星图 / Wiki 重建判断。',
        },
        reason: {
          en: 'SecondBrain and the public wiki rebuild provide project evidence.',
          zh: 'SecondBrain 与公开 Wiki 重建提供了项目证据。',
        },
        evidenceLinks: ['content/projects/secondbrain.md'],
        previousStatus: 'working-hypothesis',
        nextStatus: 'in-practice',
      },
    ],
  },
  {
    slug: 'local-first-wiki-second-brain',
    type: 'project-evidence',
    title: {
      en: 'SecondBrain anchors the local-first wiki workflow',
      zh: 'SecondBrain 支撑本地优先 Wiki 工作流',
    },
    summary: {
      en: 'The project acts as concrete evidence for structured memory, local-first knowledge, and retrieval-assisted reasoning.',
      zh: '这个项目为结构化记忆、本地优先知识库和检索辅助推理提供具体证据。',
    },
    judgment: {
      en: 'The atlas should expose public proof while leaving room for a deeper private wiki workflow.',
      zh: '知识星图应展示公开证据，同时为更深的私有 Wiki 工作流留出空间。',
    },
    status: 'verified',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['rag'],
    continentSlugs: ['local-first-wiki-workflow', 'personal-practice-projects'],
    relatedPostSlugs: ['karpathy-ai-learning-system'],
    relatedProjectSlugs: ['secondbrain'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'errorpare-debug-loop',
    type: 'project-evidence',
    title: {
      en: 'ErrorPare turns debugging into an agentic repair loop',
      zh: 'ErrorPare 把调试变成 Agent 修复闭环',
    },
    summary: {
      en: 'ErrorPare is project evidence for reproduction, root-cause isolation, repair, and verification loops in developer tools.',
      zh: 'ErrorPare 是复现、根因隔离、修复和验证闭环在开发者工具中的项目证据。',
    },
    judgment: {
      en: 'The project is strongest as evidence for narrow, inspectable agent workflows rather than general autonomy.',
      zh: '这个项目最有价值的证据不是通用自主性，而是窄而可检查的 Agent 工作流。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['developer-tools', 'ai-agents'],
    continentSlugs: ['debugging-error-repair', 'agent-product-workflows'],
    relatedPostSlugs: ['harness-engineering-agent-era'],
    relatedProjectSlugs: ['errorpare'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'ai-coding-workflow-human-review',
    type: 'practice-note',
    title: {
      en: 'AI coding workflows need human review surfaces',
      zh: 'AI 编程工作流需要人工审查界面',
    },
    summary: {
      en: 'The useful workflow is not hands-off generation; it is scoped delegation, inspection, tests, and reversible repair.',
      zh: '有用的工作流不是完全放手生成，而是明确范围、检查、测试和可回滚修复。',
    },
    judgment: {
      en: 'Review and rollback are product features of developer tools, not just engineering habits.',
      zh: '审查和回滚不仅是工程习惯，也是开发者工具的产品能力。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['developer-tools'],
    continentSlugs: ['ai-coding-workflow', 'devex-reliability'],
    relatedPostSlugs: ['openclow-webui-troubleshooting', 'harness-engineering-agent-era'],
    relatedProjectSlugs: ['errorpare'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'model-catalog-builder-evidence',
    type: 'project-evidence',
    title: {
      en: 'Model Catalog Builder makes model choice inspectable',
      zh: 'Model Catalog Builder 让模型选择变得可检查',
    },
    summary: {
      en: 'The project connects developer-tool evaluation with product judgment about model cost, capability, and fit.',
      zh: '这个项目把开发者工具评估与模型成本、能力和适配度的产品判断连接起来。',
    },
    judgment: {
      en: 'Model selection should be treated as a product and workflow decision, not a leaderboard habit.',
      zh: '模型选择应该被看作产品与工作流决策，而不是排行榜习惯。',
    },
    status: 'verified',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['developer-tools', 'product-judgment'],
    continentSlugs: ['tool-evaluation', 'ai-feature-design'],
    relatedPostSlugs: ['ai-fast-mode-hardware-economics'],
    relatedProjectSlugs: ['model-catlog-builder'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'thin-wrapper-to-workflow-products',
    type: 'case-study',
    title: {
      en: 'The useful AI product shift is from wrapper to workflow',
      zh: '有用的 AI 产品正在从外壳走向工作流',
    },
    summary: {
      en: 'Recent AI product signals are grouped around workflow embedding, trust cost, and the gap between demo and daily use.',
      zh: '近期 AI 产品信号被归纳为工作流嵌入、信任成本，以及 demo 与日常使用之间的差距。',
    },
    judgment: {
      en: 'A feature becomes durable when it reduces a repeated job, not when it merely exposes a model capability.',
      zh: '一个功能能长期成立，是因为它减少了重复任务，而不只是展示模型能力。',
    },
    status: 'working-hypothesis',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['product-judgment', 'ai-research'],
    continentSlugs: ['ai-product-case-studies', 'research-to-product'],
    relatedPostSlugs: [
      'sequoia-ai-ascent-2026',
      'anthropic-claude-opus-4-8-dynamic-workflows',
      'ai-alchemy-employee-skills',
    ],
    relatedProjectSlugs: ['model-catlog-builder'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-08-01',
  },
  {
    slug: 'product-judgment-frameworks-workflow',
    type: 'thesis',
    title: {
      en: 'Product judgment improves when workflow claims are explicit',
      zh: '把工作流假设说清楚，产品判断才会变好',
    },
    summary: {
      en: 'Case notes are organized around user job, frequency, trust cost, switching cost, and model boundary.',
      zh: '案例笔记围绕用户任务、频率、信任成本、切换成本和模型能力边界组织。',
    },
    judgment: {
      en: 'The atlas should show product judgment as a training system, not as overconfident advice.',
      zh: '知识星图应该把产品判断呈现为训练系统，而不是过度自信的建议。',
    },
    status: 'observing',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['product-judgment'],
    continentSlugs: ['product-judgment-frameworks', 'pm-skill-stack'],
    relatedPostSlugs: ['purpose-profit-dan-koe', 'sequoia-ai-ascent-2026'],
    relatedProjectSlugs: ['aitexttool'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'creative-output-loop',
    type: 'thesis',
    title: {
      en: 'Creative output is a loop, not a content queue',
      zh: '创作输出是循环，不是内容队列',
    },
    summary: {
      en: 'Inputs become thinking models, writing, projects, retrospectives, and revised judgments over time.',
      zh: '输入会逐步变成思维模型、文章、项目、复盘和被修订的判断。',
    },
    judgment: {
      en: 'A personal knowledge system is only useful if it changes what gets built and revised.',
      zh: '个人知识系统只有在改变实际构建与修订行为时才真正有用。',
    },
    status: 'in-practice',
    staleness: 'fresh',
    visibility: 'public',
    planetSlugs: ['personal-systems', 'rag'],
    continentSlugs: ['creative-output-loop', 'knowledge-compilation'],
    relatedPostSlugs: [
      '5d-thinking-ai-engineer',
      'purpose-profit-dan-koe',
      'karpathy-ai-learning-system',
    ],
    relatedProjectSlugs: ['secondbrain'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
  },
  {
    slug: 'open-question-ai-consciousness-product',
    type: 'open-question',
    title: {
      en: 'Which consciousness claims are useful for product work?',
      zh: '哪些 AI 意识讨论对产品工作真的有用？',
    },
    summary: {
      en: 'This is tracked as an unresolved question about language, user trust, and where speculative framing becomes product risk.',
      zh: '这是一个关于语言、用户信任，以及推测性叙事何时变成产品风险的开放问题。',
    },
    judgment: {
      en: 'The question should stay marked as unresolved until it is tied to clearer user or engineering decisions.',
      zh: '在它还没有连接到更清晰的用户或工程决策前，应保持开放问题状态。',
    },
    status: 'working-hypothesis',
    staleness: 'needs-review',
    visibility: 'public',
    planetSlugs: ['personal-systems', 'ai-research'],
    continentSlugs: ['idea-inbox', 'embodied-intelligence'],
    relatedPostSlugs: ['ai-consciousness-functional-emotions'],
    relatedProjectSlugs: [],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-07-09',
  },
  {
    slug: 'clothingrecycler-retrospective',
    type: 'case-study',
    title: {
      en: 'ClothingRecycler as a product retrospective seed',
      zh: 'ClothingRecycler 是产品复盘的种子案例',
    },
    summary: {
      en: 'The project is kept as evidence for user-problem framing, workflow shape, and retrospective practice.',
      zh: '这个项目被保留为用户问题、工作流形态和产品复盘练习的证据。',
    },
    judgment: {
      en: 'Early projects are useful when they make future product judgment more concrete.',
      zh: '早期项目的价值在于让后续产品判断更具体。',
    },
    status: 'draft',
    staleness: 'needs-review',
    visibility: 'public',
    planetSlugs: ['product-judgment', 'personal-systems'],
    continentSlugs: ['product-retrospectives', 'self-review'],
    relatedPostSlugs: [],
    relatedProjectSlugs: ['clothingrecycler'],
    sourceLinks: [],
    createdAt: '2026-06-09',
    lastUpdated: '2026-06-09',
    lastReviewed: '2026-06-09',
    nextReviewDue: '2026-08-09',
  },
]

function compareDateDesc(left: { date: string }, right: { date: string }) {
  return new Date(right.date).getTime() - new Date(left.date).getTime()
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

function includesQuery(text: LocaleText | string | undefined, query: string) {
  if (!text) {
    return false
  }

  const value = typeof text === 'string' ? text : `${text.en} ${text.zh}`

  return normalize(value).includes(query)
}

function scoreText(text: LocaleText | string | undefined, query: string, weight: number) {
  return includesQuery(text, query) ? weight : 0
}

function getPostTitle(post: BlogPostSummary): LocaleText {
  return {
    en: post.titleEn ?? post.title,
    zh: post.title,
  }
}

function getPostSummary(post: BlogPostSummary): LocaleText {
  return {
    en: post.excerptEn ?? post.excerpt,
    zh: post.excerpt,
  }
}

function getProjectTitle(project: ProjectSummary): LocaleText {
  return {
    en: project.title,
    zh: project.titleZh ?? project.title,
  }
}

function getProjectSummary(project: ProjectSummary): LocaleText {
  return {
    en: project.description,
    zh: project.descriptionZh ?? project.description,
  }
}

export function getAtlasPlanets() {
  return ATLAS_PLANETS
}

export function getAtlasPlanet(slug: string | null | undefined) {
  return ATLAS_PLANETS.find((planet) => planet.slug === slug) ?? null
}

export function getAtlasContinent(
  planetSlug: string | null | undefined,
  continentSlug: string | null | undefined
) {
  const planet = getAtlasPlanet(planetSlug)

  return (
    planet?.continents.find((continent) => continent.slug === continentSlug) ??
    null
  )
}

export function getAtlasEntry(slug: string | null | undefined) {
  return ATLAS_ENTRIES.find((entry) => entry.slug === slug) ?? null
}

export function getAtlasEntries() {
  return ATLAS_ENTRIES
}

export function getPublicAtlasEntries() {
  return ATLAS_ENTRIES.filter(
    (entry) => entry.visibility === 'public' && entry.staleness !== 'archived'
  )
}

export function getDeferredEntries() {
  return ATLAS_ENTRIES.filter((entry) => entry.visibility === 'deferred')
}

export function getEntriesForPlanet(planetSlug: AtlasPlanetSlug) {
  return getPublicAtlasEntries().filter((entry) =>
    entry.planetSlugs.includes(planetSlug)
  )
}

export function getEntriesForContinent(
  planetSlug: AtlasPlanetSlug,
  continentSlug: string
) {
  return getEntriesForPlanet(planetSlug).filter((entry) =>
    entry.continentSlugs.includes(continentSlug)
  )
}

export function getRelatedPostsForEntry(
  entry: AtlasEntry,
  posts = getBlogPosts()
) {
  const postBySlug = new Map(posts.map((post) => [post.slug, post]))

  return entry.relatedPostSlugs
    .map((slug) => postBySlug.get(slug))
    .filter((post): post is BlogPostSummary => Boolean(post))
}

export function getRelatedProjectsForEntry(
  entry: AtlasEntry,
  projects = getProjectSummaries()
) {
  const projectBySlug = new Map(projects.map((project) => [project.slug, project]))

  return entry.relatedProjectSlugs
    .map((slug) => projectBySlug.get(slug))
    .filter((project): project is ProjectSummary => Boolean(project))
}

export function getEntriesDueForReview(
  now = new Date('2026-06-11T00:00:00.000Z'),
  entries = getPublicAtlasEntries()
) {
  return entries.filter((entry) => {
    if (!entry.nextReviewDue) {
      return false
    }

    return new Date(entry.nextReviewDue).getTime() <= now.getTime()
  })
}

export function getStaleEntries(entries = getPublicAtlasEntries()) {
  return entries.filter(
    (entry) => entry.staleness === 'needs-review' || entry.staleness === 'stale'
  )
}

export function getRecentRevisionUpdates(
  entries = getPublicAtlasEntries()
): AtlasRecentUpdate[] {
  return entries.flatMap((entry) =>
    (entry.revisionNotes ?? []).map((revision) => ({
      type: 'revision',
      slug: `${entry.slug}-${revision.date}`,
      title: {
        en: `Revision: ${entry.title.en}`,
        zh: `修订：${entry.title.zh}`,
      },
      summary: revision.summary,
      date: revision.date,
      href: buildAtlasHref({
        mode: 'planet',
        planetSlug: entry.planetSlugs[0],
        continentSlug: entry.continentSlugs[0],
        entrySlug: entry.slug,
      }),
      planetSlug: entry.planetSlugs[0],
      continentSlug: entry.continentSlugs[0],
      entrySlug: entry.slug,
    }))
  )
}

export function getRecentAtlasUpdates(
  limit = 8,
  entries = getPublicAtlasEntries(),
  posts = getBlogPosts(),
  projects = getProjectSummaries()
): AtlasRecentUpdate[] {
  const entryUpdates: AtlasRecentUpdate[] = entries.map((entry) => ({
    type: 'entry',
    slug: entry.slug,
    title: entry.title,
    summary: entry.summary,
    date: entry.lastUpdated,
    href: buildAtlasHref({
      mode: 'planet',
      planetSlug: entry.planetSlugs[0],
      continentSlug: entry.continentSlugs[0],
      entrySlug: entry.slug,
    }),
    planetSlug: entry.planetSlugs[0],
    continentSlug: entry.continentSlugs[0],
    entrySlug: entry.slug,
  }))

  const postUpdates: AtlasRecentUpdate[] = posts.slice(0, 6).map((post) => ({
    type: 'post',
    slug: post.slug,
    title: getPostTitle(post),
    summary: getPostSummary(post),
    date: post.date,
    href: `/blog/${post.slug}`,
  }))

  const projectUpdates: AtlasRecentUpdate[] = projects.slice(0, 4).map((project) => ({
    type: 'project',
    slug: project.slug,
    title: getProjectTitle(project),
    summary: getProjectSummary(project),
    date: project.date,
    href: `/projects/${project.slug}`,
  }))

  return [
    ...entryUpdates,
    ...getRecentRevisionUpdates(entries),
    ...postUpdates,
    ...projectUpdates,
  ]
    .sort(compareDateDesc)
    .slice(0, limit)
}

export function getAtlasIndexGroups(
  entries = getPublicAtlasEntries()
): AtlasIndexPlanetGroup[] {
  return ATLAS_PLANETS.map((planet) => ({
    ...planet,
    continentGroups: planet.continents.map((continent) => ({
      ...continent,
      entries: entries.filter(
        (entry) =>
          entry.planetSlugs.includes(planet.slug) &&
          entry.continentSlugs.includes(continent.slug)
      ),
    })),
  }))
}

export function searchAtlas(
  query: string,
  limit = 12,
  entries = getPublicAtlasEntries(),
  posts = getBlogPosts(),
  projects = getProjectSummaries(),
  claims: AtlasClaim[] = []
): AtlasSearchResult[] {
  const normalizedQuery = normalize(query)

  if (!normalizedQuery) {
    return []
  }

  const postBySlug = new Map(posts.map((post) => [post.slug, post]))
  const projectBySlug = new Map(projects.map((project) => [project.slug, project]))
  const results: AtlasSearchResult[] = []

  // Only published claims reach search (inbox isolation, TC3). A claim takes
  // precedence over the entry it covers so a concept appears exactly once (DM4).
  const publishedClaims = claims.filter((claim) => claim.draftState === 'published')
  const coveredEntrySlugs = new Set(
    publishedClaims
      .map((claim) => claim.entrySlug)
      .filter((slug): slug is string => Boolean(slug))
  )

  for (const planet of ATLAS_PLANETS) {
    const score =
      scoreText(planet.title, normalizedQuery, 24) +
      scoreText(planet.shortTitle, normalizedQuery, 18) +
      scoreText(planet.description, normalizedQuery, 6)

    if (score > 0) {
      results.push({
        type: 'planet',
        slug: planet.slug,
        title: planet.title,
        summary: planet.description,
        planetSlug: planet.slug,
        href: buildAtlasHref({
          mode: 'planet',
          planetSlug: planet.slug,
          continentSlug: planet.defaultContinentSlug,
        }),
        score,
      })
    }

    for (const continent of planet.continents) {
      const continentScore =
        scoreText(continent.title, normalizedQuery, 20) +
        scoreText(continent.description, normalizedQuery, 5) +
        scoreText(planet.title, normalizedQuery, 4)

      if (continentScore > 0) {
        results.push({
          type: 'continent',
          slug: continent.slug,
          title: continent.title,
          summary: continent.description,
          planetSlug: planet.slug,
          continentSlug: continent.slug,
          href: buildAtlasHref({
            mode: 'planet',
            planetSlug: planet.slug,
            continentSlug: continent.slug,
          }),
          score: continentScore,
        })
      }
    }
  }

  for (const claim of publishedClaims) {
    const score =
      scoreText(claim.conclusion, normalizedQuery, 28) +
      scoreText(claim.reasoning, normalizedQuery, 8)

    if (score > 0) {
      const homePlanet = getAtlasPlanet(claim.homePlanetSlug)
      results.push({
        type: 'claim',
        slug: claim.slug,
        title: claim.conclusion,
        summary: claim.reasoning,
        planetSlug: claim.homePlanetSlug,
        entrySlug: claim.entrySlug,
        claimSlug: claim.slug,
        href: buildAtlasHref({
          mode: 'planet',
          planetSlug: claim.homePlanetSlug,
          continentSlug: homePlanet?.defaultContinentSlug ?? claim.homePlanetSlug,
        }),
        score,
      })
    }
  }

  for (const entry of entries) {
    if (coveredEntrySlugs.has(entry.slug)) {
      continue
    }

    const relatedPosts = entry.relatedPostSlugs
      .map((slug) => postBySlug.get(slug))
      .filter((post): post is BlogPostSummary => Boolean(post))
    const relatedProjects = entry.relatedProjectSlugs
      .map((slug) => projectBySlug.get(slug))
      .filter((project): project is ProjectSummary => Boolean(project))

    const evidenceText = [
      ...relatedPosts.map((post) => `${post.title} ${post.titleEn ?? ''}`),
      ...relatedProjects.map(
        (project) => `${project.title} ${project.titleZh ?? ''}`
      ),
    ].join(' ')

    const score =
      scoreText(entry.title, normalizedQuery, 28) +
      scoreText(entry.summary, normalizedQuery, 8) +
      scoreText(entry.judgment, normalizedQuery, 5) +
      scoreText(ATLAS_ENTRY_TYPE_LABELS[entry.type], normalizedQuery, 3) +
      scoreText(evidenceText, normalizedQuery, 6)

    if (score > 0) {
      results.push({
        type: 'entry',
        slug: entry.slug,
        title: entry.title,
        summary: entry.summary,
        planetSlug: entry.planetSlugs[0],
        continentSlug: entry.continentSlugs[0],
        entrySlug: entry.slug,
        href: buildAtlasHref({
          mode: 'planet',
          planetSlug: entry.planetSlugs[0],
          continentSlug: entry.continentSlugs[0],
          entrySlug: entry.slug,
        }),
        score,
      })
    }
  }

  return results.sort((left, right) => right.score - left.score).slice(0, limit)
}

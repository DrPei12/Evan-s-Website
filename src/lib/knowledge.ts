import { getBlogPosts, type BlogPostSummary } from './blog.ts'
import { getProjectSummaries, type ProjectSummary } from './projects.ts'
import {
  getTopicPosts,
  KNOWLEDGE_TOPICS,
  type KnowledgeTopic,
} from './topics.ts'

export interface ReadingPathStep {
  type: 'blog' | 'project' | 'topic'
  slug: string
  title: string
  titleZh: string
  description?: string
  descriptionZh?: string
}

export interface ReadingPath {
  slug: string
  title: string
  titleZh: string
  description: string
  descriptionZh: string
  steps: ReadingPathStep[]
}

export interface TopicConsoleData extends KnowledgeTopic {
  postCount: number
  projectCount: number
  connectedPostSlugs: string[]
  connectedProjectSlugs: string[]
}

export interface KnowledgeContentItem {
  type: 'blog' | 'project'
  slug: string
  title: string
  titleZh?: string
  date: string
  category: string
  categoryZh?: string
  excerptOrDesc: string
  excerptOrDescZh?: string
  readingTimeMinutes?: number
  tags?: string[]
  githubUrl?: string
  demoUrl?: string
}

export interface KnowledgeConsoleData {
  topics: TopicConsoleData[]
  readingPaths: ReadingPath[]
  recentUpdates: KnowledgeContentItem[]
  featuredKnowledge: KnowledgeContentItem[]
  allPosts: KnowledgeContentItem[]
  allProjects: KnowledgeContentItem[]
}

export const CURATED_READING_PATHS: ReadingPath[] = [
  {
    slug: 'autonomous-ai-agents',
    title: 'Building Autonomous AI Agents',
    titleZh: '构建自主 AI Agent',
    description:
      'Move from reliable harnesses to self-evolving multi-agent systems.',
    descriptionZh: '从可靠评估框架出发，走向可自我演化的多 Agent 系统。',
    steps: [
      {
        type: 'blog',
        slug: 'harness-engineering-agent-era',
        title: 'Harness Engineering in the Agent Era',
        titleZh: 'Agent 时代的测试沙箱与评估工程',
        description:
          'Why reliable evaluations and execution environments are the real bottleneck for autonomous AI.',
        descriptionZh:
          '为什么可靠的评估工程与执行沙箱，是自主 AI 系统真正的瓶颈。',
      },
      {
        type: 'blog',
        slug: 'ouroboros-self-evolving-agent',
        title: 'Ouroboros: The Self-Evolving Agent Runtime',
        titleZh: 'Ouroboros：自我演化的 Agent 运行时',
        description:
          'A recursive loop where agents design, test, and refine their own sub-agents.',
        descriptionZh:
          '一个让 Agent 递归设计、测试并改进子 Agent 的运行时闭环。',
      },
      {
        type: 'project',
        slug: 'errorpare',
        title: 'ErrorPare: Agentic Debugger',
        titleZh: 'ErrorPare：智能排错助手',
        description:
          'A developer tool that uses agent loops to isolate and repair production issues.',
        descriptionZh:
          '一个用 Agent 闭环定位、复现并修复生产问题的开发者工具。',
      },
      {
        type: 'blog',
        slug: 'claude-agent-teams',
        title: 'Designing Multi-Agent Teams with Claude',
        titleZh: '基于 Claude 设计多 Agent 团队',
        description:
          'Dispatcher patterns, state sharing, and specialized LLM worker design.',
        descriptionZh:
          '关于动态调度、状态共享与专门化 LLM 工作者的系统设计。',
      },
    ],
  },
  {
    slug: 'production-rag-memory',
    title: 'Architecting Production RAG and External Memory',
    titleZh: '构建生产级 RAG 与外部记忆',
    description:
      'Understand how retrieval, knowledge graphs, and local-first memory become a second brain.',
    descriptionZh:
      '理解检索、知识图谱与本地优先记忆如何组成第二大脑。',
    steps: [
      {
        type: 'project',
        slug: 'secondbrain',
        title: 'Second Brain System',
        titleZh: '第二大脑知识管理系统',
        description:
          'A local-first personal knowledge base with vector retrieval and structured memory.',
        descriptionZh:
          '一个本地优先、具备向量检索和结构化记忆的个人知识库系统。',
      },
      {
        type: 'blog',
        slug: '5d-thinking-ai-engineer',
        title: '5D Thinking for the Modern AI Engineer',
        titleZh: '现代 AI 工程师的五维思考模型',
        description:
          'A way to structure context so humans and agents can reason with more precision.',
        descriptionZh:
          '一种组织上下文的方法，让人类和 Agent 都能更精确地推理。',
      },
      {
        type: 'blog',
        slug: 'ai-news-weekly-2026-05-22',
        title: 'Weekly Knowledge: Long-Context Retrieval and Hybrid Search',
        titleZh: '每周知识：长上下文检索与混合搜索',
        description:
          'How long-context models and structured retrieval complement each other.',
        descriptionZh: '长上下文模型与结构化检索如何互补，而不是彼此取代。',
      },
    ],
  },
  {
    slug: 'ai-product-engineering',
    title: 'AI Product Engineering and Design Metacognition',
    titleZh: 'AI 产品工程与设计元认知',
    description:
      'Connect raw model capability to workflow value, product judgment, and useful interfaces.',
    descriptionZh:
      '把模型能力连接到工作流价值、产品判断和真正可用的界面。',
    steps: [
      {
        type: 'blog',
        slug: 'purpose-profit-dan-koe',
        title: 'Purpose and Profit: Metacognitive Business Systems',
        titleZh: '目标与利润：元认知视角下的商业系统',
        description:
          'How creators turn conceptual models into modular operating leverage.',
        descriptionZh: '创作者如何把核心概念模型转化为模块化的运营杠杆。',
      },
      {
        type: 'blog',
        slug: 'ai-alchemy-employee-skills',
        title: 'The AI Alchemy: Rewriting Employee Skill Matrices',
        titleZh: 'AI 炼金术：重构个人与组织能力矩阵',
        description:
          'How AI systems change what individual contributors can reliably produce.',
        descriptionZh: 'AI 系统如何改变个人贡献者能够稳定交付的能力边界。',
      },
      {
        type: 'project',
        slug: 'model-catlog-builder',
        title: 'Model Catalog Builder',
        titleZh: '模型目录构建器',
        description:
          'A tool for comparing model providers, tradeoffs, and cost-performance curves.',
        descriptionZh: '一个用于比较模型供应商、取舍和性价比曲线的工具。',
      },
      {
        type: 'blog',
        slug: 'sequoia-ai-ascent-2026',
        title: 'Analysis: Sequoia AI Ascent 2026 Highlights',
        titleZh: '深度解析：红杉资本 AI Ascent 2026 趋势',
        description:
          'A market read on the shift from thin AI wrappers to full-stack workflows.',
        descriptionZh:
          '关于市场从薄层 AI 外壳转向全栈工作流系统的趋势判断。',
      },
    ],
  },
]

const FEATURED_POST_SLUGS = [
  '5d-thinking-ai-engineer',
  'harness-engineering-agent-era',
  'ouroboros-self-evolving-agent',
  'sequoia-ai-ascent-2026',
]

const FEATURED_PROJECT_SLUGS = ['secondbrain', 'errorpare']

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

function getTopicProjects(topic: KnowledgeTopic, projects: ProjectSummary[]) {
  const normalizedKeywords = topic.keywords.map(normalize)

  return projects.filter((project) => {
    const haystack = normalize(
      [
        project.slug,
        project.title,
        project.titleZh,
        project.description,
        project.descriptionZh,
        project.category,
        project.categoryZh,
        ...project.tags,
      ]
        .filter(Boolean)
        .join(' ')
    )

    return normalizedKeywords.some((keyword) => haystack.includes(keyword))
  })
}

function postToKnowledgeItem(post: BlogPostSummary): KnowledgeContentItem {
  return {
    type: 'blog',
    slug: post.slug,
    title: post.titleEn ?? post.title,
    titleZh: post.title,
    date: post.date,
    category: post.category,
    excerptOrDesc: post.excerptEn ?? post.excerpt,
    excerptOrDescZh: post.excerpt,
    readingTimeMinutes: post.readingTimeMinutes,
    tags: post.tags,
  }
}

function projectToKnowledgeItem(project: ProjectSummary): KnowledgeContentItem {
  return {
    type: 'project',
    slug: project.slug,
    title: project.title,
    titleZh: project.titleZh,
    date: project.date,
    category: project.category,
    categoryZh: project.categoryZh,
    excerptOrDesc: project.description,
    excerptOrDescZh: project.descriptionZh,
    tags: project.tags,
    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,
  }
}

export function getKnowledgeConsoleData(): KnowledgeConsoleData {
  const posts = getBlogPosts()
  const projects = getProjectSummaries()

  const topics: TopicConsoleData[] = KNOWLEDGE_TOPICS.map((topic) => {
    const topicPosts = getTopicPosts(topic, posts)
    const topicProjects = getTopicProjects(topic, projects)

    return {
      ...topic,
      postCount: topicPosts.length,
      projectCount: topicProjects.length,
      connectedPostSlugs: topicPosts.map((post) => post.slug),
      connectedProjectSlugs: topicProjects.map((project) => project.slug),
    }
  })

  const recentUpdates = [
    ...posts.slice(0, 4).map(postToKnowledgeItem),
    ...projects.slice(0, 2).map(projectToKnowledgeItem),
  ].sort((left, right) => {
    return new Date(right.date).getTime() - new Date(left.date).getTime()
  })

  const featuredPosts = posts
    .filter((post) => FEATURED_POST_SLUGS.includes(post.slug))
    .map(postToKnowledgeItem)
  const featuredProjects = projects
    .filter((project) => FEATURED_PROJECT_SLUGS.includes(project.slug))
    .map(projectToKnowledgeItem)

  return {
    topics,
    readingPaths: CURATED_READING_PATHS,
    recentUpdates,
    featuredKnowledge: [...featuredPosts, ...featuredProjects],
    allPosts: posts.map(postToKnowledgeItem),
    allProjects: projects.map(projectToKnowledgeItem),
  }
}

import type { BlogPostSummary } from './blog'
import type { Language } from './languagePreference'

export type KnowledgeTopic = {
  slug: string
  title: string
  titleZh: string
  description: string
  descriptionZh: string
  keywords: string[]
}

export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    slug: 'ai-agents',
    title: 'AI Agents',
    titleZh: 'AI Agent',
    description:
      'Agent workflows, multi-agent coding, autonomy, runtime design, and the systems needed to make agents useful.',
    descriptionZh:
      '关于 Agent 工作流、多智能体编程、自主性、运行时设计，以及让 Agent 真正可用的系统机制。',
    keywords: [
      'agent',
      'agents',
      'ai assistant',
      'claude',
      'openclaw',
      'ouroboros',
      'harness engineering',
      'multi-agent',
      '多智能体',
      'ai助手',
      '系统设计',
    ],
  },
  {
    slug: 'developer-tools',
    title: 'Developer Tools',
    titleZh: '开发者工具',
    description:
      'Tools, debugging practices, automation, and interfaces that make software work easier to inspect and operate.',
    descriptionZh:
      '关于开发者工具、故障排查、自动化，以及让软件工作更容易被检查和运行的界面。',
    keywords: [
      'developer',
      'developer tools',
      'tool',
      'tools',
      'debugging',
      'troubleshooting',
      'openclaw',
      'technical practice',
      '效率工具',
      '故障排查',
      '技术排错',
      '工具调用',
    ],
  },
  {
    slug: 'rag-knowledge-systems',
    title: 'RAG and Knowledge Systems',
    titleZh: 'RAG 与知识系统',
    description:
      'Retrieval, long-term memory, second-brain systems, and content structures that help humans and agents reason over knowledge.',
    descriptionZh:
      '关于检索、长期记忆、第二大脑，以及帮助人类和 Agent 理解知识的内容结构。',
    keywords: [
      'rag',
      'retrieval',
      'knowledge',
      'memory',
      'second brain',
      '第二大脑',
      'external memory',
    ],
  },
  {
    slug: 'ai-research-notes',
    title: 'AI Research Notes',
    titleZh: 'AI 研究笔记',
    description:
      'Research-informed notes on model capability, world models, robotics, neuroscience, compute infrastructure, and AI governance.',
    descriptionZh:
      '围绕模型能力、世界模型、机器人、神经科学、算力基础设施与 AI 治理的研究型笔记。',
    keywords: [
      'ai',
      'anthropic',
      'google',
      'deepmind',
      'world model',
      'lidar',
      'robotics',
      'neuroscience',
      'compute',
      'agi',
      'gpu',
      'tpu',
      'ai治理',
      '世界模型',
      '脑科学',
      '神经科学',
      '机器人',
      '自动驾驶',
      '算力',
    ],
  },
  {
    slug: 'product-thinking',
    title: 'Product Thinking',
    titleZh: '产品思考',
    description:
      'How AI products create value, where workflows break, and how builders can turn technical capability into useful systems.',
    descriptionZh:
      '关于 AI 产品如何创造价值、工作流在哪里断裂，以及构建者如何把技术能力变成可用系统。',
    keywords: [
      'product',
      'workflow',
      'builder',
      'purpose',
      'profit',
      'automation',
      'creator',
      '创造',
      '产品',
      '工作流',
    ],
  },
  {
    slug: 'personal-systems',
    title: 'Personal Systems',
    titleZh: '个人系统',
    description:
      'Personal growth, thinking models, metacognition, and the operating systems behind long-term creative work.',
    descriptionZh:
      '关于个人成长、思维模型、元认知，以及长期创造背后的个人操作系统。',
    keywords: [
      'personal growth',
      'thinking',
      'mental models',
      'metacognition',
      '5d',
      'dan koe',
      '个人成长',
      '思维模型',
      '元认知',
      '认知升级',
      '读书笔记',
    ],
  },
]

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

export function getKnowledgeTopic(slug: string) {
  return KNOWLEDGE_TOPICS.find((topic) => topic.slug === slug) ?? null
}

export function getLocalizedTopicTitle(
  topic: KnowledgeTopic,
  language: Language
) {
  return language === 'zh' ? topic.titleZh : topic.title
}

export function getLocalizedTopicDescription(
  topic: KnowledgeTopic,
  language: Language
) {
  return language === 'zh' ? topic.descriptionZh : topic.description
}

export function getAlternateTopicTitle(
  topic: KnowledgeTopic,
  language: Language
) {
  return language === 'zh' ? topic.title : topic.titleZh
}

export function getAlternateTopicDescription(
  topic: KnowledgeTopic,
  language: Language
) {
  return language === 'zh' ? topic.description : topic.descriptionZh
}

export function getTopicPosts(topic: KnowledgeTopic, posts: BlogPostSummary[]) {
  const normalizedKeywords = topic.keywords.map(normalize)

  return posts.filter((post) => {
    const haystack = normalize(
      [
        post.slug,
        post.title,
        post.titleEn,
        post.excerpt,
        post.excerptEn,
        post.category,
        ...post.tags,
      ]
        .filter(Boolean)
        .join(' ')
    )

    return normalizedKeywords.some((keyword) => haystack.includes(keyword))
  })
}

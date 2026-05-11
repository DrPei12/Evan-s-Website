import type { Language } from '@/lib/i18n'

export const ALL_BLOG_CATEGORY_FILTER = 'all'
export const IDEAS_BLOG_CATEGORY_KEY = 'ideas'
export const BLOG_CATEGORY_KEYS = [
  'ai-observations',
  IDEAS_BLOG_CATEGORY_KEY,
  'notes',
  'productivity-tools',
  'reading-notes',
  'tech-insights',
  'technical-practice',
  'thinking-methods',
] as const

const CATEGORY_ALIASES: Record<string, string> = {
  'ai observations': 'ai-observations',
  'ai观察': 'ai-observations',
  idea: IDEAS_BLOG_CATEGORY_KEY,
  ideas: IDEAS_BLOG_CATEGORY_KEY,
  notes: 'notes',
  'productivity tools': 'productivity-tools',
  'reading notes': 'reading-notes',
  'tech insights': 'tech-insights',
  'technical practice': 'technical-practice',
  'thinking methods': 'thinking-methods',
  '想法': IDEAS_BLOG_CATEGORY_KEY,
  '想法/ideas': IDEAS_BLOG_CATEGORY_KEY,
  '技术实践': 'technical-practice',
  '效率工具': 'productivity-tools',
  '科技洞察': 'tech-insights',
  '思考方法论': 'thinking-methods',
  '读书笔记': 'reading-notes',
  '随笔': 'notes',
}

const CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  'ai-observations': {
    en: 'AI Observations',
    zh: 'AI观察',
  },
  [IDEAS_BLOG_CATEGORY_KEY]: {
    en: 'Ideas',
    zh: '想法',
  },
  notes: {
    en: 'Notes',
    zh: '随笔',
  },
  'productivity-tools': {
    en: 'Productivity Tools',
    zh: '效率工具',
  },
  'reading-notes': {
    en: 'Reading Notes',
    zh: '读书笔记',
  },
  'tech-insights': {
    en: 'Tech Insights',
    zh: '科技洞察',
  },
  'technical-practice': {
    en: 'Technical Practice',
    zh: '技术实践',
  },
  'thinking-methods': {
    en: 'Thinking Methods',
    zh: '思考方法论',
  },
}

const CATEGORY_ORDER: Record<string, number> = {
  [IDEAS_BLOG_CATEGORY_KEY]: 0,
  'ai-observations': 1,
  'tech-insights': 2,
  'technical-practice': 3,
  'productivity-tools': 4,
  notes: 5,
  'thinking-methods': 6,
  'reading-notes': 7,
}

const TAG_LABELS: Record<string, Partial<Record<Language, string>>> = {
  '5D思维': { en: '5D Thinking' },
  AI助手: { en: 'AI Assistants' },
  AI工程: { en: 'AI Engineering' },
  AI工程师: { en: 'AI Engineer' },
  AI治理: { en: 'AI Governance' },
  Kardashev文明: { en: 'Kardashev Civilization' },
  个人成长: { en: 'Personal Growth' },
  介绍: { en: 'Introduction' },
  会话管理: { en: 'Session Management' },
  元认知: { en: 'Metacognition' },
  全脑仿真: { en: 'Whole-Brain Emulation' },
  世界模型: { en: 'World Models' },
  创作者: { en: 'Creator' },
  多线程AI: { en: 'Multi-Agent AI' },
  太瓦级算力: { en: 'Terawatt Compute' },
  太空数据中心: { en: 'Space Data Centers' },
  奇点: { en: 'Singularity' },
  工具调用: { en: 'Tool Calling' },
  开发者: { en: 'Developer' },
  强化学习: { en: 'Reinforcement Learning' },
  思维模型: { en: 'Mental Models' },
  技术排错: { en: 'Technical Debugging' },
  故障排查: { en: 'Troubleshooting' },
  效率工具: { en: 'Productivity Tools' },
  教程: { en: 'Tutorial' },
  数字意识: { en: 'Digital Consciousness' },
  点云: { en: 'Point Clouds' },
  机器人: { en: 'Robotics' },
  欢迎: { en: 'Welcome' },
  神经科学: { en: 'Neuroscience' },
  第二大脑: { en: 'Second Brain' },
  系统性思维: { en: 'Systems Thinking' },
  系统设计: { en: 'System Design' },
  自动驾驶: { en: 'Autonomous Driving' },
  脑科学: { en: 'Brain Science' },
  认知升级: { en: 'Cognitive Upgrade' },
  读书笔记: { en: 'Reading Notes' },
  因果推理: { en: 'Causal Inference' },
}

export function getBlogCategoryKey(category: string) {
  const normalizedCategory = category.trim().toLowerCase()

  return CATEGORY_ALIASES[normalizedCategory] ?? category.trim()
}

export function isKnownBlogCategory(category: string) {
  return BLOG_CATEGORY_KEYS.includes(
    getBlogCategoryKey(category) as (typeof BLOG_CATEGORY_KEYS)[number]
  )
}

export function getLocalizedBlogCategory(
  category: string,
  language: Language
) {
  const categoryKey = getBlogCategoryKey(category)

  return CATEGORY_LABELS[categoryKey]?.[language] ?? category.trim()
}

export function getLocalizedBlogTag(tag: string, language: Language) {
  return TAG_LABELS[tag]?.[language] ?? tag
}

export function compareBlogCategoryKeys(left: string, right: string) {
  const leftKey = getBlogCategoryKey(left)
  const rightKey = getBlogCategoryKey(right)
  const leftOrder = CATEGORY_ORDER[leftKey] ?? Number.MAX_SAFE_INTEGER
  const rightOrder = CATEGORY_ORDER[rightKey] ?? Number.MAX_SAFE_INTEGER

  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder
  }

  return getLocalizedBlogCategory(leftKey, 'en').localeCompare(
    getLocalizedBlogCategory(rightKey, 'en')
  )
}

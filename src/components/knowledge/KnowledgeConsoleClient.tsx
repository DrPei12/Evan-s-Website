'use client'

import type { FormEvent, ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  Search,
  Send,
} from 'lucide-react'
import Link from 'next/link'

import { useLanguage } from '@/components/LanguageProvider'
import type {
  KnowledgeConsoleData,
  KnowledgeContentItem,
  TopicConsoleData,
} from '@/lib/knowledge'

type ChatRole = 'user' | 'assistant'
type AssistantEventType =
  | 'status'
  | 'delta'
  | 'citation'
  | 'action'
  | 'error'
  | 'done'

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
}

interface Citation {
  title: string
  url: string
  type: string
  snippet: string
}

interface ActionChip {
  label: string
  url: string
}

interface ParsedStreamEvent {
  type: AssistantEventType
  payload: Record<string, unknown>
}

type Lang = 'en' | 'zh'

const copy = {
  en: {
    eyebrow: 'Public Wiki · Beta',
    title: "Evan's Public Wiki",
    subtitle:
      'A compiled knowledge wiki over my writing, projects, research trails, and source notes — focused on AI agents, RAG systems, developer tools, product thinking, and personal systems.',
    queryTitle: 'Query the public wiki',
    queryHelp:
      'Answers are grounded in public wiki pages, essays, project pages, and explicitly linked sources.',
    queryPlaceholder: 'Query the public wiki...',
    queryButton: 'Query',
    publicOnly: 'Public sources only',
    examplesLabel: 'Example prompts',
    examplePrompts: [
      'How does Ouroboros approach agent self-evolution?',
      'What is my current view on RAG as long-term memory?',
      'Which projects connect AI agents with developer tooling?',
    ],
    worksTitle: 'How this wiki works',
    startTitle: 'Start here',
    writingTitle: 'Recent Writing',
    notesTitle: 'Recent Notes',
    topicTitle: 'Topic Index',
    projectsTitle: 'Connected Projects',
    sourceTitle: 'Source Index',
    sourceBoundary:
      'This wiki only indexes public writing, public project pages, and explicitly linked source files.',
    searchLabel: 'Search topics, writing, and notes',
    searchPlaceholder: 'Search topics, writing, and notes...',
    noResults: 'No public wiki nodes match this search yet.',
    writingMeta: 'writing',
    projectMeta: 'projects',
    noteMeta: 'compiled topic note',
    inProgress: 'in progress',
    planned: 'planned',
    live: 'live',
    partial: 'partial',
    read: 'Read',
    open: 'Open',
    source: 'Source',
    demo: 'Demo',
    github: 'GitHub',
    citationsTitle: 'Sources',
    actionsTitle: 'Next links',
    loadingAnswer: 'Querying the public wiki...',
    statusConnecting: 'Connecting to the public wiki index...',
    errorHeading: 'Public wiki query unavailable',
    rateLimited: 'Rate limit exceeded (5/min). Please try again soon.',
    unavailable: 'RAG service offline. Showing the local public index only.',
    statusTitle: 'Wiki status',
    boundaryTitle: 'Source boundary',
    logTitle: 'Recent log',
    graphTitle: 'Related hubs',
    linksTitle: 'Feeds and machine-readable links',
    noWrite:
      'No write, admin, publishing, private-note, or GitHub mutation actions are exposed here.',
    operations: ['ingest', 'query', 'lint'],
    sourceRows: {
      essays: 'Essays',
      projects: 'Projects',
      notes: 'Notes',
      sourceFiles: 'Source files',
      rss: 'RSS',
      llms: 'llms.txt',
      github: 'GitHub',
      log: 'log.md',
      schema: 'schema',
    },
  },
  zh: {
    eyebrow: 'Public Wiki · Beta',
    title: "Evan's Public Wiki",
    subtitle:
      '一个由公开写作、项目、研究路径和 source notes 编译而成的知识 wiki，聚焦 AI agents、RAG systems、developer tools、product thinking 和 personal systems。',
    queryTitle: 'Query the public wiki / 查询公开 Wiki',
    queryHelp:
      '回答仅基于公开 wiki 页面、文章、项目页和明确链接的来源文件。',
    queryPlaceholder: 'Query the public wiki...',
    queryButton: '查询',
    publicOnly: 'Public sources only / 仅基于公开内容',
    examplesLabel: '示例问题',
    examplePrompts: [
      'Ouroboros 如何处理 agent self-evolution？',
      '我现在如何理解 RAG 作为长期记忆？',
      '哪些项目把 AI agents 和 developer tooling 连接起来？',
    ],
    worksTitle: 'How this wiki works / 这个 Wiki 如何工作',
    startTitle: 'Start here / 从这里开始',
    writingTitle: 'Recent Writing / 最近文章',
    notesTitle: 'Recent Notes / 最近笔记',
    topicTitle: 'Topic Index / 主题索引',
    projectsTitle: 'Connected Projects / 相关项目',
    sourceTitle: 'Source Index / 来源索引',
    sourceBoundary:
      'This wiki only indexes public writing, public project pages, and explicitly linked source files.',
    searchLabel: '搜索主题、文章和笔记',
    searchPlaceholder: 'Search topics, writing, and notes...',
    noResults: '当前没有匹配的公开 wiki 节点。',
    writingMeta: 'writing',
    projectMeta: 'projects',
    noteMeta: 'compiled topic note',
    inProgress: 'in progress',
    planned: 'planned',
    live: 'live',
    partial: 'partial',
    read: '阅读',
    open: '打开',
    source: '来源',
    demo: 'Demo',
    github: 'GitHub',
    citationsTitle: '来源',
    actionsTitle: '下一步链接',
    loadingAnswer: '正在查询公开 Wiki...',
    statusConnecting: '正在连接公开 wiki 索引...',
    errorHeading: '公开 Wiki 查询暂不可用',
    rateLimited: '请求过于频繁（5 次/分钟）。请稍后再试。',
    unavailable: 'RAG 服务暂时离线，目前只展示本地公开索引。',
    statusTitle: 'Wiki status / Wiki 状态',
    boundaryTitle: 'Source boundary / 来源边界',
    logTitle: 'Recent log / 最近记录',
    graphTitle: 'Related hubs / 相关节点',
    linksTitle: 'Feeds and machine-readable links',
    noWrite:
      '这里不开放写入、后台管理、发布、私有笔记或 GitHub 修改类操作。',
    operations: ['ingest', 'query', 'lint'],
    sourceRows: {
      essays: 'Essays',
      projects: 'Projects',
      notes: 'Notes',
      sourceFiles: 'Source files',
      rss: 'RSS',
      llms: 'llms.txt',
      github: 'GitHub',
      log: 'log.md',
      schema: 'schema',
    },
  },
} as const

const themeViewpoints: Record<
  string,
  { en: string; zh: string; titleEn?: string; titleZh?: string }
> = {
  'ai-agents': {
    titleEn: 'AI Agents',
    titleZh: 'AI Agents',
    en: 'Agents become interesting when they move beyond tool-calling demos into long-running systems with memory, evaluation, and self-modification loops.',
    zh: 'Agent 真正有趣的地方，是从工具调用 demo 走向具备记忆、评估和自我修改循环的长期系统。',
  },
  'rag-knowledge-systems': {
    titleEn: 'RAG & Knowledge Systems',
    titleZh: 'RAG & Knowledge Systems',
    en: 'I treat RAG less as document Q&A and more as an intermediate knowledge compilation layer between raw sources and durable memory.',
    zh: '我更愿意把 RAG 看成 raw sources 与长期记忆之间的知识编译层，而不只是文档问答。',
  },
  'developer-tools': {
    titleEn: 'Developer Tools',
    titleZh: 'Developer Tools',
    en: 'The best AI developer tools reduce the cost of understanding, debugging, and operating software instead of adding another chat surface.',
    zh: '好的 AI 开发者工具不只是多一个聊天框，而是降低理解、调试和运维软件系统的成本。',
  },
  'product-thinking': {
    titleEn: 'Product Thinking',
    titleZh: 'Product Thinking',
    en: 'The hard part of AI product work is turning model capability into workflows that remain useful after the demo glow fades.',
    zh: 'AI 产品真正难的地方，是把模型能力变成 demo 光环褪去后仍然可用的工作流。',
  },
  'ai-research-notes': {
    titleEn: 'AI Research Notes',
    titleZh: 'AI Research Notes',
    en: 'Research notes track model capability, world models, embodied intelligence, infrastructure, and governance as inputs to product judgment.',
    zh: '研究笔记用于追踪模型能力、世界模型、具身智能、基础设施和治理问题，并把它们转化为产品判断。',
  },
  'personal-systems': {
    titleEn: 'Personal Systems',
    titleZh: 'Personal Systems',
    en: 'Personal systems are the operating layer behind long-term creative work: memory, metacognition, routines, and decision hygiene.',
    zh: '个人系统是长期创造背后的操作层：记忆、元认知、习惯和决策卫生。',
  },
}

const startEntries = [
  {
    slug: 'ai-agents',
    title: 'AI Agents',
    titleZh: 'AI Agents',
    description:
      'Follow how agents evolve from demos into systems with memory, evals, tools, and repair loops.',
    descriptionZh:
      '从这里看 agent 如何从 demo 变成具备记忆、评估、工具和修复循环的系统。',
  },
  {
    slug: 'rag-knowledge-systems',
    title: 'RAG & Memory Systems',
    titleZh: 'RAG & Memory Systems',
    description:
      'Trace the move from document Q&A toward durable memory and compiled knowledge structures.',
    descriptionZh:
      '追踪 RAG 如何从文档问答走向长期记忆和可维护的知识编译层。',
  },
  {
    slug: 'developer-tools',
    title: 'Developer Tools',
    titleZh: 'Developer Tools',
    description:
      'Study how AI enters debugging, review, automation, and the daily workflow of building software.',
    descriptionZh:
      '研究 AI 如何进入调试、评审、自动化，以及日常软件构建工作流。',
  },
  {
    slug: 'product-thinking',
    title: 'Product Systems',
    titleZh: 'Product Systems',
    description:
      'Read the product lens: where capability becomes workflow, habit, and durable user value.',
    descriptionZh:
      '从产品系统视角阅读：能力如何变成工作流、习惯和持续用户价值。',
  },
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isAssistantEventType(value: string): value is AssistantEventType {
  return (
    value === 'status' ||
    value === 'delta' ||
    value === 'citation' ||
    value === 'action' ||
    value === 'error' ||
    value === 'done'
  )
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

function getItemUrl(item: KnowledgeContentItem) {
  return item.type === 'blog'
    ? `/blog/${item.slug}`
    : `/projects/${item.slug}`
}

function getItemTitle(item: KnowledgeContentItem, language: Lang) {
  return language === 'zh' ? item.titleZh || item.title : item.title
}

function getItemDescription(item: KnowledgeContentItem, language: Lang) {
  return language === 'zh'
    ? item.excerptOrDescZh || item.excerptOrDesc
    : item.excerptOrDesc
}

function getThemeTitle(topic: TopicConsoleData, language: Lang) {
  const viewpoint = themeViewpoints[topic.slug]
  if (language === 'zh') {
    return viewpoint?.titleZh || topic.titleZh
  }

  return viewpoint?.titleEn || topic.title
}

function getThemeDescription(topic: TopicConsoleData, language: Lang) {
  const viewpoint = themeViewpoints[topic.slug]
  if (!viewpoint) {
    return language === 'zh' ? topic.descriptionZh : topic.description
  }

  return language === 'zh' ? viewpoint.zh : viewpoint.en
}

function formatDate(date: string, language: Lang) {
  return new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

function parseStreamEvent(block: string): ParsedStreamEvent | null {
  const lines = block.split('\n')
  const eventLine = lines.find((line) => line.startsWith('event: '))
  const dataLine = lines.find((line) => line.startsWith('data: '))

  if (!eventLine || !dataLine) {
    return null
  }

  const rawType = eventLine.replace('event: ', '').trim()
  if (!isAssistantEventType(rawType)) {
    return null
  }

  try {
    const payload = JSON.parse(dataLine.replace('data: ', '').trim()) as unknown
    return isRecord(payload) ? { type: rawType, payload } : null
  } catch {
    return null
  }
}

function citationFromPayload(payload: Record<string, unknown>): Citation | null {
  if (
    typeof payload.title !== 'string' ||
    typeof payload.url !== 'string' ||
    typeof payload.type !== 'string' ||
    typeof payload.snippet !== 'string'
  ) {
    return null
  }

  return {
    title: payload.title,
    url: payload.url,
    type: payload.type,
    snippet: payload.snippet,
  }
}

function actionFromPayload(payload: Record<string, unknown>): ActionChip | null {
  if (typeof payload.label !== 'string' || typeof payload.url !== 'string') {
    return null
  }

  return {
    label: payload.label,
    url: payload.url,
  }
}

function matchesQuery(
  item: KnowledgeContentItem | TopicConsoleData,
  query: string
) {
  if (!query) {
    return true
  }

  const fields =
    'keywords' in item
      ? [
          item.slug,
          item.title,
          item.titleZh,
          item.description,
          item.descriptionZh,
          ...item.keywords,
          themeViewpoints[item.slug]?.en,
          themeViewpoints[item.slug]?.zh,
        ]
      : [
          item.slug,
          item.title,
          item.titleZh,
          item.category,
          item.categoryZh,
          item.excerptOrDesc,
          item.excerptOrDescZh,
          ...(item.tags ?? []),
        ]

  return normalize(fields.filter(Boolean).join(' ')).includes(query)
}

function getRelatedTopics(project: KnowledgeContentItem, topics: TopicConsoleData[]) {
  return topics.filter((topic) =>
    topic.connectedProjectSlugs.includes(project.slug)
  )
}

function getRelatedWriting(
  project: KnowledgeContentItem,
  topics: TopicConsoleData[],
  posts: KnowledgeContentItem[]
) {
  const relatedPostSlugs = getRelatedTopics(project, topics).flatMap(
    (topic) => topic.connectedPostSlugs
  )

  return posts.filter((post) => relatedPostSlugs.includes(post.slug)).slice(0, 2)
}

function SectionHeading({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="mb-5 border-b border-gray-200 pb-3 dark:border-gray-800">
      <h2
        id={id}
        className="text-xl font-semibold tracking-tight text-gray-950 dark:text-white"
      >
        {title}
      </h2>
      {children && (
        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
          {children}
        </p>
      )}
    </div>
  )
}

function InlineLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className="underline decoration-gray-300 underline-offset-4 transition hover:text-accent-600 hover:decoration-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:decoration-gray-700 dark:hover:text-accent-300 dark:focus-visible:ring-offset-gray-950"
    >
      {children}
    </Link>
  )
}

function ExternalOrInternalLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  const isExternal = href.startsWith('http')

  return (
    <Link
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noreferrer' : undefined}
      className="inline-flex items-center gap-1 underline decoration-gray-300 underline-offset-4 transition hover:text-accent-600 hover:decoration-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:decoration-gray-700 dark:hover:text-accent-300 dark:focus-visible:ring-offset-gray-950"
    >
      {children}
      <ArrowUpRight size={13} aria-hidden="true" />
    </Link>
  )
}

export default function KnowledgeConsoleClient({
  initialData,
}: {
  initialData: KnowledgeConsoleData
}) {
  const { language } = useLanguage()
  const lang: Lang = language === 'zh' ? 'zh' : 'en'
  const text = copy[lang]
  const data = initialData
  const [searchQuery, setSearchQuery] = useState('')
  const [inputPrompt, setInputPrompt] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatStatus, setChatStatus] = useState('')
  const [citations, setCitations] = useState<Citation[]>([])
  const [suggestedActions, setSuggestedActions] = useState<ActionChip[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [errorState, setErrorState] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [chatMessages, chatStatus, isStreaming])

  const normalizedSearch = normalize(searchQuery)
  const filteredTopics = useMemo(
    () => data.topics.filter((topic) => matchesQuery(topic, normalizedSearch)),
    [data.topics, normalizedSearch]
  )
  const filteredWriting = useMemo(
    () => data.allPosts.filter((item) => matchesQuery(item, normalizedSearch)),
    [data.allPosts, normalizedSearch]
  )
  const githubProjects = useMemo(
    () => data.allProjects.filter((project) => project.githubUrl),
    [data.allProjects]
  )
  const recentWriting = filteredWriting.slice(0, 6)
  const recentNotes = filteredTopics.slice(0, 5)
  const markdownSources = data.allPosts.slice(0, 5)

  function appendAssistantContent(assistantId: string, content: string) {
    setChatMessages((current) =>
      current.map((message) =>
        message.id === assistantId
          ? { ...message, content: `${message.content}${content}` }
          : message
      )
    )
  }

  function handleStreamEvent(event: ParsedStreamEvent, assistantId: string) {
    if (event.type === 'status' && typeof event.payload.message === 'string') {
      setChatStatus(event.payload.message)
      return
    }

    if (event.type === 'delta' && typeof event.payload.content === 'string') {
      appendAssistantContent(assistantId, event.payload.content)
      return
    }

    if (event.type === 'citation') {
      const citation = citationFromPayload(event.payload)
      if (citation) {
        setCitations((current) =>
          current.some((item) => item.url === citation.url)
            ? current
            : [...current, citation]
        )
      }
      return
    }

    if (event.type === 'action') {
      const action = actionFromPayload(event.payload)
      if (action) {
        setSuggestedActions((current) =>
          current.some((item) => item.url === action.url)
            ? current
            : [...current, action]
        )
      }
      return
    }

    if (event.type === 'error' && typeof event.payload.message === 'string') {
      setErrorState(event.payload.message)
      return
    }

    if (event.type === 'done') {
      setChatStatus('')
    }
  }

  async function queryWiki(queryOverride?: string) {
    const prompt = (queryOverride ?? inputPrompt).trim()
    if (!prompt || isLoading) {
      return
    }

    const timestamp = Date.now()
    const userMessage: ChatMessage = {
      id: `user-${timestamp}`,
      role: 'user',
      content: prompt,
    }
    const assistantId = `assistant-${timestamp}`
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    }
    const requestMessages = [...chatMessages, userMessage].map(
      ({ role, content }) => ({ role, content })
    )

    setChatMessages((current) => [...current, userMessage, assistantMessage])
    setInputPrompt('')
    setIsLoading(true)
    setIsStreaming(true)
    setErrorState(null)
    setCitations([])
    setSuggestedActions([])
    setChatStatus(text.statusConnecting)

    try {
      const response = await fetch('/api/knowledge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: requestMessages,
          currentContext: {
            path: '/knowledge',
            title: "Evan's Public Wiki",
          },
          language: lang,
        }),
      })

      if (!response.ok) {
        const json = (await response.json().catch(() => null)) as unknown
        const message =
          isRecord(json) && typeof json.error === 'string'
            ? json.error
            : 'Public wiki query failed'
        if (response.status === 429) {
          throw new Error(text.rateLimited)
        }
        if (response.status === 503) {
          throw new Error(text.unavailable)
        }
        throw new Error(message)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('Streaming response could not be opened')
      }

      const decoder = new TextDecoder()
      let buffer = ''
      let done = false

      while (!done) {
        const result = await reader.read()
        done = result.done
        buffer += decoder.decode(result.value, { stream: !done })
        const blocks = buffer.split('\n\n')
        buffer = blocks.pop() ?? ''

        for (const block of blocks) {
          const event = parseStreamEvent(block)
          if (event) {
            handleStreamEvent(event, assistantId)
          }
        }
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Public wiki query is temporarily unavailable.'
      setErrorState(message)
      setChatMessages((current) =>
        current.map((chatMessage) =>
          chatMessage.id === assistantId && !chatMessage.content
            ? { ...chatMessage, content: message }
            : chatMessage
        )
      )
    } finally {
      setIsLoading(false)
      setIsStreaming(false)
      setChatStatus('')
    }
  }

  function submitQueryForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void queryWiki()
  }

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section
        aria-labelledby="knowledge-hero-title"
        className="border-b border-gray-200 pb-10 dark:border-gray-800"
      >
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
          {text.eyebrow}
        </p>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,720px)_minmax(280px,320px)]">
          <div className="min-w-0">
            <h1
              id="knowledge-hero-title"
              className="text-4xl font-semibold tracking-tight text-gray-950 dark:text-white sm:text-5xl"
            >
              {text.title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-gray-700 dark:text-gray-300 sm:text-lg">
              {text.subtitle}
            </p>
          </div>

          <div className="min-w-0 border-t border-gray-200 pt-5 dark:border-gray-800 lg:border-t-0 lg:pt-0">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
              {text.publicOnly}
            </p>
            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
              <code className="font-mono text-gray-950 dark:text-white">
                raw sources
              </code>{' '}
              →{' '}
              <code className="font-mono text-gray-950 dark:text-white">
                compiled wiki
              </code>{' '}
              →{' '}
              <code className="font-mono text-gray-950 dark:text-white">
                schema/log
              </code>
            </p>
          </div>
        </div>

        <div className="mt-9 max-w-3xl">
          <form
            onSubmit={submitQueryForm}
            className="border-y border-gray-200 py-4 dark:border-gray-800"
          >
            <label
              htmlFor="knowledge-wiki-query"
              className="block text-sm font-semibold text-gray-950 dark:text-white"
            >
              {text.queryTitle}
            </label>
            <p
              id="knowledge-wiki-query-help"
              className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300"
            >
              {text.queryHelp}
            </p>
            <div className="mt-4 flex min-w-0 items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-3 border border-gray-300 bg-white px-3 py-2.5 transition focus-within:border-accent-500 focus-within:ring-2 focus-within:ring-accent-500/20 dark:border-gray-700 dark:bg-gray-950">
                <Search
                  size={17}
                  className="shrink-0 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="knowledge-wiki-query"
                  value={inputPrompt}
                  onChange={(event) => setInputPrompt(event.target.value)}
                  placeholder={text.queryPlaceholder}
                  aria-describedby="knowledge-wiki-query-help"
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-950 outline-none placeholder:text-gray-400 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !inputPrompt.trim()}
                className="inline-flex h-[43px] shrink-0 items-center gap-2 bg-accent-600 px-4 text-sm font-semibold text-white transition hover:bg-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 dark:focus-visible:ring-offset-gray-950"
              >
                {isLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                <span className="hidden sm:inline">{text.queryButton}</span>
              </button>
            </div>
          </form>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
              {text.examplesLabel}
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {text.examplePrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setInputPrompt(prompt)
                    void queryWiki(prompt)
                  }}
                  className="text-left text-sm text-gray-700 underline decoration-gray-300 underline-offset-4 transition hover:text-accent-600 hover:decoration-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:text-gray-300 dark:decoration-gray-700 dark:hover:text-accent-300 dark:focus-visible:ring-offset-gray-950"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {(chatMessages.length > 0 || chatStatus || errorState) && (
            <div className="mt-7 border-t border-gray-200 pt-5 dark:border-gray-800">
              <div className="space-y-4" aria-live="polite">
                <AnimatePresence initial={false}>
                  {chatMessages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="grid gap-2 sm:grid-cols-[92px_minmax(0,1fr)]"
                    >
                      <p className="font-mono text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                        {message.role === 'user' ? 'query' : 'wiki'}
                      </p>
                      <div className="min-w-0 whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-200">
                        {message.content || text.loadingAnswer}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {chatStatus && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Loader2 size={14} className="animate-spin" />
                    {chatStatus}
                  </div>
                )}

                {errorState && (
                  <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
                    <div className="mb-1 flex items-center gap-2 font-semibold">
                      <AlertTriangle size={16} />
                      {text.errorHeading}
                    </div>
                    {errorState}
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {(citations.length > 0 || suggestedActions.length > 0) && (
                <div className="mt-5 grid gap-5 border-t border-gray-200 pt-4 dark:border-gray-800 sm:grid-cols-2">
                  {citations.length > 0 && (
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                        {text.citationsTitle}
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {citations.map((citation) => (
                          <li key={citation.url} className="text-sm">
                            <InlineLink href={citation.url}>
                              {citation.title}
                            </InlineLink>
                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                              {citation.snippet}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {suggestedActions.length > 0 && (
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                        {text.actionsTitle}
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {suggestedActions.map((action) => (
                          <li key={action.url} className="text-sm">
                            <InlineLink href={action.url}>
                              {action.label}
                            </InlineLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-12 py-10 lg:grid-cols-[minmax(0,720px)_minmax(280px,320px)] lg:items-start">
        <main className="min-w-0 space-y-12">
          <section aria-labelledby="knowledge-how-it-works">
            <SectionHeading id="knowledge-how-it-works" title={text.worksTitle}>
              <span className="font-mono">{text.operations.join(' / ')}</span>{' '}
              is the operating model: source material is ingested, compiled into
              wiki nodes, then linted for links, drift, and missing context.
            </SectionHeading>

            <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {[
                {
                  title: 'Raw Sources',
                  status: text.live,
                  body:
                    lang === 'zh'
                      ? '公开文章、项目页、README、研究笔记和明确链接的引用资料保持为 source of truth。'
                      : 'Original essays, project pages, READMEs, notes, and linked references remain the source of truth.',
                },
                {
                  title: 'Compiled Wiki',
                  status: text.partial,
                  body:
                    lang === 'zh'
                      ? '主题页、项目页、概念笔记、阅读路径和摘要正在由公开来源编译成可维护的 wiki 索引。'
                      : 'Topic pages, project pages, concept notes, reading paths, and summaries are compiled from public sources into a maintainable wiki index.',
                },
                {
                  title: 'Schema & Log',
                  status: text.planned,
                  body:
                    lang === 'zh'
                      ? '轻量 schema 与 log 仍在规划中；当前页面会清楚标注它们是 planned/in progress，而不是伪装成已完成。'
                      : 'A lightweight schema and log are still planned; this page marks them as planned/in progress instead of pretending they are complete.',
                },
              ].map((item) => (
                <article
                  key={item.title}
                  className="grid gap-3 py-4 sm:grid-cols-[160px_minmax(0,1fr)]"
                >
                  <div>
                    <h3 className="font-mono text-sm font-semibold text-gray-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                      {item.status}
                    </p>
                  </div>
                  <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="knowledge-start-here">
            <SectionHeading id="knowledge-start-here" title={text.startTitle} />
            <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {startEntries.map((entry) => {
                const topic = data.topics.find((item) => item.slug === entry.slug)
                const sourceSlug = topic?.connectedPostSlugs[0]
                const source = sourceSlug
                  ? data.allPosts.find((post) => post.slug === sourceSlug)
                  : null

                return (
                  <article
                    key={entry.slug}
                    className="grid gap-3 py-4 sm:grid-cols-[180px_minmax(0,1fr)]"
                  >
                    <h3 className="text-base font-semibold text-gray-950 dark:text-white">
                      <InlineLink href={`/topics/${entry.slug}`}>
                        {lang === 'zh' ? entry.titleZh : entry.title}
                      </InlineLink>
                    </h3>
                    <div className="min-w-0">
                      <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                        {lang === 'zh'
                          ? entry.descriptionZh
                          : entry.description}
                      </p>
                      {source && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          {text.read}:{' '}
                          <InlineLink href={getItemUrl(source)}>
                            {getItemTitle(source, lang)}
                          </InlineLink>
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section aria-labelledby="knowledge-recent-writing">
            <SectionHeading
              id="knowledge-recent-writing"
              title={text.writingTitle}
            />

            {recentWriting.length > 0 ? (
              <ol className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                {recentWriting.map((item) => (
                  <li key={item.slug} className="py-4">
                    <article>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                        <time dateTime={item.date}>
                          {formatDate(item.date, lang)}
                        </time>
                        <span>{item.category}</span>
                        {item.readingTimeMinutes && (
                          <span>{item.readingTimeMinutes} min</span>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-gray-950 dark:text-white">
                        <InlineLink href={getItemUrl(item)}>
                          {getItemTitle(item, lang)}
                        </InlineLink>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {getItemDescription(item, lang)}
                      </p>
                    </article>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="border-y border-gray-200 py-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                {text.noResults}
              </p>
            )}
          </section>

          <section aria-labelledby="knowledge-recent-notes">
            <SectionHeading id="knowledge-recent-notes" title={text.notesTitle}>
              {lang === 'zh'
                ? '当前还没有独立 notes 数据模型，因此这里把现有 topic pages 映射为 compiled topic notes。'
                : 'There is not a standalone notes model yet, so existing topic pages are mapped here as compiled topic notes.'}
            </SectionHeading>

            {recentNotes.length > 0 ? (
              <ul className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                {recentNotes.map((topic) => (
                  <li key={topic.slug} className="py-4">
                    <article>
                      <div className="font-mono text-xs uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                        {text.noteMeta} · {text.inProgress}
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-gray-950 dark:text-white">
                        <InlineLink href={`/topics/${topic.slug}`}>
                          {getThemeTitle(topic, lang)}
                        </InlineLink>
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
                        {getThemeDescription(topic, lang)}
                      </p>
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-y border-gray-200 py-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                {text.noResults}
              </p>
            )}
          </section>

          <section aria-labelledby="knowledge-topic-index">
            <SectionHeading id="knowledge-topic-index" title={text.topicTitle}>
              {lang === 'zh'
                ? '这不是标签墙，而是用于进入观点、问题域和关联项目的 compact index。'
                : 'A compact index into viewpoints, problem spaces, and their connected projects.'}
            </SectionHeading>

            <label className="mb-5 block">
              <span className="sr-only">{text.searchLabel}</span>
              <span className="flex items-center gap-3 border border-gray-300 bg-white px-3 py-2.5 transition focus-within:border-accent-500 focus-within:ring-2 focus-within:ring-accent-500/20 dark:border-gray-700 dark:bg-gray-950">
                <Search
                  size={16}
                  className="shrink-0 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={text.searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-950 outline-none placeholder:text-gray-400 dark:text-white"
                />
              </span>
            </label>

            {filteredTopics.length > 0 ? (
              <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                {filteredTopics.map((topic) => {
                  const projects = data.allProjects.filter((project) =>
                    topic.connectedProjectSlugs.includes(project.slug)
                  )

                  return (
                    <article
                      key={topic.slug}
                      className="grid gap-3 py-4 sm:grid-cols-[180px_minmax(0,1fr)]"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-950 dark:text-white">
                          <InlineLink href={`/topics/${topic.slug}`}>
                            {getThemeTitle(topic, lang)}
                          </InlineLink>
                        </h3>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {topic.postCount} {text.writingMeta} ·{' '}
                          {topic.projectCount} {text.projectMeta}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                          {getThemeDescription(topic, lang)}
                        </p>
                        {projects.length > 0 && (
                          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            {text.projectsTitle}:{' '}
                            {projects.slice(0, 2).map((project, index) => (
                              <span key={project.slug}>
                                {index > 0 && ', '}
                                <InlineLink href={getItemUrl(project)}>
                                  {getItemTitle(project, lang)}
                                </InlineLink>
                              </span>
                            ))}
                          </p>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="border-y border-gray-200 py-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                {text.noResults}
              </p>
            )}
          </section>

          <section aria-labelledby="knowledge-connected-projects">
            <SectionHeading
              id="knowledge-connected-projects"
              title={text.projectsTitle}
            >
              {lang === 'zh'
                ? '真实项目如何落在主题、文章和源链接上。'
                : 'How real projects attach to topics, writing, and source links.'}
            </SectionHeading>

            <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {data.allProjects.map((project) => {
                const relatedTopics = getRelatedTopics(project, data.topics)
                const relatedWriting = getRelatedWriting(
                  project,
                  data.topics,
                  data.allPosts
                )

                return (
                  <article
                    key={project.slug}
                    className="grid gap-3 py-5 sm:grid-cols-[180px_minmax(0,1fr)]"
                  >
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {project.category}
                      </p>
                      <h3 className="mt-1 font-semibold text-gray-950 dark:text-white">
                        <InlineLink href={getItemUrl(project)}>
                          {getItemTitle(project, lang)}
                        </InlineLink>
                      </h3>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                        {getItemDescription(project, lang)}
                      </p>

                      {relatedTopics.length > 0 && (
                        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                          Topics:{' '}
                          {relatedTopics.slice(0, 3).map((topic, index) => (
                            <span key={topic.slug}>
                              {index > 0 && ', '}
                              <InlineLink href={`/topics/${topic.slug}`}>
                                {getThemeTitle(topic, lang)}
                              </InlineLink>
                            </span>
                          ))}
                        </p>
                      )}

                      {relatedWriting.length > 0 && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          Writing:{' '}
                          {relatedWriting.map((post, index) => (
                            <span key={post.slug}>
                              {index > 0 && ', '}
                              <InlineLink href={getItemUrl(post)}>
                                {getItemTitle(post, lang)}
                              </InlineLink>
                            </span>
                          ))}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                        <ExternalOrInternalLink href={getItemUrl(project)}>
                          {text.open}
                        </ExternalOrInternalLink>
                        {project.demoUrl && (
                          <ExternalOrInternalLink href={project.demoUrl}>
                            {text.demo}
                          </ExternalOrInternalLink>
                        )}
                        {project.githubUrl && (
                          <ExternalOrInternalLink href={project.githubUrl}>
                            {text.github}
                          </ExternalOrInternalLink>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section aria-labelledby="knowledge-source-index">
            <SectionHeading id="knowledge-source-index" title={text.sourceTitle}>
              {text.sourceBoundary}
            </SectionHeading>

            <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {[
                {
                  label: text.sourceRows.essays,
                  href: '/blog',
                  detail: `${data.allPosts.length} public writing entries`,
                },
                {
                  label: text.sourceRows.projects,
                  href: '/projects',
                  detail: `${data.allProjects.length} public project pages`,
                },
                {
                  label: text.sourceRows.notes,
                  href: '/topics',
                  detail: `${data.topics.length} compiled topic notes`,
                },
                {
                  label: text.sourceRows.rss,
                  href: '/rss.xml',
                  detail: 'Public feed',
                },
                {
                  label: text.sourceRows.llms,
                  href: '/llms.txt',
                  detail: 'Machine-readable site context',
                },
                {
                  label: text.sourceRows.github,
                  href: githubProjects[0]?.githubUrl,
                  detail:
                    githubProjects.length > 0
                      ? `${githubProjects.length} project-level source links`
                      : 'No public repository link indexed yet',
                },
                {
                  label: text.sourceRows.log,
                  detail: 'planned; no public log page yet',
                },
                {
                  label: text.sourceRows.schema,
                  detail: 'planned; schema rules not yet public',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid gap-2 py-3 sm:grid-cols-[160px_minmax(0,1fr)]"
                >
                  <p className="font-mono text-sm text-gray-950 dark:text-white">
                    {row.href ? (
                      <ExternalOrInternalLink href={row.href}>
                        {row.label}
                      </ExternalOrInternalLink>
                    ) : (
                      row.label
                    )}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>

            {markdownSources.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                  {text.sourceRows.sourceFiles}
                </h3>
                <ul className="mt-3 space-y-2">
                  {markdownSources.map((item) => (
                    <li key={item.slug} className="text-sm">
                      <ExternalOrInternalLink href={`/blog/${item.slug}/markdown`}>
                        {getItemTitle(item, lang)} / Markdown
                      </ExternalOrInternalLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </main>

        <aside className="order-last min-w-0 space-y-8 lg:sticky lg:top-24">
          <section aria-labelledby="wiki-status">
            <h2
              id="wiki-status"
              className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-950 dark:border-gray-800 dark:text-white"
            >
              {text.statusTitle}
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  raw sources
                </dt>
                <dd className="mt-1 text-gray-700 dark:text-gray-300">
                  {data.allPosts.length} essays · {data.allProjects.length}{' '}
                  projects · {text.live}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  compiled wiki
                </dt>
                <dd className="mt-1 text-gray-700 dark:text-gray-300">
                  {data.topics.length} topic nodes · {text.partial}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  schema / log
                </dt>
                <dd className="mt-1 text-gray-700 dark:text-gray-300">
                  {text.planned}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="wiki-boundary">
            <h2
              id="wiki-boundary"
              className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-950 dark:border-gray-800 dark:text-white"
            >
              {text.boundaryTitle}
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-700 dark:text-gray-300">
              {text.sourceBoundary}
            </p>
            <p className="mt-3 text-sm leading-6 text-gray-700 dark:text-gray-300">
              {text.noWrite}
            </p>
          </section>

          <section aria-labelledby="wiki-log">
            <h2
              id="wiki-log"
              className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-950 dark:border-gray-800 dark:text-white"
            >
              {text.logTitle}
            </h2>
            <ol className="mt-3 space-y-3">
              {data.recentUpdates.slice(0, 4).map((item) => (
                <li key={`${item.type}-${item.slug}`} className="text-sm">
                  <time
                    dateTime={item.date}
                    className="font-mono text-xs text-gray-500 dark:text-gray-400"
                  >
                    {formatDate(item.date, lang)}
                  </time>
                  <p className="mt-1 leading-6">
                    <InlineLink href={getItemUrl(item)}>
                      {getItemTitle(item, lang)}
                    </InlineLink>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="wiki-graph">
            <h2
              id="wiki-graph"
              className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-950 dark:border-gray-800 dark:text-white"
            >
              {text.graphTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {data.topics.map((topic) => (
                <li key={topic.slug} className="flex items-center gap-2">
                  <ArrowRight
                    size={13}
                    className="shrink-0 text-gray-400"
                    aria-hidden="true"
                  />
                  <InlineLink href={`/topics/${topic.slug}`}>
                    {getThemeTitle(topic, lang)}
                  </InlineLink>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="wiki-links">
            <h2
              id="wiki-links"
              className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-950 dark:border-gray-800 dark:text-white"
            >
              {text.linksTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <ExternalOrInternalLink href="/rss.xml">
                  RSS
                </ExternalOrInternalLink>
              </li>
              <li>
                <ExternalOrInternalLink href="/llms.txt">
                  llms.txt
                </ExternalOrInternalLink>
              </li>
              <li>
                <ExternalOrInternalLink href="/api/knowledge/index">
                  GET /api/knowledge/index
                </ExternalOrInternalLink>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

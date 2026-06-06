import { NextRequest, NextResponse } from 'next/server'

import { CURATED_READING_PATHS, getKnowledgeConsoleData } from '@/lib/knowledge'

type Language = 'en' | 'zh'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface Citation {
  title: string
  url: string
  type: 'blog' | 'project' | 'topic'
  snippet: string
}

interface ActionChip {
  label: string
  url: string
}

interface CurrentContext {
  activeTopic?: string | null
  path?: string
  title?: string
}

type StreamPayload =
  | { message: string }
  | { content: string }
  | Citation
  | ActionChip
  | { success: true }

const ipHits = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60_000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseLanguage(value: unknown): Language {
  return value === 'zh' ? 'zh' : 'en'
}

function parseMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value)) {
    return null
  }

  const messages: ChatMessage[] = []
  for (const item of value) {
    if (!isRecord(item)) {
      return null
    }

    const role = item.role
    const content = item.content
    if (
      (role !== 'user' && role !== 'assistant') ||
      typeof content !== 'string'
    ) {
      return null
    }

    messages.push({ role, content })
  }

  return messages
}

function parseCurrentContext(value: unknown): CurrentContext {
  if (!isRecord(value)) {
    return {}
  }

  return {
    activeTopic:
      typeof value.activeTopic === 'string' || value.activeTopic === null
        ? value.activeTopic
        : undefined,
    path: typeof value.path === 'string' ? value.path : undefined,
    title: typeof value.title === 'string' ? value.title : undefined,
  }
}

function checkRateLimit(ip: string) {
  const now = Date.now()
  const current = ipHits.get(ip)

  if (!current || current.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }

  if (current.count >= RATE_LIMIT_MAX) {
    return false
  }

  current.count += 1
  return true
}

function getClientIp(req: NextRequest) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1'
  )
}

function makeUrl(type: Citation['type'], slug: string) {
  if (type === 'topic') {
    return `/topics/${slug}`
  }

  return `/${type === 'blog' ? 'blog' : 'projects'}/${slug}`
}

function chooseText(language: Language, english: string, chinese: string) {
  return language === 'zh' ? chinese : english
}

function buildKnowledgeAnswer(
  query: string,
  language: Language,
  context: CurrentContext
) {
  const data = getKnowledgeConsoleData()
  const normalizedQuery = query.toLowerCase()
  const activeTopic = data.topics.find(
    (topic) => topic.slug === context.activeTopic
  )
  const topic =
    activeTopic ??
    data.topics.find((candidate) => {
      const haystack = [
        candidate.slug,
        candidate.title,
        candidate.titleZh,
        candidate.description,
        candidate.descriptionZh,
        ...candidate.keywords,
      ]
        .join(' ')
        .toLowerCase()
      return normalizedQuery
        .split(/\s+/)
        .filter(Boolean)
        .some((token) => haystack.includes(token))
    })

  const path =
    CURATED_READING_PATHS.find((candidate) =>
      candidate.steps.some((step) => normalizedQuery.includes(step.slug))
    ) ??
    CURATED_READING_PATHS.find((candidate) => {
      return normalizedQuery.includes(candidate.slug.replace(/-/g, ' '))
    }) ??
    CURATED_READING_PATHS[0]

  const pathCitations: Citation[] = path.steps.slice(0, 3).map((step) => ({
    title: chooseText(language, step.title, step.titleZh),
    url: makeUrl(step.type, step.slug),
    type: step.type,
    snippet: chooseText(
      language,
      step.description ?? path.description,
      step.descriptionZh ?? path.descriptionZh
    ),
  }))

  const topicCitation: Citation | null = topic
    ? {
        title: chooseText(language, topic.title, topic.titleZh),
        url: makeUrl('topic', topic.slug),
        type: 'topic',
        snippet: chooseText(language, topic.description, topic.descriptionZh),
      }
    : null

  const citations = topicCitation
    ? [topicCitation, ...pathCitations].slice(0, 4)
    : pathCitations

  const actions: ActionChip[] = [
    {
      label: chooseText(language, 'Open wiki path', '打开 Wiki 路径'),
      url: `/knowledge?path=${path.slug}`,
    },
    {
      label: chooseText(language, 'Browse public sources', '浏览公开来源'),
      url: citations[0]?.url ?? '/blog',
    },
  ]

  const answer = chooseText(
    language,
    [
      `I would start from ${path.title}.`,
      topic
        ? `The closest topic cluster is ${topic.title}, which connects ${topic.postCount} posts and ${topic.projectCount} projects.`
        : 'The strongest route is to move through the curated public index before jumping into individual posts.',
      'For this public wiki beta, I can read and synthesize the compiled public index, recommend next reading, and point you to source pages. I do not perform write, admin, GitHub, or publishing actions.',
      `A useful next step is: ${path.steps[0]?.title ?? "open Evan's Public Wiki"}.`,
    ].join('\n\n'),
    [
      `我会先从「${path.titleZh}」这条路径进入。`,
      topic
        ? `最接近的主题簇是「${topic.titleZh}」，它目前连接了 ${topic.postCount} 篇文章和 ${topic.projectCount} 个项目。`
        : '最稳妥的方式是先沿着公开知识索引推进，再进入具体文章或项目。',
      '在这个 Beta 版本里，我可以读取和综合公开知识图谱、推荐下一步阅读，并带你跳转到来源页面。我不会执行写入、后台管理、GitHub 或发布类操作。',
      `建议下一步阅读：${path.steps[0]?.titleZh ?? '打开公开知识地图'}。`,
    ].join('\n\n')
  )

  return { answer, citations, actions }
}

function sendEvent(
  controller: ReadableStreamDefaultController<Uint8Array>,
  encoder: TextEncoder,
  type: string,
  data: StreamPayload
) {
  controller.enqueue(
    encoder.encode(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`)
  )
}

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown

    if (!isRecord(body)) {
      return NextResponse.json(
        { success: false, error: 'Request body must be an object' },
        { status: 400 }
      )
    }

    const messages = parseMessages(body.messages)
    const language = parseLanguage(body.language)
    const currentContext = parseCurrentContext(body.currentContext)

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Messages array is required' },
        { status: 400 }
      )
    }

    const lastMessage = messages[messages.length - 1]
    const query = lastMessage.content.trim()

    if (!query) {
      return NextResponse.json(
        { success: false, error: 'Prompt cannot be empty' },
        { status: 400 }
      )
    }

    if (query.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Prompt exceeds the 2,000 character limit' },
        { status: 400 }
      )
    }

    if (!checkRateLimit(getClientIp(req))) {
      return NextResponse.json(
        {
          success: false,
          error: `Rate limit exceeded: ${RATE_LIMIT_MAX} requests per minute.`,
        },
        { status: 429 }
      )
    }

    const encoder = new TextEncoder()
    const { answer, citations, actions } = buildKnowledgeAnswer(
      query,
      language,
      currentContext
    )

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          sendEvent(controller, encoder, 'status', {
            message: chooseText(
              language,
              'Querying the public wiki index...',
              '正在检索公开知识索引...'
            ),
          })
          await wait(250)

          sendEvent(controller, encoder, 'status', {
            message: chooseText(
              language,
              `Found ${citations.length} relevant public wiki nodes. Synthesizing answer...`,
              `找到 ${citations.length} 个相关来源节点，正在综合回答...`
            ),
          })
          await wait(200)

          for (const citation of citations) {
            sendEvent(controller, encoder, 'citation', citation)
          }

          const chunks =
            language === 'zh'
              ? answer.match(/.{1,8}/gu) ?? [answer]
              : answer.match(/\S+\s*/g) ?? [answer]

          for (const chunk of chunks) {
            sendEvent(controller, encoder, 'delta', { content: chunk })
            await wait(language === 'zh' ? 28 : 24)
          }

          for (const action of actions) {
            sendEvent(controller, encoder, 'action', action)
          }

          sendEvent(controller, encoder, 'done', { success: true })
          controller.close()
        } catch {
          sendEvent(controller, encoder, 'status', {
            message: chooseText(
              language,
              'The local beta index could not complete this response.',
              '本地 Beta 索引暂时无法完成这次回答。'
            ),
          })
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Error in knowledge chat API:', error)
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}

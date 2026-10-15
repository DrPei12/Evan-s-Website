import { getLanguageAlternates } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import KnowledgeSpacePage from '@/components/knowledge-space/KnowledgeSpacePage'
import { parseLaunchIntent } from '@/lib/knowledge-space/launchIntent'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()

  return {
    title:
      language === 'zh'
        ? '星球抵达 | 知识星图'
        : 'Planet Arrivals | Knowledge Atlas',
    description:
      language === 'zh'
        ? '浏览裴云丞知识星图中保留的电影级星球抵达构图。'
        : 'Explore the retained cinematic arrival compositions for the Atlas planets.',
    alternates: getLanguageAlternates('/knowledge/space', language),
  }
}

export default async function SpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const raw = await searchParams
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value
    if (first !== undefined) params.set(key, first)
  }
  const result = parseLaunchIntent(params)

  return (
    <KnowledgeSpacePage
      initialIntent={result.intent}
      initialWarning={result.invalidReason}
    />
  )
}

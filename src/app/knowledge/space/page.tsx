import type { Metadata } from 'next'

import KnowledgeSpacePage from '@/components/knowledge-space/KnowledgeSpacePage'
import { parseLaunchIntent } from '@/lib/knowledge-space/launchIntent'

export const metadata: Metadata = {
  title: 'Planet Arrivals | Knowledge Atlas',
  description: 'Explore the retained cinematic arrival compositions for the Atlas planets.',
  alternates: { canonical: '/knowledge/space' },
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

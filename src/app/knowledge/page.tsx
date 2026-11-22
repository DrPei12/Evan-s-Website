import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'

import UniverseFrame from '@/components/universe/UniverseFrame'
import { resolveLegacyKnowledgeRequest } from '@/lib/legacyKnowledgeRedirects'
import { isSupportedLanguage } from '@/lib/languagePreference'
import { getLanguageAlternates, getLanguagePath } from '@/lib/localizedUrls'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()

  return {
    title: 'Universe',
    description:
      language === 'zh'
        ? '在交互式三维宇宙中探索恒星系统、行星、卫星和彗星。'
        : 'Explore star systems, planets, moons, and comets in an interactive three-dimensional universe.',
    alternates: getLanguageAlternates('/knowledge', language),
  }
}

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const resolution = resolveLegacyKnowledgeRequest(params)
  const language = Array.isArray(params.lang) ? params.lang[0] : params.lang
  if (resolution.kind === 'redirect') {
    permanentRedirect(
      isSupportedLanguage(language)
        ? getLanguagePath(resolution.href, language)
        : resolution.href
    )
  }

  return <UniverseFrame />
}

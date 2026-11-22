import { permanentRedirect } from 'next/navigation'

import { resolveLegacyKnowledgeRequest } from '@/lib/legacyKnowledgeRedirects'
import { isSupportedLanguage } from '@/lib/languagePreference'
import { getLanguagePath } from '@/lib/localizedUrls'
import { getUniverseRedirectPath } from '@/lib/universeRoute'

export default async function RetiredKnowledgePage({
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

  permanentRedirect(getUniverseRedirectPath(params))
}

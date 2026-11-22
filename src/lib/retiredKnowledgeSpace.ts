import { parseLaunchIntent } from './knowledge-space/launchIntent.ts'
import type { SpacePlanetId } from './knowledge-space/entityDefinitions.ts'
import { isSupportedLanguage } from './languagePreference.ts'
import { getLanguagePath } from './localizedUrls.ts'

const topicByPlanet = {
  'ai-research': 'ai-research-notes',
  'ai-agents': 'ai-agents',
  rag: 'rag-knowledge-systems',
  'developer-tools': 'developer-tools',
  'product-judgment': 'product-thinking',
  'personal-systems': 'personal-systems',
} satisfies Record<SpacePlanetId, string>

export function getRetiredKnowledgeSpaceDestination(
  raw: Record<string, string | string[] | undefined>
) {
  const params = new URLSearchParams()
  for (const key of ['v', 'mode', 'target', 'lang']) {
    const value = raw[key]
    const first = Array.isArray(value) ? value[0] : value
    if (first !== undefined) params.set(key, first)
  }

  const { intent, invalidReason } = parseLaunchIntent(params)
  const destination =
    !invalidReason && intent.mode === 'targeted'
      ? '/topics/' + topicByPlanet[intent.targetId]
      : '/knowledge'
  const language = params.get('lang')
  return isSupportedLanguage(language)
    ? getLanguagePath(destination, language)
    : destination
}

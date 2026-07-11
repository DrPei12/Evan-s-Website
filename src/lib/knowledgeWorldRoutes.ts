import type { AtlasPlanetSlug } from './knowledgeAtlasTypes.ts'

export const KNOWLEDGE_WORLD_PATHS: Record<AtlasPlanetSlug, string> = {
  'ai-research': '/knowledge/ai-research',
  'ai-agents': '/knowledge/ai-agents',
  rag: '/knowledge/rag',
  'developer-tools': '/knowledge/developer-tools',
  'product-judgment': '/knowledge/product-judgment',
  'personal-systems': '/knowledge/personal-systems',
}

export function getKnowledgeWorldPath(planetSlug: AtlasPlanetSlug): string {
  return KNOWLEDGE_WORLD_PATHS[planetSlug]
}

export function buildJudgmentHref({
  planetSlug,
  claimSlug,
}: {
  planetSlug: AtlasPlanetSlug
  claimSlug?: string
}): string {
  const params = new URLSearchParams({ planet: planetSlug })

  if (claimSlug) {
    params.set('claim', claimSlug)
  }

  return `/knowledge/judgments?${params.toString()}`
}

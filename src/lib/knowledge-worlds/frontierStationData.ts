import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type FrontierDeckSlug =
  | 'docking-ring'
  | 'signal-observatory'
  | 'model-telescope'
  | 'compute-deck'
  | 'embodied-lab'
  | 'translation-airlock'

export type FrontierDeck = {
  slug: FrontierDeckSlug
  title: LocaleText
  legacyContinentSlugs: string[]
  orbitAngle: number
}

export type FrontierSignalNode = {
  id: string
  deckSlug: FrontierDeckSlug
  entrySlug: string
  bearing: number
  elevation: number
}

export const FRONTIER_DECKS: FrontierDeck[] = [
  {
    slug: 'docking-ring',
    title: { en: 'Docking Ring', zh: '对接环' },
    legacyContinentSlugs: ['frontier-signal-log'],
    orbitAngle: 0,
  },
  {
    slug: 'signal-observatory',
    title: { en: 'Signal Observatory', zh: '信号观测台' },
    legacyContinentSlugs: ['frontier-signal-log'],
    orbitAngle: 60,
  },
  {
    slug: 'model-telescope',
    title: { en: 'Model Telescope', zh: '模型望远镜' },
    legacyContinentSlugs: ['frontier-models'],
    orbitAngle: 120,
  },
  {
    slug: 'compute-deck',
    title: { en: 'Compute Deck', zh: '算力甲板' },
    legacyContinentSlugs: ['ai-infrastructure'],
    orbitAngle: 180,
  },
  {
    slug: 'embodied-lab',
    title: { en: 'Embodied Lab', zh: '具身实验舱' },
    legacyContinentSlugs: ['embodied-intelligence', 'ai-governance'],
    orbitAngle: 240,
  },
  {
    slug: 'translation-airlock',
    title: { en: 'Translation Airlock', zh: '转化气闸' },
    legacyContinentSlugs: [
      'research-to-product',
      'business-career-signals',
    ],
    orbitAngle: 300,
  },
]

export const FRONTIER_SIGNAL_NODES: FrontierSignalNode[] = [
  {
    id: 'signal-personal-agent-hardware',
    deckSlug: 'signal-observatory',
    entrySlug: 'frontier-signal-nvidia-personal-agent-pc',
    bearing: 24,
    elevation: 12,
  },
  {
    id: 'signal-frontier-deployment',
    deckSlug: 'translation-airlock',
    entrySlug: 'frontier-deployment-engineer-signal',
    bearing: 312,
    elevation: -4,
  },
  {
    id: 'signal-workflow-product-shift',
    deckSlug: 'model-telescope',
    entrySlug: 'thin-wrapper-to-workflow-products',
    bearing: 137,
    elevation: 18,
  },
  {
    id: 'signal-consciousness-boundary',
    deckSlug: 'embodied-lab',
    entrySlug: 'open-question-ai-consciousness-product',
    bearing: 232,
    elevation: -10,
  },
]

export type ResolvedFrontierSignalNode = FrontierSignalNode & {
  entry: AtlasEntry
}

import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type GreenhouseZoneSlug =
  | 'seed-bench'
  | 'grafting-lab'
  | 'diagnostic-conservatory'
  | 'automation-irrigation'
  | 'evaluation-plot'
  | 'reliability-canopy'

export type GreenhouseZone = {
  slug: GreenhouseZoneSlug
  title: LocaleText
  legacyContinentSlugs: string[]
  bed: readonly [number, number]
}

export type GreenhousePlant = {
  id: string
  zoneSlug: GreenhouseZoneSlug
  entrySlug: string
  specimen:
    | 'seed'
    | 'graft'
    | 'diagnostic'
    | 'channel'
    | 'evaluation'
    | 'canopy'
  position: readonly [number, number, number]
}

export const GREENHOUSE_ZONES: GreenhouseZone[] = [
  {
    slug: 'seed-bench',
    title: { en: 'Seed Bench', zh: '种子工作台' },
    legacyContinentSlugs: ['ai-native-tool-design'],
    bed: [0, 0],
  },
  {
    slug: 'grafting-lab',
    title: { en: 'Grafting Lab', zh: '嫁接实验室' },
    legacyContinentSlugs: ['prompt-agent-workflow-design'],
    bed: [1, 0],
  },
  {
    slug: 'diagnostic-conservatory',
    title: { en: 'Diagnostic Conservatory', zh: '诊断温室' },
    legacyContinentSlugs: ['debugging-error-repair'],
    bed: [2, 0],
  },
  {
    slug: 'automation-irrigation',
    title: { en: 'Automation Irrigation', zh: '自动化灌溉区' },
    legacyContinentSlugs: ['workflow-automation'],
    bed: [0, 1],
  },
  {
    slug: 'evaluation-plot',
    title: { en: 'Evaluation Plot', zh: '评估试验田' },
    legacyContinentSlugs: ['tool-evaluation'],
    bed: [1, 1],
  },
  {
    slug: 'reliability-canopy',
    title: { en: 'Reliability Canopy', zh: '可靠性冠层' },
    legacyContinentSlugs: ['ai-coding-workflow', 'devex-reliability'],
    bed: [2, 1],
  },
]

export const GREENHOUSE_PLANTS: GreenhousePlant[] = [
  {
    id: 'seed-model-catalog',
    zoneSlug: 'seed-bench',
    entrySlug: 'model-catalog-builder-evidence',
    specimen: 'seed',
    position: [-4, 0, 2],
  },
  {
    id: 'graft-agent-harness',
    zoneSlug: 'grafting-lab',
    entrySlug: 'agent-harness-before-autonomy',
    specimen: 'graft',
    position: [0, 0, 2],
  },
  {
    id: 'diagnostic-errorpare',
    zoneSlug: 'diagnostic-conservatory',
    entrySlug: 'errorpare-debug-loop',
    specimen: 'diagnostic',
    position: [4, 0, 2],
  },
  {
    id: 'channel-multi-agent',
    zoneSlug: 'automation-irrigation',
    entrySlug: 'multi-agent-team-patterns',
    specimen: 'channel',
    position: [-4, 0, -2],
  },
  {
    id: 'evaluation-model-catalog',
    zoneSlug: 'evaluation-plot',
    entrySlug: 'model-catalog-builder-evidence',
    specimen: 'evaluation',
    position: [0, 0, -2],
  },
  {
    id: 'canopy-human-review',
    zoneSlug: 'reliability-canopy',
    entrySlug: 'ai-coding-workflow-human-review',
    specimen: 'canopy',
    position: [4, 0, -2],
  },
]

export type ResolvedGreenhousePlant = GreenhousePlant & { entry: AtlasEntry }

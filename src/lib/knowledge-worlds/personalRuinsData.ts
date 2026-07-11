import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type PersonalDepthSlug =
  | 'surface-gate'
  | 'idea-tidepool'
  | 'concept-ruins'
  | 'learning-current'
  | 'memory-vault'
  | 'review-trench'

export type PersonalDepth = {
  slug: PersonalDepthSlug
  title: LocaleText
  meters: number
  legacyContinentSlugs: string[]
}

export type PersonalMemoryNode = {
  id: string
  depthSlug: PersonalDepthSlug
  entrySlug: string
  form:
    | 'beacon'
    | 'idea-sediment'
    | 'concept-fragment'
    | 'learning-trace'
    | 'memory-monument'
    | 'revised-fragment'
  position: readonly [number, number, number]
}

export const PERSONAL_DEPTHS: PersonalDepth[] = [
  { slug: 'surface-gate', title: { en: 'Surface Gate', zh: '海面入口' }, meters: 0, legacyContinentSlugs: ['personal-vision'] },
  { slug: 'idea-tidepool', title: { en: 'Idea Tidepool', zh: '想法潮池' }, meters: 20, legacyContinentSlugs: ['idea-inbox'] },
  { slug: 'concept-ruins', title: { en: 'Concept Ruins', zh: '概念遗迹' }, meters: 45, legacyContinentSlugs: ['concept-prototypes', 'thinking-models'] },
  { slug: 'learning-current', title: { en: 'Learning Current', zh: '学习洋流' }, meters: 75, legacyContinentSlugs: ['learning-system'] },
  { slug: 'memory-vault', title: { en: 'Memory Vault', zh: '记忆库' }, meters: 110, legacyContinentSlugs: ['creative-output-loop'] },
  { slug: 'review-trench', title: { en: 'Review Trench', zh: '复盘海沟' }, meters: 150, legacyContinentSlugs: ['self-review'] },
]

export const PERSONAL_MEMORY_NODES: PersonalMemoryNode[] = [
  { id: 'beacon-consciousness-question', depthSlug: 'surface-gate', entrySlug: 'open-question-ai-consciousness-product', form: 'beacon', position: [0, 0, 0] },
  { id: 'sediment-consciousness-question', depthSlug: 'idea-tidepool', entrySlug: 'open-question-ai-consciousness-product', form: 'idea-sediment', position: [-2, -20, 0] },
  { id: 'fragment-clothingrecycler', depthSlug: 'concept-ruins', entrySlug: 'clothingrecycler-retrospective', form: 'concept-fragment', position: [2, -45, 0] },
  { id: 'trace-knowledge-compilation', depthSlug: 'learning-current', entrySlug: 'rag-as-knowledge-compilation', form: 'learning-trace', position: [-2, -75, 0] },
  { id: 'monument-creative-output', depthSlug: 'memory-vault', entrySlug: 'creative-output-loop', form: 'memory-monument', position: [2, -110, 0] },
  { id: 'revision-clothingrecycler', depthSlug: 'review-trench', entrySlug: 'clothingrecycler-retrospective', form: 'revised-fragment', position: [0, -150, 0] },
]

export type ResolvedPersonalMemoryNode = PersonalMemoryNode & { entry: AtlasEntry }


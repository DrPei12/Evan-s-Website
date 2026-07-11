import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type AtriumStopSlug =
  | 'entry-hall'
  | 'index-wall'
  | 'source-archive'
  | 'compilation-desk'
  | 'evidence-stacks'
  | 'memory-dome'

export type AtriumStop = {
  slug: AtriumStopSlug
  title: LocaleText
  order: number
  legacyContinentSlugs: string[]
}

export type AtriumNode = {
  id: string
  stopSlug: AtriumStopSlug
  entrySlug: string
  form:
    | 'catalog-card'
    | 'index-card'
    | 'archive-box'
    | 'draft'
    | 'evidence-spine'
    | 'memory-record'
  shelf: readonly [number, number, number]
}

export const ATRIUM_STOPS: AtriumStop[] = [
  {
    slug: 'entry-hall',
    title: { en: 'Entry Hall', zh: '入口大厅' },
    order: 0,
    legacyContinentSlugs: ['rag-basics'],
  },
  {
    slug: 'index-wall',
    title: { en: 'Index Wall', zh: '索引墙' },
    order: 1,
    legacyContinentSlugs: ['retrieval-indexing'],
  },
  {
    slug: 'source-archive',
    title: { en: 'Source Archive', zh: '来源档案馆' },
    order: 2,
    legacyContinentSlugs: ['trust-hallucination-control'],
  },
  {
    slug: 'compilation-desk',
    title: { en: 'Compilation Desk', zh: '知识编译台' },
    order: 3,
    legacyContinentSlugs: ['knowledge-compilation'],
  },
  {
    slug: 'evidence-stacks',
    title: { en: 'Evidence Stacks', zh: '证据书库' },
    order: 4,
    legacyContinentSlugs: ['local-first-wiki-workflow'],
  },
  {
    slug: 'memory-dome',
    title: { en: 'Memory Dome', zh: '记忆穹顶' },
    order: 5,
    legacyContinentSlugs: [
      'long-term-memory-agent-context',
      'personal-practice-projects',
    ],
  },
]

export const ATRIUM_NODES: AtriumNode[] = [
  {
    id: 'catalog-knowledge-compilation',
    stopSlug: 'entry-hall',
    entrySlug: 'rag-as-knowledge-compilation',
    form: 'catalog-card',
    shelf: [-2.4, 1.2, 0],
  },
  {
    id: 'index-knowledge-compilation',
    stopSlug: 'index-wall',
    entrySlug: 'rag-as-knowledge-compilation',
    form: 'index-card',
    shelf: [2.5, 1.7, -6],
  },
  {
    id: 'archive-local-first-wiki',
    stopSlug: 'source-archive',
    entrySlug: 'local-first-wiki-second-brain',
    form: 'archive-box',
    shelf: [-2.2, 1.1, -12],
  },
  {
    id: 'draft-knowledge-compilation',
    stopSlug: 'compilation-desk',
    entrySlug: 'rag-as-knowledge-compilation',
    form: 'draft',
    shelf: [0, 1, -18],
  },
  {
    id: 'evidence-local-first-wiki',
    stopSlug: 'evidence-stacks',
    entrySlug: 'local-first-wiki-second-brain',
    form: 'evidence-spine',
    shelf: [2.3, 1.5, -24],
  },
  {
    id: 'memory-creative-output',
    stopSlug: 'memory-dome',
    entrySlug: 'creative-output-loop',
    form: 'memory-record',
    shelf: [0, 2.4, -30],
  },
]

export type ResolvedAtriumNode = AtriumNode & { entry: AtlasEntry }

export function getLibraryAtriumProjection() {
  const entryBySlug = new Map(
    getEntriesForPlanet('rag').map((entry) => [entry.slug, entry])
  )
  const nodes: ResolvedAtriumNode[] = ATRIUM_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) {
      throw new Error(`Missing RAG entry ${node.entrySlug}`)
    }
    return { ...node, entry }
  })

  return { stops: ATRIUM_STOPS, nodes }
}

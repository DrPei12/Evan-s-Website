import type {
  AtlasEntry,
  AtlasPlanetSlug,
  LocaleText,
} from './knowledgeAtlasTypes.ts'

/**
 * Scroll-driven 3D world data for the redesigned planet pages.
 *
 * This is an additive layer on top of the existing `AtlasEntry` / `AtlasPlanet`
 * data. It does NOT change or replace continent data: each route stop simply
 * references the existing continents it draws its public nodes from, and node
 * detail content still comes from the canonical `AtlasEntry` records.
 *
 * Slice 1 implements only the RAG planet, and within it only the first two
 * stops carry real node anchors (entry-hall is a synthetic intro with no nodes;
 * index-wall surfaces retrieval-indexing + rag-basics). Stops 3-6 are defined
 * with placeholder anchors so the route map is complete, but their full worlds
 * are out of scope for slice 1.
 */

export type Vec3 = { x: number; y: number; z: number }

export type NodeConstruct =
  | 'index-cell'
  | 'drawer'
  | 'bench'
  | 'spine'
  | 'star'
  | 'plinth'

export type AtlasKnowledgeNode = {
  /** Resolves to an `AtlasEntry.slug` — the node detail data source. */
  entrySlug: string
  /** Visual construct type for the node anchor. */
  construct: NodeConstruct
  /** 3D anchor coordinate for projection + camera framing. */
  anchor: Vec3
}

export type AtlasRouteStop = {
  /** URL `stop=` value. */
  slug: string
  title: LocaleText
  intro: LocaleText
  /**
   * Existing RAG continent slugs this stop maps from. Never shown in the
   * front-end UI — used only to resolve which public entries surface here.
   * The synthetic entry-hall intro stop maps from no continents.
   */
  sourceContinentSlugs: string[]
  /** Camera arrival target for this stop. */
  anchor: Vec3
  /** Node anchors for public entries shown at this stop. */
  nodes: AtlasKnowledgeNode[]
}

export type AtlasWorldScene = {
  planetSlug: AtlasPlanetSlug
  theme: { base: string; accent: string }
  stops: AtlasRouteStop[]
}

/**
 * RAG library-atrium world.
 *
 * Stop mapping (7 continents -> 6 stops; entry-hall is synthetic):
 *   entry-hall      -> (synthetic intro, no continents, no nodes)
 *   index-wall      -> retrieval-indexing + rag-basics
 *   archive-room    -> trust-hallucination-control
 *   compile-bench   -> knowledge-compilation
 *   evidence-shelves-> personal-practice-projects + local-first-wiki-workflow
 *   memory-dome     -> long-term-memory-agent-context
 */
export const RAG_WORLD_SCENE: AtlasWorldScene = {
  planetSlug: 'rag',
  theme: { base: '#557c55', accent: '#9dbb8b' },
  stops: [
    {
      slug: 'entry-hall',
      title: { en: 'Entry Hall', zh: '入口大厅' },
      intro: {
        en: 'RAG as long-term knowledge infrastructure: a compilation layer between raw sources and a persistent wiki, not only query-time retrieval.',
        zh: '把 RAG 作为长期知识基础设施：它是原始资料与持久 Wiki 之间的知识编译层，而不只是查询时检索。',
      },
      sourceContinentSlugs: [],
      anchor: { x: 0, y: 1.6, z: 0 },
      nodes: [],
    },
    {
      slug: 'index-wall',
      title: { en: 'Index Wall', zh: '索引墙' },
      intro: {
        en: 'Retrieval and indexing foundations: chunking, embeddings, hybrid search, reranking, index/log discipline, and when heavier search is justified.',
        zh: '检索与索引的基础：chunking、embedding、混合搜索、rerank、index/log 纪律，以及何时需要更重的检索系统。',
      },
      sourceContinentSlugs: ['retrieval-indexing', 'rag-basics'],
      anchor: { x: 0, y: 1.2, z: -6 },
      nodes: [
        {
          entrySlug: 'rag-as-knowledge-compilation',
          construct: 'index-cell',
          anchor: { x: -1.6, y: 1.4, z: -6 },
        },
        {
          entrySlug: 'local-first-wiki-second-brain',
          construct: 'index-cell',
          anchor: { x: 1.6, y: 1.4, z: -6 },
        },
      ],
    },
    {
      slug: 'archive-room',
      title: { en: 'Archive Room', zh: '来源档案室' },
      intro: {
        en: 'Trust and hallucination control: source boundaries, citations, refusal, contradiction checks, stale claims, and revision records.',
        zh: '可信度与幻觉控制：来源边界、引用、拒答、矛盾检查、过期判断和修订记录。',
      },
      sourceContinentSlugs: ['trust-hallucination-control'],
      anchor: { x: 0, y: 1.2, z: -12 },
      nodes: [],
    },
    {
      slug: 'compile-bench',
      title: { en: 'Compile Bench', zh: '编译台' },
      intro: {
        en: 'Knowledge compilation: turning raw sources into a persistent wiki before query time, not only retrieving at query time.',
        zh: '知识编译层：在查询之前把原始资料编译成持久 Wiki，而不只是查询时检索。',
      },
      sourceContinentSlugs: ['knowledge-compilation'],
      anchor: { x: 0, y: 1.2, z: -18 },
      nodes: [],
    },
    {
      slug: 'evidence-shelves',
      title: { en: 'Evidence Shelves', zh: '证据书架' },
      intro: {
        en: 'Personal practice and local-first wiki workflow: projects, implementation tradeoffs, mistakes, and evidence kept in Markdown + Git.',
        zh: '个人实践与本地优先 Wiki 工作流：项目、实现取舍、错误和证据，用 Markdown + Git 维护。',
      },
      sourceContinentSlugs: [
        'personal-practice-projects',
        'local-first-wiki-workflow',
      ],
      anchor: { x: 0, y: 1.2, z: -24 },
      nodes: [],
    },
    {
      slug: 'memory-dome',
      title: { en: 'Memory Dome', zh: '记忆穹顶' },
      intro: {
        en: 'Long-term memory and agent context: working, project, user-profile, semantic, and episodic memory as context for agents.',
        zh: '长期记忆与 Agent 上下文：工作记忆、项目记忆、用户画像、语义记忆和情景记忆如何成为 Agent 上下文。',
      },
      sourceContinentSlugs: ['long-term-memory-agent-context'],
      anchor: { x: 0, y: 1.2, z: -30 },
      nodes: [],
    },
  ],
}

export const ATLAS_WORLD_SCENES: AtlasWorldScene[] = [RAG_WORLD_SCENE]

/** Resolve the world scene for a planet, if one exists. */
export function getAtlasWorldScene(
  planetSlug: string | null | undefined
): AtlasWorldScene | null {
  return (
    ATLAS_WORLD_SCENES.find((scene) => scene.planetSlug === planetSlug) ?? null
  )
}

/** Look up a stop by slug within a scene. */
export function getWorldStop(
  scene: AtlasWorldScene,
  stopSlug: string | null | undefined
): AtlasRouteStop | null {
  return scene.stops.find((stop) => stop.slug === stopSlug) ?? null
}

/**
 * Map an old continent slug to the stop slug that surfaces it. Returns null if
 * no stop sources from the given continent (e.g. the synthetic entry-hall has
 * no continents). Used for backward-compatible `continent=` link handling.
 */
export function mapContinentToStopSlug(
  scene: AtlasWorldScene,
  continentSlug: string | null | undefined
): string | null {
  if (!continentSlug) {
    return null
  }

  const match = scene.stops.find((stop) =>
    stop.sourceContinentSlugs.includes(continentSlug)
  )

  return match?.slug ?? null
}

/**
 * Resolve the public, visible `AtlasEntry` nodes for a stop.
 *
 * A node is included only when its declared `entrySlug` resolves to a real
 * entry whose `visibility === 'public'`. Missing or non-public entries are
 * silently skipped (an acceptable failure mode per the plan). Stops whose
 * source continents currently only hold placeholder/internal/deferred entries
 * naturally resolve to an empty array (empty stop).
 */
export function resolveStopNodes(
  stop: AtlasRouteStop,
  entries: AtlasEntry[]
): Array<{ node: AtlasKnowledgeNode; entry: AtlasEntry }> {
  const entryBySlug = new Map(entries.map((entry) => [entry.slug, entry]))

  return stop.nodes.flatMap((node) => {
    const entry = entryBySlug.get(node.entrySlug)

    if (!entry || entry.visibility !== 'public') {
      return []
    }

    return [{ node, entry }]
  })
}

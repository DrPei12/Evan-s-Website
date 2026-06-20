'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type { BlogPostSummary } from '@/lib/blog'
import type {
  AtlasEntry,
  AtlasEntryType,
  AtlasPlanetSlug,
} from '@/lib/knowledgeAtlasTypes'
import {
  getAtlasWorldScene,
  resolveStopNodes,
  type AtlasRouteStop,
  type AtlasWorldScene,
} from '@/lib/knowledgeAtlasWorlds'
import type { ProjectSummary } from '@/lib/projects'

import { AtlasEntryDetail } from './AtlasEntryDetail'
import { AtriumCanvas, type ProjectedNode } from './AtriumCanvas'
import { buildAtlasHref, text } from './atlasClientUtils'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import type { AtlasLabels, AtlasVisualDatum } from './types'

/**
 * RAG library-atrium world.
 *
 * Slice 1 / stage "DOM 世界": this renders the NON-3D segmented long-page only.
 * It is both the accessible/testable core AND the reduced-motion / mobile /
 * no-WebGL fallback. The Three.js canvas is added in a later stage and will
 * mount ONLY when 3D is allowed (i.e. when `shouldUseFallback` is false). For
 * now the world always renders this DOM path.
 *
 * Knowledge text is always real DOM (never baked into a canvas). Tab order is
 * the semantic stop order, not driven by projected screen position.
 */
export function LibraryAtriumWorld({
  visualSystem,
  entries,
  activePlanetSlug,
  activeStopSlug,
  activeEntrySlug,
  language,
  labels,
  posts,
  projects,
}: {
  visualSystem: AtlasVisualDatum[]
  entries: AtlasEntry[]
  activePlanetSlug: AtlasPlanetSlug
  activeStopSlug?: string
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
}) {
  const scene = getAtlasWorldScene(activePlanetSlug)
  const visualDatum = visualSystem.find(
    (candidate) => candidate.planet.slug === activePlanetSlug
  )
  const planet = visualDatum?.planet

  // Fallback gating mirrors OrbitStage: reduced-motion / compact viewport /
  // no-WebGL all force the non-3D path. The 3D layer (next stage) will read
  // this same flag; for now the DOM long-page renders regardless.
  const prefersReducedMotion = usePrefersReducedMotion()
  // Initialized from a synchronous matchMedia read so a compact viewport never
  // sees the 3D path on first client paint. Defaults to false on the server.
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  )
  const [isWebGLUnavailable, setIsWebGLUnavailable] = useState(false)
  // Stays false through SSR and the first client paint, so enable3D is false
  // for everyone until measurement (viewport / WebGL) has run at least once.
  // This guarantees the DOM long-page is what renders initially.
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const syncViewport = () => setIsCompactViewport(mediaQuery.matches)

    syncViewport()
    mediaQuery.addEventListener('change', syncViewport)

    return () => mediaQuery.removeEventListener('change', syncViewport)
  }, [])

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const gl =
        canvas.getContext('webgl2') ??
        canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl')

      if (!gl) {
        setIsWebGLUnavailable(true)
      }
    } catch {
      setIsWebGLUnavailable(true)
    }
  }, [])

  // A runtime WebGL-context failure (e.g. context lost while mounting the canvas)
  // demotes to the fallback long-page without reloading.
  const [webGLRuntimeFailed, setWebGLRuntimeFailed] = useState(false)
  const handleWebGLUnavailable = useCallback(
    () => setWebGLRuntimeFailed(true),
    []
  )

  // Fallback gating mirrors OrbitStage: reduced-motion / compact viewport /
  // no-WebGL all force the non-3D path. The 3D canvas mounts only when this is
  // false; the segmented long-page is otherwise the only rendered path AND the
  // accessible / reduced-motion / mobile / no-WebGL fallback.
  const shouldUseFallback =
    prefersReducedMotion ||
    isCompactViewport ||
    isWebGLUnavailable ||
    webGLRuntimeFailed

  if (!scene || !planet) {
    return null
  }

  return (
    <LibraryAtriumLongPage
      scene={scene}
      planetTitle={text(planet.title, language)}
      entries={entries}
      activeStopSlug={activeStopSlug}
      activeEntrySlug={activeEntrySlug}
      language={language}
      labels={labels}
      posts={posts}
      projects={projects}
      // 3D only after the first client effect (`mounted`) AND once measurement
      // confirms it is allowed. SSR / first paint always render the DOM page.
      enable3D={mounted && !shouldUseFallback}
      prefersReducedMotion={prefersReducedMotion}
      onWebGLUnavailable={handleWebGLUnavailable}
    />
  )
}

const PALETTE = {
  paper: '#faf8f1',
  brass: '#9c6b3f',
  green: '#557c55',
  greenLight: '#9dbb8b',
  woodLight: '#d0b88c',
  woodMid: '#c2a87f',
  woodDeep: '#b3966c',
  textPrimary: '#3a2e1e',
  textSecondary: '#6b5a42',
  // Small-text-only label tones. The decorative brass/green above fail WCAG AA
  // for small text on paper (#faf8f1): brass 4.31:1, green 4.49:1. These darker
  // variants reach >=4.5:1 (brass 5.80:1, green 6.94:1) and are used ONLY for
  // small text labels; fills, borders, dots, and accents keep brass/green.
  brassText: '#835832',
  greenText: '#3f5d3f',
} as const

/**
 * The accessible segmented long-page: one section per stop, a category grid of
 * knowledge nodes (index-wall), a reused entry detail, and a persistent bottom
 * minimap strip.
 */
function LibraryAtriumLongPage({
  scene,
  planetTitle,
  entries,
  activeStopSlug,
  activeEntrySlug,
  language,
  labels,
  posts,
  projects,
  enable3D,
  prefersReducedMotion,
  onWebGLUnavailable,
}: {
  scene: AtlasWorldScene
  planetTitle: string
  entries: AtlasEntry[]
  activeStopSlug?: string
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  enable3D: boolean
  prefersReducedMotion: boolean
  onWebGLUnavailable: () => void
}) {
  const stops = scene.stops
  const currentStopIndex = useMemo(() => {
    const index = stops.findIndex((stop) => stop.slug === activeStopSlug)
    return index >= 0 ? index : 0
  }, [stops, activeStopSlug])
  const currentStop = stops[currentStopIndex]

  const activeEntry = activeEntrySlug
    ? entries.find((entry) => entry.slug === activeEntrySlug)
    : undefined

  // Which entry slugs per stop are actually lit (public content) — drives both
  // the 3D drawer-cell glow and the projected DOM node overlay.
  const litEntrySlugsByStop = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const stop of stops) {
      const slugs = new Set(
        resolveStopNodes(stop, entries).map(({ entry }) => entry.slug)
      )
      map.set(stop.slug, slugs)
    }
    return map
  }, [stops, entries])

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [projectedNodes, setProjectedNodes] = useState<ProjectedNode[]>([])

  const handleProjected = useCallback((nodes: ProjectedNode[]) => {
    setProjectedNodes(nodes)
  }, [])

  return (
    <div
      ref={scrollContainerRef}
      className="relative min-h-screen pb-28"
      style={{
        // In 3D mode the root is transparent so the fixed canvas shows through;
        // a translucent reading scrim keeps the text column AA-readable. In the
        // fallback path the opaque paper background is the page surface.
        backgroundColor: enable3D ? 'transparent' : PALETTE.paper,
        color: PALETTE.textPrimary,
      }}
    >
      {enable3D && (
        <>
          <AtriumCanvas
            worldScene={scene}
            litEntrySlugsByStop={litEntrySlugsByStop}
            currentStopIndex={currentStopIndex}
            prefersReducedMotion={prefersReducedMotion}
            onWebGLUnavailable={onWebGLUnavailable}
            onProjected={handleProjected}
            scrollContainerRef={scrollContainerRef}
          />
          <ProjectedNodeOverlay
            nodes={projectedNodes}
            entries={entries}
            activeStopSlug={stops[currentStopIndex]?.slug}
            activeEntrySlug={activeEntrySlug}
            language={language}
            labels={labels}
          />
        </>
      )}
      <div
        className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8"
        style={
          enable3D
            ? {
                backgroundColor: 'rgba(250,248,241,0.82)',
                backdropFilter: 'blur(2px)',
              }
            : undefined
        }
      >
        <header className="border-b border-[#e3d6bd] pb-8">
          <Link
            href="/knowledge"
            className="mb-4 inline-flex text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
            style={{ color: PALETTE.textSecondary }}
          >
            {language === 'zh' ? '返回轨道' : 'Back to orbit'}
          </Link>
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: PALETTE.brassText }}
          >
            {language === 'zh' ? '图书馆中庭' : 'Library Atrium'}
          </p>
          <h1
            className="max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl"
            style={{ color: PALETTE.textPrimary }}
          >
            {planetTitle}
          </h1>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0">
            {stops.map((stop, index) => (
              <StopSection
                key={stop.slug}
                stop={stop}
                stopNumber={index + 1}
                isCurrent={index === currentStopIndex}
                entries={entries}
                activeEntrySlug={activeEntrySlug}
                language={language}
                labels={labels}
              />
            ))}
          </div>

          <div className={activeEntry ? 'block' : 'hidden lg:block'}>
            {activeEntry ? (
              <AtlasEntryDetail
                entry={activeEntry}
                planetSlug={scene.planetSlug}
                continentSlug={currentStop.slug}
                closeHref={buildAtlasHref({
                  planetSlug: scene.planetSlug,
                  stop: currentStop.slug,
                })}
                language={language}
                labels={labels}
                posts={posts}
                projects={projects}
              />
            ) : (
              <div
                className="sticky top-20 rounded-lg border p-5 text-sm leading-6"
                style={{
                  borderColor: '#e3d6bd',
                  backgroundColor: 'rgba(255,255,255,0.6)',
                  color: PALETTE.textSecondary,
                }}
              >
                {language === 'zh'
                  ? '打开一个节点后，这里会显示判断、来源、相关项目和修订记录。'
                  : 'Open a node to inspect its judgment, sources, project evidence, and revision notes.'}
              </div>
            )}
          </div>
        </div>
      </div>

      <AtriumMinimap
        scene={scene}
        currentStopIndex={currentStopIndex}
        language={language}
      />
    </div>
  )
}

function StopSection({
  stop,
  stopNumber,
  isCurrent,
  entries,
  activeEntrySlug,
  language,
  labels,
}: {
  stop: AtlasRouteStop
  stopNumber: number
  isCurrent: boolean
  entries: AtlasEntry[]
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
}) {
  const nodes = useMemo(() => resolveStopNodes(stop, entries), [stop, entries])

  return (
    <section
      id={`stop-${stop.slug}`}
      aria-labelledby={`stop-title-${stop.slug}`}
      className="mb-12 scroll-mt-24"
    >
      <div className="flex items-baseline gap-3">
        <span
          className="text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: isCurrent ? PALETTE.greenText : PALETTE.brassText }}
        >
          {language === 'zh' ? `第 ${stopNumber} 站` : `Stop ${stopNumber}`}
        </span>
        {isCurrent && (
          <span
            className="rounded-full px-2 py-0.5 text-[0.65rem] font-semibold text-white"
            style={{ backgroundColor: PALETTE.green }}
          >
            {language === 'zh' ? '你在这里' : 'You are here'}
          </span>
        )}
      </div>

      <h2
        id={`stop-title-${stop.slug}`}
        className="mt-2 font-serif text-3xl font-semibold leading-tight"
        style={{ color: PALETTE.textPrimary }}
      >
        {text(stop.title, language)}
      </h2>
      <p
        className="mt-3 max-w-2xl text-base leading-7"
        style={{ color: PALETTE.textSecondary }}
      >
        {text(stop.intro, language)}
      </p>

      {nodes.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {nodes.map(({ node, entry }) => (
            <NodeCard
              key={node.entrySlug}
              entry={entry}
              stopSlug={stop.slug}
              isActive={entry.slug === activeEntrySlug}
              language={language}
              labels={labels}
            />
          ))}
        </div>
      )}
    </section>
  )
}

// Keyed on the real AtlasEntryType union. Evidence- / verification-oriented
// types get the green accent; interpretive / inquiry types get brass. Any
// unmapped type falls back to brass (see `?? PALETTE.brass` at call sites).
const entryTypeAccent: Partial<Record<AtlasEntryType, string>> = {
  signal: PALETTE.brass,
  thesis: PALETTE.green,
  explainer: PALETTE.brass,
  'case-study': PALETTE.green,
  'project-evidence': PALETTE.green,
  'practice-note': PALETTE.green,
  'open-question': PALETTE.brass,
  revision: PALETTE.brass,
  resource: PALETTE.brass,
  'tool-evaluation': PALETTE.green,
}

function NodeCard({
  entry,
  stopSlug,
  isActive,
  language,
  labels,
}: {
  entry: AtlasEntry
  stopSlug: string
  isActive: boolean
  language: 'en' | 'zh'
  labels: AtlasLabels
}) {
  const accent = entryTypeAccent[entry.type] ?? PALETTE.brass

  return (
    <Link
      scroll={false}
      href={buildAtlasHref({
        planetSlug: 'rag',
        stop: stopSlug,
        entrySlug: entry.slug,
      })}
      className="group flex min-h-[6rem] flex-col rounded-lg border bg-white/85 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
      style={{
        borderColor: isActive ? PALETTE.green : PALETTE.brass,
        backgroundColor: PALETTE.paper,
      }}
    >
      <span
        className="inline-flex w-fit items-center rounded-md px-2 py-1 text-[0.68rem] font-semibold leading-none text-white"
        style={{ backgroundColor: accent }}
      >
        {text(labels.entryType[entry.type], language)}
      </span>
      <h3
        className="mt-3 text-[0.95rem] font-medium leading-snug"
        style={{ color: PALETTE.textPrimary }}
      >
        {text(entry.title, language)}
      </h3>
      <p
        className="mt-2 text-sm leading-6"
        style={{ color: PALETTE.textSecondary }}
      >
        {text(entry.summary, language)}
      </p>
    </Link>
  )
}

/**
 * Absolutely-positioned REAL DOM node cards over the 3D canvas. Positions come
 * from `projectPoint` via `AtriumCanvas`; the text is real DOM (never baked into
 * the canvas) and reuses the same card vocabulary as the long-page. Only active±1
 * stop nodes are projected (virtualized upstream), so this list stays tiny.
 */
function ProjectedNodeOverlay({
  nodes,
  entries,
  activeStopSlug,
  activeEntrySlug,
  language,
  labels,
}: {
  nodes: ProjectedNode[]
  entries: AtlasEntry[]
  activeStopSlug?: string
  activeEntrySlug?: string
  language: 'en' | 'zh'
  labels: AtlasLabels
}) {
  const entryBySlug = useMemo(
    () => new Map(entries.map((entry) => [entry.slug, entry])),
    [entries]
  )

  if (nodes.length === 0 || !activeStopSlug) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
    >
      {nodes.map((node) => {
        const entry = entryBySlug.get(node.entrySlug)
        if (!entry) {
          return null
        }
        const accent = entryTypeAccent[entry.type] ?? PALETTE.brass

        return (
          <Link
            key={node.entrySlug}
            scroll={false}
            tabIndex={-1}
            aria-hidden="true"
            href={buildAtlasHref({
              planetSlug: 'rag',
              stop: activeStopSlug,
              entrySlug: entry.slug,
            })}
            className="pointer-events-auto absolute flex w-56 flex-col rounded-lg border p-3 shadow-md transition"
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${node.x.toFixed(2)}px, ${node.y.toFixed(
                2
              )}px, 0) translate(-50%, -50%) scale(${node.scale.toFixed(3)})`,
              opacity: node.visible ? 1 : 0,
              borderColor: entry.slug === activeEntrySlug ? PALETTE.green : PALETTE.brass,
              backgroundColor: PALETTE.paper,
              color: PALETTE.textPrimary,
            }}
          >
            <span
              className="inline-flex w-fit items-center rounded-md px-2 py-1 text-[0.62rem] font-semibold leading-none text-white"
              style={{ backgroundColor: accent }}
            >
              {text(labels.entryType[entry.type], language)}
            </span>
            <span
              className="mt-2 text-[0.85rem] font-medium leading-snug"
              style={{ color: PALETTE.textPrimary }}
            >
              {text(entry.title, language)}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

function AtriumMinimap({
  scene,
  currentStopIndex,
  language,
}: {
  scene: AtlasWorldScene
  currentStopIndex: number
  language: 'en' | 'zh'
}) {
  const router = useRouter()
  const stops = scene.stops

  const goToStop = useCallback(
    (stopSlug: string) => {
      router.push(
        buildAtlasHref({ planetSlug: scene.planetSlug, stop: stopSlug }),
        { scroll: false }
      )

      const target = document.getElementById(`stop-${stopSlug}`)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    [router, scene.planetSlug]
  )

  return (
    <nav
      aria-label={language === 'zh' ? '中庭路线小地图' : 'Atrium route minimap'}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e3d6bd] bg-[rgba(250,248,241,0.94)] backdrop-blur"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
        <ol className="flex flex-1 items-center gap-1 sm:gap-3">
          {stops.map((stop, index) => {
            const isCurrent = index === currentStopIndex

            return (
              <li
                key={stop.slug}
                className="flex flex-1 items-center gap-1 sm:gap-3"
              >
                <button
                  type="button"
                  onClick={() => goToStop(stop.slug)}
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`${
                    language === 'zh' ? `第 ${index + 1} 站` : `Stop ${index + 1}`
                  }: ${text(stop.title, language)}${
                    isCurrent
                      ? language === 'zh'
                        ? '（你在这里）'
                        : ' (you are here)'
                      : ''
                  }`}
                  className="relative flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f]"
                >
                  <span
                    className="block h-3.5 w-3.5 rounded-full border-2 transition"
                    style={
                      isCurrent
                        ? {
                            backgroundColor: PALETTE.green,
                            borderColor: PALETTE.green,
                            boxShadow: `0 0 0 4px rgba(157,187,139,0.5)`,
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: PALETTE.woodDeep,
                          }
                    }
                  />
                  {isCurrent && (
                    <span
                      className="pointer-events-none absolute -top-6 whitespace-nowrap rounded px-1.5 py-0.5 text-[0.6rem] font-semibold text-white"
                      style={{ backgroundColor: PALETTE.green }}
                    >
                      {language === 'zh' ? '你在这里' : 'You are here'}
                    </span>
                  )}
                </button>
                {index < stops.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 sm:block"
                    style={{ backgroundColor: PALETTE.woodMid }}
                  />
                )}
              </li>
            )
          })}
        </ol>
        <span
          className="shrink-0 text-xs font-semibold tabular-nums"
          style={{ color: PALETTE.textSecondary }}
        >
          {language === 'zh'
            ? `第 ${currentStopIndex + 1} 站 / ${stops.length}`
            : `Stop ${currentStopIndex + 1} / ${stops.length}`}
        </span>
      </div>
    </nav>
  )
}

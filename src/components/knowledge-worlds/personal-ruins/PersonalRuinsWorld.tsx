'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type {
  PersonalDepth,
  PersonalDepthSlug,
  ResolvedPersonalMemoryNode,
} from '@/lib/knowledge-worlds/personalRuinsData'

import { PersonalMemoryDetail } from './PersonalMemoryDetail'
import { PersonalRuinsFallback } from './PersonalRuinsFallback'
import { PersonalRuinsScene } from './PersonalRuinsScene'
import {
  parsePersonalRuinsState,
  serializePersonalRuinsState,
  type PersonalRuinsState,
} from './personalRuinsRouting'
import { selectPersonalRuinsPresentation } from './personalRuinsRuntime'
import styles from './personalRuins.module.css'

const DEPTH_DESCRIPTIONS: Record<PersonalDepthSlug, { en: string; zh: string }> = {
  'surface-gate': { en: 'Questions enter as visible beacons before they are mistaken for settled beliefs.', zh: '问题先作为可见信标进入，避免被误认作既定信念。' },
  'idea-tidepool': { en: 'Unfinished ideas collect as sediment while their useful shape is still uncertain.', zh: '未完成的想法像沉积物一样汇集，等待显露可用形态。' },
  'concept-ruins': { en: 'Prototypes and cases survive as fragments that can be inspected without becoming doctrine.', zh: '原型与案例作为可检查的碎片留存，而不是被固化成教条。' },
  'learning-current': { en: 'Learning traces connect reading, implementation, and the evidence that changed the model.', zh: '学习轨迹连接阅读、实现以及真正改变模型的证据。' },
  'memory-vault': { en: 'Durable creative loops become monuments only when they remain reusable in practice.', zh: '只有能在实践中复用的创作循环，才会成为持久的记忆碑。' },
  'review-trench': { en: 'The deepest layer keeps failures and revisions legible instead of polishing them away.', zh: '最深层保留失败与修订，而不是把它们粉饰掉。' },
}

function scrollToDepthImmediately(target: HTMLElement) {
  const root = document.documentElement
  const body = document.body
  const rootBehavior = root.style.scrollBehavior
  const bodyBehavior = body.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  body.style.scrollBehavior = 'auto'
  target.scrollIntoView({ block: 'center', behavior: 'auto' })
  requestAnimationFrame(() => {
    root.style.scrollBehavior = rootBehavior
    body.style.scrollBehavior = bodyBehavior
  })
}

export default function PersonalRuinsWorld({ projection }: {
  projection: { depths: PersonalDepth[]; memories: ResolvedPersonalMemoryNode[] }
}) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const hasRequestedDepth = searchParams.has('depth')
  const state = useMemo(() => parsePersonalRuinsState(new URLSearchParams(searchParamKey)), [searchParamKey])
  const stateRef = useRef(state)
  const sectionRefs = useRef(new Map<PersonalDepthSlug, HTMLElement>())
  const initialScrollHandledRef = useRef(false)
  const requestedScrollRef = useRef<PersonalDepthSlug | undefined>(undefined)
  const observerSuppressedRef = useRef(false)
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [mediaReady, setMediaReady] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(state.invalidReason)
  const presentation = mediaReady
    ? selectPersonalRuinsPresentation({ compact, reducedMotion, webglUnavailable })
    : 'sonar'
  const activeDepth = projection.depths.find((depth) => depth.slug === state.depthSlug) ?? projection.depths[0]
  const activeMemory = state.memorySlug
    ? projection.memories.find((memory) => memory.depthSlug === state.depthSlug && memory.entrySlug === state.memorySlug)
    : undefined

  useEffect(() => { stateRef.current = state }, [state])
  useEffect(() => {
    const compactQuery = matchMedia('(max-width: 767px)')
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setCompact(compactQuery.matches)
      setReducedMotion(motionQuery.matches)
      setMediaReady(true)
    }
    update()
    compactQuery.addEventListener('change', update)
    motionQuery.addEventListener('change', update)
    return () => {
      compactQuery.removeEventListener('change', update)
      motionQuery.removeEventListener('change', update)
    }
  }, [])
  useEffect(() => {
    if (!state.invalidReason) return
    setRouteWarning(state.invalidReason)
    router.replace(serializePersonalRuinsState({ depthSlug: state.depthSlug }), { scroll: false })
  }, [router, state.depthSlug, state.invalidReason])

  const navigate = useCallback((next: Pick<PersonalRuinsState, 'depthSlug' | 'memorySlug'>) => {
    setRouteWarning(undefined)
    router.push(serializePersonalRuinsState(next), { scroll: false })
  }, [router])
  const handleSceneReady = useCallback(() => setSceneReady(true), [])
  const handleUnavailable = useCallback(() => {
    setSceneReady(false)
    setWebglUnavailable(true)
  }, [])

  useEffect(() => {
    if (!mediaReady || !sceneReady || presentation !== 'scene') return
    const shouldHandleInitial = hasRequestedDepth && !initialScrollHandledRef.current
    const shouldHandleRequested = requestedScrollRef.current === state.depthSlug
    if (!shouldHandleInitial && !shouldHandleRequested) return
    initialScrollHandledRef.current = true
    requestedScrollRef.current = undefined
    const target = sectionRefs.current.get(state.depthSlug)
    if (!target) return
    observerSuppressedRef.current = true
    scrollToDepthImmediately(target)
    const timer = window.setTimeout(() => { observerSuppressedRef.current = false }, 240)
    return () => window.clearTimeout(timer)
  }, [hasRequestedDepth, mediaReady, presentation, sceneReady, state.depthSlug])

  useEffect(() => {
    if (!mediaReady || !sceneReady || presentation !== 'scene') return
    const sections = [...sectionRefs.current.values()]
    if (sections.length === 0) return
    const observer = new IntersectionObserver((entries) => {
      if (observerSuppressedRef.current || stateRef.current.memorySlug) return
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0]
      const slug = visible?.target.getAttribute('data-depth-slug') as PersonalDepthSlug | null
      if (!slug || slug === stateRef.current.depthSlug) return
      router.replace(serializePersonalRuinsState({ depthSlug: slug }), { scroll: false })
    }, { rootMargin: '-28% 0px -38% 0px', threshold: [.15, .35, .6] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [mediaReady, presentation, router, sceneReady])

  const closeMemory = () => {
    const triggerId = activeMemory?.id
    router.push(serializePersonalRuinsState({ depthSlug: state.depthSlug }), { scroll: false })
    requestAnimationFrame(() => {
      if (triggerId) document.querySelector<HTMLElement>(`[data-personal-memory-id="${triggerId}"]`)?.focus()
    })
  }

  return (
    <main data-atlas-world="personal-systems" className={styles.world}>
      <a className={styles.skipLink} href="#personal-depth-navigation">Skip spatial navigation</a>
      <header className={styles.worldHeader}>
        <div>
          <p className={styles.eyebrow}>Personal Systems / Memory under pressure</p>
          <h1>Undersea Ruins</h1>
          <p>Descend through unfinished ideas, learning traces, creative loops, and revisions without flattening them into a polished archive.</p>
        </div>
        <div className={styles.utilityLinks}><Link href="/knowledge">Orbit</Link><Link href="/knowledge/judgments?planet=personal-systems">Judgment Map</Link></div>
      </header>
      {routeWarning && <p role="status" className={styles.warning}>{routeWarning}</p>}

      <nav id="personal-depth-navigation" className={styles.depthNav} aria-label="Personal Systems depths">
        {projection.depths.map((depth, index) => (
          <Link
            key={depth.slug}
            href={serializePersonalRuinsState({ depthSlug: depth.slug })}
            aria-current={depth.slug === state.depthSlug ? 'page' : undefined}
            scroll={false}
            onClick={() => { requestedScrollRef.current = depth.slug; setRouteWarning(undefined) }}
          >
            <span>{String(index + 1).padStart(2, '0')} / {depth.meters}m</span>
            <strong>{text(depth.title, language)}</strong>
          </Link>
        ))}
      </nav>

      <div className={styles.worldBody}>
        {presentation === 'scene' ? (
          <div className={styles.descentTrack}>
            <aside className={styles.stickyScene} aria-label="Undersea ruins spatial descent">
              <PersonalRuinsScene activeDepthSlug={state.depthSlug} memories={projection.memories} onReady={handleSceneReady} onUnavailable={handleUnavailable} />
              <div className={styles.sceneReadout}><span>{activeDepth.meters} meters</span><strong>{text(activeDepth.title, language)}</strong></div>
            </aside>
            <div className={styles.depthSections}>
              {projection.depths.map((depth) => {
                const depthMemories = projection.memories.filter((memory) => memory.depthSlug === depth.slug)
                return (
                  <section
                    key={depth.slug}
                    id={`personal-depth-${depth.slug}`}
                    ref={(node) => { if (node) sectionRefs.current.set(depth.slug, node); else sectionRefs.current.delete(depth.slug) }}
                    className={styles.depthSection}
                    data-depth-slug={depth.slug}
                    data-active={depth.slug === state.depthSlug}
                    aria-labelledby={`personal-depth-title-${depth.slug}`}
                  >
                    <span className={styles.depthMarker}>{depth.meters} meters / {depth.slug}</span>
                    <h2 id={`personal-depth-title-${depth.slug}`}>{text(depth.title, language)}</h2>
                    <p>{text(DEPTH_DESCRIPTIONS[depth.slug], language)}</p>
                    <ul className={styles.memoryLinks}>
                      {depthMemories.map((memory) => (
                        <li key={memory.id}>
                          <a
                            href={serializePersonalRuinsState({ depthSlug: depth.slug, memorySlug: memory.entrySlug })}
                            data-personal-memory-id={memory.id}
                            onClick={(event) => { event.preventDefault(); navigate({ depthSlug: depth.slug, memorySlug: memory.entrySlug }) }}
                          >
                            <span>{memory.form} / {memory.entry.status}</span>
                            <strong>{text(memory.entry.title, language)}</strong>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          </div>
        ) : (
          <PersonalRuinsFallback activeDepthSlug={state.depthSlug} memories={projection.memories} language={language} recovery={presentation === 'recovery-sonar'} />
        )}
      </div>
      {activeMemory && <PersonalMemoryDetail memory={activeMemory} language={language} onClose={closeMemory} />}
    </main>
  )
}

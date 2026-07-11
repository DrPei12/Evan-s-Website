'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type {
  AtriumStop,
  AtriumStopSlug,
  ResolvedAtriumNode,
} from '@/lib/knowledge-worlds/libraryAtriumData'

import { LibraryAtriumFallback } from './LibraryAtriumFallback'
import {
  parseLibraryAtriumState,
  serializeLibraryAtriumState,
} from './libraryAtriumRouting'
import {
  scrollAtriumTargetImmediately,
  selectLibraryAtriumPresentation,
  shouldSyncAtriumStop,
} from './libraryAtriumRuntime'
import { LibraryAtriumScene } from './LibraryAtriumScene'
import { LibraryNodeDetail } from './LibraryNodeDetail'
import styles from './libraryAtrium.module.css'

export default function LibraryAtriumWorld({
  projection,
}: {
  projection: {
    stops: AtriumStop[]
    nodes: ResolvedAtriumNode[]
  }
}) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const routeState = useMemo(
    () => parseLibraryAtriumState(new URLSearchParams(searchParamKey)),
    [searchParamKey]
  )
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [mediaReady, setMediaReady] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(
    routeState.invalidReason
  )
  const sectionRefs = useRef(new Map<AtriumStopSlug, HTMLElement>())
  const currentStopRef = useRef(routeState.stopSlug)
  const initialScrollDoneRef = useRef(false)
  const observerSuppressedRef = useRef(true)
  const presentation = mediaReady
    ? selectLibraryAtriumPresentation({
        compact,
        reducedMotion,
        webglUnavailable,
      })
    : 'floor-plan'
  const activeNode = routeState.nodeSlug
    ? projection.nodes.find(
        (node) =>
          node.stopSlug === routeState.stopSlug &&
          node.entrySlug === routeState.nodeSlug
      )
    : undefined
  useEffect(() => {
    currentStopRef.current = routeState.stopSlug
  }, [routeState.stopSlug])

  useEffect(() => {
    const compactQuery = window.matchMedia('(max-width: 767px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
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
    if (!routeState.invalidReason) {
      return
    }
    setRouteWarning(routeState.invalidReason)
    router.replace(
      serializeLibraryAtriumState({ stopSlug: routeState.stopSlug }),
      { scroll: false }
    )
  }, [routeState.invalidReason, routeState.stopSlug, router])

  useEffect(() => {
    if (presentation !== 'scene') {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const stopSlug = visible?.target.getAttribute(
          'data-library-stop'
        ) as AtriumStopSlug | null
        if (
          !stopSlug ||
          !shouldSyncAtriumStop({
            currentStopSlug: currentStopRef.current,
            observedStopSlug: stopSlug,
            observerSuppressed: observerSuppressedRef.current,
            nodeOpen: Boolean(routeState.nodeSlug),
          })
        ) {
          return
        }
        currentStopRef.current = stopSlug
        setRouteWarning(undefined)
        router.replace(serializeLibraryAtriumState({ stopSlug }), {
          scroll: false,
        })
      },
      { threshold: [0.45, 0.6, 0.75] }
    )

    sectionRefs.current.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [presentation, routeState.nodeSlug, router])

  useEffect(() => {
    if (presentation !== 'scene' || initialScrollDoneRef.current) {
      return
    }
    initialScrollDoneRef.current = true
    const target = sectionRefs.current.get(routeState.stopSlug)
    currentStopRef.current = routeState.stopSlug
    if (!target || routeState.stopSlug === 'entry-hall') {
      observerSuppressedRef.current = false
      return
    }
    scrollAtriumTargetImmediately(target, document.documentElement)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        observerSuppressedRef.current = false
      })
    })
  }, [presentation, routeState.stopSlug])

  useEffect(() => {
    if (
      presentation !== 'scene' ||
      !routeState.nodeSlug ||
      !initialScrollDoneRef.current
    ) {
      return
    }
    const target = sectionRefs.current.get(routeState.stopSlug)
    if (!target) {
      return
    }
    observerSuppressedRef.current = true
    currentStopRef.current = routeState.stopSlug
    scrollAtriumTargetImmediately(target, document.documentElement)
    let releaseFrame = 0
    const settleFrame = window.requestAnimationFrame(() => {
      releaseFrame = window.requestAnimationFrame(() => {
        observerSuppressedRef.current = false
      })
    })
    return () => {
      window.cancelAnimationFrame(settleFrame)
      window.cancelAnimationFrame(releaseFrame)
      observerSuppressedRef.current = false
    }
  }, [presentation, routeState.nodeSlug, routeState.stopSlug])

  const selectStop = useCallback(
    (stopSlug: AtriumStopSlug) => {
      setRouteWarning(undefined)
      currentStopRef.current = stopSlug
      router.push(serializeLibraryAtriumState({ stopSlug }), {
        scroll: false,
      })
      sectionRefs.current.get(stopSlug)?.scrollIntoView({
        block: 'center',
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    },
    [reducedMotion, router]
  )

  const closeDetail = useCallback(() => {
    const triggerId = activeNode?.id
    router.push(
      serializeLibraryAtriumState({ stopSlug: routeState.stopSlug }),
      { scroll: false }
    )
    if (triggerId) {
      window.requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(`[data-library-node-id="${triggerId}"]`)
          ?.focus()
      })
    }
  }, [activeNode?.id, routeState.stopSlug, router])

  const handleUnavailable = useCallback(() => {
    setWebglUnavailable(true)
  }, [])

  return (
    <main data-atlas-world="rag" className={styles.world}>
      <a className={styles.skipLink} href="#library-stop-navigation">
        {language === 'zh' ? '跳过空间导航' : 'Skip spatial navigation'}
      </a>

      <header className={styles.worldHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? 'RAG / 知识系统' : 'RAG / Knowledge Systems'}
          </p>
          <h1>{language === 'zh' ? '图书馆中庭' : 'Library Atrium'}</h1>
          <p>
            {language === 'zh'
              ? '沿建筑深度穿过索引、来源、编译、证据与长期记忆。'
              : 'Move through indexing, sources, compilation, evidence, and persistent memory.'}
          </p>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=rag">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </header>

      {routeWarning && (
        <p role="status" className={`${styles.warning} ${styles.worldWarning}`}>
          {routeWarning}
        </p>
      )}

      {presentation === 'scene' && (
        <section className={styles.scrollTrack} aria-label="Spatial library route">
          <div className={styles.stickyScene}>
            <LibraryAtriumScene
              activeStopSlug={routeState.stopSlug}
              onUnavailable={handleUnavailable}
            />
            <div className={styles.sceneOverlay}>
              <p>{language === 'zh' ? '当前站点' : 'Current stop'}</p>
              <strong>
                {text(
                  projection.stops.find(
                    (stop) => stop.slug === routeState.stopSlug
                  )?.title ?? projection.stops[0].title,
                  language
                )}
              </strong>
              <div className={styles.sceneProgress} aria-hidden="true">
                {projection.stops.map((stop) => (
                  <span
                    key={stop.slug}
                    data-active={stop.slug === routeState.stopSlug}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={styles.stopSections}>
            {projection.stops.map((stop) => {
              const stopNodes = projection.nodes.filter(
                (node) => node.stopSlug === stop.slug
              )
              return (
                <section
                  key={stop.slug}
                  ref={(element) => {
                    if (element) {
                      sectionRefs.current.set(stop.slug, element)
                    } else {
                      sectionRefs.current.delete(stop.slug)
                    }
                  }}
                  data-library-stop={stop.slug}
                  className={styles.stopSection}
                  aria-labelledby={`atrium-stop-${stop.slug}`}
                >
                  <div className={styles.stopSectionCard}>
                    <p className={styles.eyebrow}>
                      {String(stop.order + 1).padStart(2, '0')} / 06
                    </p>
                    <h2 id={`atrium-stop-${stop.slug}`}>
                      {text(stop.title, language)}
                    </h2>
                    {stopNodes.length > 0 ? (
                      <ul>
                        {stopNodes.map((node) => (
                          <li key={node.id}>
                            <Link
                              data-library-node-id={node.id}
                              href={serializeLibraryAtriumState({
                                stopSlug: node.stopSlug,
                                nodeSlug: node.entrySlug,
                              })}
                            >
                              <span>{node.form.replaceAll('-', ' ')}</span>
                              <strong>{text(node.entry.title, language)}</strong>
                              <small>{text(node.entry.summary, language)}</small>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>
                        {language === 'zh'
                          ? '从这里进入知识编译路线。'
                          : 'Enter the knowledge-compilation route here.'}
                      </p>
                    )}
                    <button type="button" onClick={() => selectStop(stop.slug)}>
                      {language === 'zh' ? '聚焦此站' : 'Focus this stop'}
                    </button>
                  </div>
                </section>
              )
            })}
          </div>
        </section>
      )}

      <div className={styles.catalogWrap}>
        <LibraryAtriumFallback
          activeStopSlug={routeState.stopSlug}
          nodes={projection.nodes}
          language={language}
          recovery={presentation === 'catalog-recovery'}
        />
      </div>

      {activeNode && (
        <LibraryNodeDetail
          node={activeNode}
          language={language}
          onClose={closeDetail}
        />
      )}
    </main>
  )
}

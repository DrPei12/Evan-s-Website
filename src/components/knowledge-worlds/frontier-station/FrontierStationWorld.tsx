'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type {
  FrontierDeck,
  FrontierDeckSlug,
  ResolvedFrontierSignalNode,
} from '@/lib/knowledge-worlds/frontierStationData'

import { FrontierSignalDetail } from './FrontierSignalDetail'
import { FrontierStationFallback } from './FrontierStationFallback'
import {
  parseFrontierStationState,
  serializeFrontierStationState,
} from './frontierStationRouting'
import { selectFrontierStationPresentation } from './frontierStationRuntime'
import { FrontierStationScene } from './FrontierStationScene'
import styles from './frontierStation.module.css'

export default function FrontierStationWorld({
  projection,
}: {
  projection: {
    decks: FrontierDeck[]
    nodes: ResolvedFrontierSignalNode[]
  }
}) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const state = useMemo(
    () => parseFrontierStationState(new URLSearchParams(searchParamKey)),
    [searchParamKey]
  )
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(
    state.invalidReason
  )
  const presentation = selectFrontierStationPresentation({
    compact,
    reducedMotion,
    webglUnavailable,
  })
  const activeDeck =
    projection.decks.find((deck) => deck.slug === state.deckSlug) ??
    projection.decks[0]
  const activeSignal = state.signalSlug
    ? projection.nodes.find((node) => node.entrySlug === state.signalSlug)
    : undefined

  useEffect(() => {
    const compactQuery = window.matchMedia('(max-width: 767px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setCompact(compactQuery.matches)
      setReducedMotion(motionQuery.matches)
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
    if (!state.invalidReason) {
      return
    }
    setRouteWarning(state.invalidReason)
    router.replace(
      serializeFrontierStationState({ deckSlug: state.deckSlug }),
      { scroll: false }
    )
  }, [router, state.deckSlug, state.invalidReason])

  const selectDeck = useCallback(
    (deckSlug: FrontierDeckSlug) => {
      setRouteWarning(undefined)
      router.push(serializeFrontierStationState({ deckSlug }), {
        scroll: false,
      })
    },
    [router]
  )

  const handleUnavailable = useCallback(() => {
    setWebglUnavailable(true)
  }, [])

  return (
    <main data-atlas-world="ai-research" className={styles.world}>
      <a className={styles.skipLink} href="#frontier-radar-controls">
        {language === 'zh' ? '跳过空间导航' : 'Skip spatial navigation'}
      </a>

      <header className={styles.worldHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? 'AI 研究 / 前沿信号' : 'AI Research / Frontier signals'}
          </p>
          <h1>
            {language === 'zh'
              ? '轨道观测站'
              : 'Orbital Observation Station'}
          </h1>
          <p>
            {language === 'zh'
              ? '扫描模型、算力、具身智能与研究转化之间正在形成的信号。'
              : 'Scan emerging signals across models, compute, embodied intelligence, and research translation.'}
          </p>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=ai-research">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </header>

      {routeWarning && (
        <p role="status" className={styles.worldWarning}>
          {routeWarning}
        </p>
      )}

      <div
        className={`${styles.worldBody} ${
          presentation === 'scene' ? '' : styles.radarOnly
        }`}
      >
        {presentation === 'scene' && (
          <section
            className={styles.sceneShell}
            aria-label={
              language === 'zh' ? '轨道站空间视图' : 'Orbital station spatial view'
            }
          >
            <FrontierStationScene
              activeDeckSlug={state.deckSlug}
              onSelectDeck={selectDeck}
              onUnavailable={handleUnavailable}
            />
            <div className={styles.sceneOverlay}>
              <span>{language === 'zh' ? '当前甲板' : 'Active deck'}</span>
              <strong>{text(activeDeck.title, language)}</strong>
            </div>
          </section>
        )}

        <FrontierStationFallback
          deckSlug={state.deckSlug}
          nodes={projection.nodes}
          language={language}
          recovery={presentation === 'recovery-radar'}
        />
      </div>

      {activeSignal && (
        <FrontierSignalDetail node={activeSignal} language={language} />
      )}
    </main>
  )
}

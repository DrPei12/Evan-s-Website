'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type {
  GreenhouseZone,
  ResolvedGreenhousePlant,
} from '@/lib/knowledge-worlds/developerGreenhouseData'

import { DeveloperGreenhouseFallback } from './DeveloperGreenhouseFallback'
import {
  parseDeveloperGreenhouseState,
  serializeDeveloperGreenhouseState,
  type DeveloperGreenhouseState,
} from './developerGreenhouseRouting'
import {
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
  selectDeveloperGreenhousePresentation,
} from './developerGreenhouseRuntime'
import { DeveloperGreenhouseScene } from './DeveloperGreenhouseScene'
import styles from './developerGreenhouse.module.css'
import { GreenhouseToolDetail } from './GreenhouseToolDetail'

export default function DeveloperGreenhouseWorld({
  projection,
}: {
  projection: {
    zones: GreenhouseZone[]
    plants: ResolvedGreenhousePlant[]
  }
}) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const state = useMemo(
    () => parseDeveloperGreenhouseState(new URLSearchParams(searchParamKey)),
    [searchParamKey]
  )
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(
    state.invalidReason
  )
  const presentation = selectDeveloperGreenhousePresentation({
    compact,
    reducedMotion,
    webglUnavailable,
  })
  const activeZone =
    projection.zones.find((zone) => zone.slug === state.zoneSlug) ??
    projection.zones[0]
  const activeZonePlants = projection.plants.filter(
    (plant) => plant.zoneSlug === state.zoneSlug
  )
  const activeTool = state.toolSlug
    ? activeZonePlants.find((plant) => plant.entrySlug === state.toolSlug)
    : undefined
  const activeToolId = activeTool?.id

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
    if (!state.invalidReason) return
    setRouteWarning(state.invalidReason)
    router.replace(
      serializeDeveloperGreenhouseState({ zoneSlug: state.zoneSlug }),
      { scroll: false }
    )
  }, [router, state.invalidReason, state.zoneSlug])

  const navigate = useCallback(
    (next: Pick<DeveloperGreenhouseState, 'zoneSlug' | 'toolSlug'>) => {
      setRouteWarning(undefined)
      router.push(serializeDeveloperGreenhouseState(next), { scroll: false })
    },
    [router]
  )
  const handleUnavailable = useCallback(() => setWebglUnavailable(true), [])
  const closeTool = () => {
    const triggerId = activeToolId
    router.push(
      serializeDeveloperGreenhouseState({ zoneSlug: state.zoneSlug }),
      { scroll: false }
    )
    if (triggerId) {
      window.requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(
            `[data-greenhouse-plant-id="${triggerId}"]`
          )
          ?.focus()
      })
    }
  }

  return (
    <main data-atlas-world="developer-tools" className={styles.world}>
      <a className={styles.skipLink} href="#greenhouse-zone-navigation">
        {language === 'zh' ? '跳过空间导航' : 'Skip spatial navigation'}
      </a>
      <header className={styles.greenhouseHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? '开发工具 / 成熟度生态' : 'Developer Tools / Maturity ecology'}
          </p>
          <h1>{language === 'zh' ? '人工工具温室' : 'Artificial Tool Greenhouse'}</h1>
          <p>
            {language === 'zh'
              ? '让工具的成熟度、健康度、自动化、评估与可靠性证据决定它如何生长。'
              : 'Let maturity, health, automation, evaluation, and reliability evidence determine how each tool grows.'}
          </p>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">{language === 'zh' ? '返回轨道' : 'Orbit'}</Link>
          <Link href="/knowledge/judgments?planet=developer-tools">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </header>

      {routeWarning && (
        <p role="status" className={styles.worldWarning}>{routeWarning}</p>
      )}

      <div className={styles.zoneNavigation}>
        <nav id="greenhouse-zone-navigation" className={styles.zoneNav} aria-label="Greenhouse zones">
          {projection.zones.map((zone, index) => (
            <button
              key={zone.slug}
              type="button"
              aria-current={zone.slug === state.zoneSlug ? 'page' : undefined}
              onClick={() => navigate({ zoneSlug: zone.slug })}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{text(zone.title, language)}</strong>
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.worldBody}>
        {presentation === 'scene' ? (
          <div className={styles.sceneLayout}>
            <section className={styles.scene} aria-label="Artificial greenhouse spatial view">
              <DeveloperGreenhouseScene
                activeZoneSlug={state.zoneSlug}
                plants={projection.plants}
                onSelectZone={(zoneSlug) => navigate({ zoneSlug })}
                onSelectPlant={(plant) =>
                  navigate({ zoneSlug: plant.zoneSlug, toolSlug: plant.entrySlug })
                }
                onUnavailable={handleUnavailable}
              />
              <div className={styles.sceneReadout}>
                <span>{language === 'zh' ? '当前分区' : 'Active zone'}</span>
                <strong>{text(activeZone.title, language)}</strong>
              </div>
            </section>
            <aside className={styles.scenePlantPanel}>
              <div>
                <p className={styles.eyebrow}>LIVE / SPECIMEN BED</p>
                <h2>{text(activeZone.title, language)}</h2>
              </div>
              <ul className={styles.plantGrid}>
                {activeZonePlants.map((plant) => (
                  <li key={plant.id}>
                    <button
                      type="button"
                      data-greenhouse-plant-id={plant.id}
                      className={styles.plantCard}
                      onClick={() =>
                        navigate({ zoneSlug: plant.zoneSlug, toolSlug: plant.entrySlug })
                      }
                    >
                      <span className={styles.specimenLabel}>{plant.specimen}</span>
                      <strong>{text(plant.entry.title, language)}</strong>
                      <span className={styles.plantSummaryText}>{text(plant.entry.summary, language)}</span>
                      <span className={styles.badgeRow}>
                        <i className={styles.growthBadge}>growth: {greenhouseGrowthForStatus(plant.entry.status)}</i>
                        <i className={styles.healthBadge}>health: {greenhouseHealthForStaleness(plant.entry.staleness)}</i>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        ) : (
          <DeveloperGreenhouseFallback
            activeZoneSlug={state.zoneSlug}
            plants={projection.plants}
            language={language}
            recovery={presentation === 'recovery-guide'}
          />
        )}
      </div>

      {activeTool && (
        <GreenhouseToolDetail plant={activeTool} language={language} onClose={closeTool} />
      )}
    </main>
  )
}

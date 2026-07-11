'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import {
  FRONTIER_DECKS,
  type FrontierDeckSlug,
  type ResolvedFrontierSignalNode,
} from '@/lib/knowledge-worlds/frontierStationData'

import { serializeFrontierStationState } from './frontierStationRouting'
import {
  filterFrontierSignals,
  type FrontierRadarFilters,
} from './frontierStationRuntime'
import styles from './frontierStation.module.css'

type SelectValue<T extends string> = T | 'all'

export function FrontierStationFallback({
  deckSlug,
  nodes,
  language,
  recovery,
}: {
  deckSlug: FrontierDeckSlug
  nodes: ResolvedFrontierSignalNode[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<SelectValue<
    NonNullable<FrontierRadarFilters['status']>
  >>('all')
  const [priority, setPriority] = useState<SelectValue<
    NonNullable<FrontierRadarFilters['priority']>
  >>('all')
  const [updatedAfter, setUpdatedAfter] = useState('')
  const hasFilter =
    Boolean(query.trim()) ||
    status !== 'all' ||
    priority !== 'all' ||
    Boolean(updatedAfter)
  const filtered = useMemo(
    () =>
      filterFrontierSignals(nodes, {
        deckSlug:
          deckSlug === 'docking-ring' || hasFilter ? 'all' : deckSlug,
        query,
        status,
        priority,
        updatedAfter: updatedAfter || undefined,
      }),
    [deckSlug, hasFilter, nodes, priority, query, status, updatedAfter]
  )
  const statuses = [...new Set(nodes.map((node) => node.entry.status))]
  const priorities = [
    ...new Set(
      nodes.flatMap((node) =>
        node.entry.priority ? [node.entry.priority] : []
      )
    ),
  ]

  return (
    <section
      id="frontier-radar-controls"
      className={styles.radarFallback}
      aria-labelledby="frontier-radar-title"
    >
      <div className={styles.fallbackHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? '语义导航' : 'Semantic navigation'}
          </p>
          <h2 id="frontier-radar-title">
            {language === 'zh' ? '前沿信号雷达' : 'Frontier Signal Radar'}
          </h2>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=ai-research">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </div>

      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '空间视图不可用，已切换到完整雷达模式。'
            : 'The spatial view is unavailable. Complete radar mode is active.'}
        </p>
      )}

      <nav
        className={styles.deckNav}
        aria-label={language === 'zh' ? '观测站甲板' : 'Observation decks'}
      >
        {FRONTIER_DECKS.map((deck, index) => (
          <Link
            key={deck.slug}
            aria-current={deck.slug === deckSlug ? 'page' : undefined}
            href={serializeFrontierStationState({ deckSlug: deck.slug })}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            {text(deck.title, language)}
          </Link>
        ))}
      </nav>

      <div className={styles.radarPlot}>
        <svg
          viewBox="0 0 500 500"
          role="img"
          aria-labelledby="frontier-radar-plot-title"
        >
          <title id="frontier-radar-plot-title">
            {language === 'zh'
              ? '六甲板与前沿信号的雷达图'
              : 'Radar plot of six decks and frontier signals'}
          </title>
          <circle cx="250" cy="250" r="205" className={styles.radarGrid} />
          <circle cx="250" cy="250" r="137" className={styles.radarGrid} />
          <circle cx="250" cy="250" r="69" className={styles.radarGrid} />
          <path d="M45 250H455M250 45V455" className={styles.radarAxis} />
          {FRONTIER_DECKS.map((deck) => {
            const angle = (deck.orbitAngle * Math.PI) / 180
            const x = 250 + Math.cos(angle) * 205
            const y = 250 + Math.sin(angle) * 205
            return (
              <circle
                key={deck.slug}
                cx={x}
                cy={y}
                r={deck.slug === deckSlug ? 12 : 7}
                className={
                  deck.slug === deckSlug
                    ? styles.activeDeckPoint
                    : styles.deckPoint
                }
              />
            )
          })}
          {filtered.map((node) => {
            const angle = (node.bearing * Math.PI) / 180
            const radius = 118 + node.elevation * 2
            const x = 250 + Math.cos(angle) * radius
            const y = 250 + Math.sin(angle) * radius
            return (
              <a
                key={node.id}
                href={serializeFrontierStationState({
                  deckSlug: node.deckSlug,
                  signalSlug: node.entrySlug,
                })}
                aria-label={text(node.entry.title, language)}
              >
                <circle cx={x} cy={y} r="9" className={styles.signalDot} />
              </a>
            )
          })}
        </svg>
        <div className={styles.radarReadout} aria-hidden="true">
          <span>SCAN / 360°</span>
          <strong>{String(filtered.length).padStart(2, '0')}</strong>
          <span>VISIBLE SIGNALS</span>
        </div>
      </div>

      <form
        className={styles.filterForm}
        onSubmit={(event) => event.preventDefault()}
        aria-label={language === 'zh' ? '雷达筛选器' : 'Radar filters'}
      >
        <label className={styles.searchField}>
          <span>{language === 'zh' ? '搜索' : 'Search'}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              language === 'zh' ? '标题、摘要或信号标识' : 'Title, summary, or signal'
            }
          />
        </label>
        <label>
          <span>{language === 'zh' ? '状态' : 'Status'}</span>
          <select
            value={status}
            onChange={(event) =>
              setStatus(
                event.target.value as SelectValue<
                  NonNullable<FrontierRadarFilters['status']>
                >
              )
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '优先级' : 'Priority'}</span>
          <select
            value={priority}
            onChange={(event) =>
              setPriority(
                event.target.value as SelectValue<
                  NonNullable<FrontierRadarFilters['priority']>
                >
              )
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {priorities.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '更新不早于' : 'Updated after'}</span>
          <input
            type="date"
            value={updatedAfter}
            onChange={(event) => setUpdatedAfter(event.target.value)}
          />
        </label>
      </form>

      <div className={styles.signalSummary} role="status" aria-live="polite">
        {language === 'zh'
          ? `${filtered.length} 个可见信号`
          : `${filtered.length} visible ${filtered.length === 1 ? 'signal' : 'signals'}`}
      </div>
      <ul className={styles.signalList}>
        {filtered.map((node) => (
          <li key={node.id}>
            <Link
              data-frontier-signal-id={node.id}
              href={serializeFrontierStationState({
                deckSlug: node.deckSlug,
                signalSlug: node.entrySlug,
              })}
            >
              <span className={styles.signalMeta}>
                BRG {String(node.bearing).padStart(3, '0')}° ·{' '}
                {node.entry.status}
              </span>
              <strong>{text(node.entry.title, language)}</strong>
              <span>{text(node.entry.summary, language)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <p className={styles.emptyState}>
          {language === 'zh'
            ? '当前甲板没有匹配信号。可切换甲板或调整筛选条件。'
            : 'No signals match this deck. Switch decks or adjust the radar filters.'}
        </p>
      )}
    </section>
  )
}

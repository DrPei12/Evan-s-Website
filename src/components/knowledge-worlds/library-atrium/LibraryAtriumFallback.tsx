'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import {
  ATRIUM_STOPS,
  type AtriumNode,
  type AtriumStopSlug,
  type ResolvedAtriumNode,
} from '@/lib/knowledge-worlds/libraryAtriumData'
import type {
  AtlasSourceType,
  AtlasStatus,
} from '@/lib/knowledgeAtlasTypes'

import { serializeLibraryAtriumState } from './libraryAtriumRouting'
import {
  filterLibraryAtriumNodes,
  type LibraryCatalogFilters,
} from './libraryAtriumRuntime'
import styles from './libraryAtrium.module.css'

type SelectValue<T extends string> = T | 'all'

export function LibraryAtriumFallback({
  activeStopSlug,
  nodes,
  language,
  recovery,
}: {
  activeStopSlug: AtriumStopSlug
  nodes: ResolvedAtriumNode[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<SelectValue<AtlasStatus>>('all')
  const [sourceType, setSourceType] =
    useState<SelectValue<AtlasSourceType>>('all')
  const [form, setForm] =
    useState<SelectValue<AtriumNode['form']>>('all')
  const [reviewState, setReviewState] =
    useState<LibraryCatalogFilters['reviewState']>('all')
  const hasCategoryFilter =
    Boolean(query.trim()) ||
    status !== 'all' ||
    sourceType !== 'all' ||
    form !== 'all' ||
    reviewState !== 'all'
  const asOf = new Date().toISOString().slice(0, 10)
  const filtered = useMemo(
    () =>
      filterLibraryAtriumNodes(nodes, {
        query,
        stopSlug: hasCategoryFilter ? 'all' : activeStopSlug,
        status,
        sourceType,
        form,
        reviewState,
        asOf,
      }),
    [
      activeStopSlug,
      asOf,
      form,
      hasCategoryFilter,
      nodes,
      query,
      reviewState,
      sourceType,
      status,
    ]
  )
  const statuses = [...new Set(nodes.map((node) => node.entry.status))]
  const sourceTypes = [
    ...new Set(
      nodes.flatMap((node) =>
        node.entry.sourceLinks.map((source) => source.sourceType)
      )
    ),
  ]
  const forms = [...new Set(nodes.map((node) => node.form))]

  return (
    <section
      id="library-catalog"
      className={styles.floorPlan}
      aria-labelledby="library-floor-plan-title"
    >
      <div className={styles.fallbackHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? '效率入口' : 'Efficiency entrance'}
          </p>
          <h2 id="library-floor-plan-title">
            {language === 'zh' ? '图书馆平面图' : 'Library Floor Plan'}
          </h2>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=rag">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </div>

      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '空间图书馆不可用，已切换到完整目录模式。'
            : 'The spatial library is unavailable. The complete catalog is active.'}
        </p>
      )}

      <nav
        id="library-stop-navigation"
        className={styles.stopNav}
        aria-label={language === 'zh' ? '图书馆站点' : 'Library stops'}
      >
        {ATRIUM_STOPS.map((stop) => (
          <Link
            key={stop.slug}
            href={serializeLibraryAtriumState({ stopSlug: stop.slug })}
            aria-current={stop.slug === activeStopSlug ? 'location' : undefined}
          >
            <span>{String(stop.order + 1).padStart(2, '0')}</span>
            {text(stop.title, language)}
          </Link>
        ))}
      </nav>

      <svg
        className={styles.floorPlanSvg}
        viewBox="0 0 720 220"
        role="img"
        aria-labelledby="library-floor-plan-svg-title"
      >
        <title id="library-floor-plan-svg-title">
          {language === 'zh'
            ? '六站图书馆平面图'
            : 'Six-stop Library Atrium floor plan'}
        </title>
        <path d="M52 110H668" className={styles.floorPlanRoute} />
        {ATRIUM_STOPS.map((stop, index) => {
          const x = 72 + index * 115
          const active = stop.slug === activeStopSlug
          return (
            <a
              key={stop.slug}
              href={serializeLibraryAtriumState({ stopSlug: stop.slug })}
              aria-label={text(stop.title, language)}
            >
              <rect
                x={x - 42}
                y={55 + (index % 2) * 50}
                width="84"
                height="66"
                rx="10"
                className={active ? styles.floorPlanRoomActive : styles.floorPlanRoom}
              />
              <text x={x} y={94 + (index % 2) * 50} textAnchor="middle">
                {String(index + 1).padStart(2, '0')}
              </text>
            </a>
          )
        })}
      </svg>

      <form
        className={styles.catalogFilters}
        onSubmit={(event) => event.preventDefault()}
        aria-label={language === 'zh' ? '目录过滤器' : 'Catalog filters'}
      >
        <label className={styles.searchField}>
          <span>{language === 'zh' ? '检索' : 'Search'}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={language === 'zh' ? '标题、摘要或来源' : 'Title, summary, or source'}
          />
        </label>
        <label>
          <span>{language === 'zh' ? '状态' : 'Status'}</span>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as SelectValue<AtlasStatus>)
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
          <span>{language === 'zh' ? '来源类型' : 'Source type'}</span>
          <select
            value={sourceType}
            onChange={(event) =>
              setSourceType(event.target.value as SelectValue<AtlasSourceType>)
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {sourceTypes.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '证据形态' : 'Evidence form'}</span>
          <select
            value={form}
            onChange={(event) =>
              setForm(event.target.value as SelectValue<AtriumNode['form']>)
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {forms.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '复核状态' : 'Review state'}</span>
          <select
            value={reviewState}
            onChange={(event) =>
              setReviewState(
                event.target.value as LibraryCatalogFilters['reviewState']
              )
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            <option value="reviewed">{language === 'zh' ? '已复核' : 'Reviewed'}</option>
            <option value="unreviewed">{language === 'zh' ? '未复核' : 'Unreviewed'}</option>
            <option value="due">{language === 'zh' ? '到期' : 'Due'}</option>
          </select>
        </label>
      </form>

      <div className={styles.catalogSummary} role="status" aria-live="polite">
        {language === 'zh'
          ? `${filtered.length} 个目录节点`
          : `${filtered.length} catalog ${filtered.length === 1 ? 'node' : 'nodes'}`}
      </div>
      <ul className={styles.nodeList}>
        {filtered.map((node) => (
          <li key={node.id}>
            <Link
              data-library-node-id={node.id}
              href={serializeLibraryAtriumState({
                stopSlug: node.stopSlug,
                nodeSlug: node.entrySlug,
              })}
            >
              <span className={styles.nodeMeta}>
                {node.form.replaceAll('-', ' ')} · {node.entry.status}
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
            ? '没有符合当前过滤条件的节点。'
            : 'No nodes match the current catalog filters.'}
        </p>
      )}
    </section>
  )
}

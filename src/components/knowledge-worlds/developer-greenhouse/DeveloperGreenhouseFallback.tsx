'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import {
  GREENHOUSE_ZONES,
  type GreenhouseZoneSlug,
  type ResolvedGreenhousePlant,
} from '@/lib/knowledge-worlds/developerGreenhouseData'
import type { AtlasEntryType, AtlasStatus } from '@/lib/knowledgeAtlasTypes'

import { serializeDeveloperGreenhouseState } from './developerGreenhouseRouting'
import {
  filterGreenhousePlants,
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
  type GreenhouseGrowth,
  type GreenhouseHealth,
} from './developerGreenhouseRuntime'
import styles from './developerGreenhouse.module.css'

type SelectValue<T extends string> = T | 'all'

export function DeveloperGreenhouseFallback({
  activeZoneSlug,
  plants,
  language,
  recovery,
}: {
  activeZoneSlug: GreenhouseZoneSlug
  plants: ResolvedGreenhousePlant[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [growth, setGrowth] =
    useState<SelectValue<GreenhouseGrowth>>('all')
  const [health, setHealth] =
    useState<SelectValue<GreenhouseHealth>>('all')
  const [entryType, setEntryType] =
    useState<SelectValue<AtlasEntryType>>('all')
  const [status, setStatus] = useState<SelectValue<AtlasStatus>>('all')
  const [projectEvidence, setProjectEvidence] = useState<
    'all' | 'yes' | 'no'
  >('all')
  const hasFilter =
    Boolean(query.trim()) ||
    growth !== 'all' ||
    health !== 'all' ||
    entryType !== 'all' ||
    status !== 'all' ||
    projectEvidence !== 'all'
  const hasProjectEvidence =
    projectEvidence === 'all' ? 'all' : projectEvidence === 'yes'
  const filtered = useMemo(
    () =>
      filterGreenhousePlants(plants, {
        query,
        zoneSlug: hasFilter ? 'all' : activeZoneSlug,
        growth,
        health,
        entryType,
        status,
        hasProjectEvidence,
      }),
    [
      activeZoneSlug,
      entryType,
      growth,
      hasFilter,
      hasProjectEvidence,
      health,
      plants,
      query,
      status,
    ]
  )
  const entryTypes = [...new Set(plants.map((plant) => plant.entry.type))]
  const statuses = [...new Set(plants.map((plant) => plant.entry.status))]

  return (
    <section
      id="greenhouse-field-guide"
      className={styles.fieldGuide}
      aria-labelledby="greenhouse-field-guide-title"
    >
      <div className={styles.guideHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? '语义标本册' : 'Semantic specimen index'}
          </p>
          <h2 id="greenhouse-field-guide-title">
            {language === 'zh' ? '开发工具田野指南' : 'Developer Tool Field Guide'}
          </h2>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=developer-tools">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </div>

      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '空间温室不可用，完整田野指南已接管导航。'
            : 'The spatial greenhouse is unavailable. The complete field guide is active.'}
        </p>
      )}

      <nav
        className={styles.zoneNav}
        aria-label={language === 'zh' ? '温室分区' : 'Greenhouse zones'}
      >
        {GREENHOUSE_ZONES.map((zone, index) => (
          <Link
            key={zone.slug}
            href={serializeDeveloperGreenhouseState({ zoneSlug: zone.slug })}
            aria-current={zone.slug === activeZoneSlug ? 'page' : undefined}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{text(zone.title, language)}</strong>
          </Link>
        ))}
      </nav>

      <form
        className={styles.filterForm}
        onSubmit={(event) => event.preventDefault()}
        aria-label={language === 'zh' ? '标本筛选器' : 'Specimen filters'}
      >
        <label className={styles.searchField}>
          <span>{language === 'zh' ? '搜索' : 'Search'}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={language === 'zh' ? '工具、证据或摘要' : 'Tool, evidence, or summary'}
          />
        </label>
        <label>
          <span>{language === 'zh' ? '生长阶段' : 'Growth'}</span>
          <select
            value={growth}
            onChange={(event) =>
              setGrowth(event.target.value as SelectValue<GreenhouseGrowth>)
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {(['seed', 'graft', 'growing', 'canopy', 'stressed'] as const).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              )
            )}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '健康状态' : 'Health'}</span>
          <select
            value={health}
            onChange={(event) =>
              setHealth(event.target.value as SelectValue<GreenhouseHealth>)
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {(['healthy', 'inspect', 'stressed', 'dormant'] as const).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              )
            )}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '任务类型' : 'Entry type'}</span>
          <select
            value={entryType}
            onChange={(event) =>
              setEntryType(event.target.value as SelectValue<AtlasEntryType>)
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {entryTypes.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '可靠性状态' : 'Canonical status'}</span>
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
          <span>{language === 'zh' ? '项目证据' : 'Project evidence'}</span>
          <select
            value={projectEvidence}
            onChange={(event) =>
              setProjectEvidence(event.target.value as 'all' | 'yes' | 'no')
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            <option value="yes">{language === 'zh' ? '有' : 'Present'}</option>
            <option value="no">{language === 'zh' ? '无' : 'Absent'}</option>
          </select>
        </label>
      </form>

      <div className={styles.plantSummary} role="status" aria-live="polite">
        {language === 'zh'
          ? `${filtered.length} 个标本`
          : `${filtered.length} ${filtered.length === 1 ? 'specimen' : 'specimens'}`}
      </div>
      <ul className={styles.plantGrid}>
        {filtered.map((plant) => {
          const growthLabel = greenhouseGrowthForStatus(plant.entry.status)
          const healthLabel = greenhouseHealthForStaleness(
            plant.entry.staleness
          )
          return (
            <li key={plant.id}>
              <Link
                data-greenhouse-plant-id={plant.id}
                className={styles.plantCard}
                href={serializeDeveloperGreenhouseState({
                  zoneSlug: plant.zoneSlug,
                  toolSlug: plant.entrySlug,
                })}
                scroll={false}
              >
                <span className={styles.specimenLabel}>{plant.specimen}</span>
                <strong>{text(plant.entry.title, language)}</strong>
                <span className={styles.plantSummaryText}>
                  {text(plant.entry.summary, language)}
                </span>
                <span className={styles.badgeRow}>
                  <i className={styles.growthBadge}>growth: {growthLabel}</i>
                  <i className={styles.healthBadge}>health: {healthLabel}</i>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      {filtered.length === 0 && (
        <p className={styles.emptyState}>
          {language === 'zh' ? '没有匹配条件的工具标本。' : 'No tool specimens match these filters.'}
        </p>
      )}
    </section>
  )
}

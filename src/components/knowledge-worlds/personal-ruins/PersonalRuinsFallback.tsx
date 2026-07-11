'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { formatAtlasDate, text } from '@/components/knowledge-atlas/atlasClientUtils'
import {
  PERSONAL_DEPTHS,
  type PersonalDepthSlug,
  type PersonalMemoryNode,
  type ResolvedPersonalMemoryNode,
} from '@/lib/knowledge-worlds/personalRuinsData'
import type { AtlasEntryType, AtlasStatus } from '@/lib/knowledgeAtlasTypes'

import { serializePersonalRuinsState } from './personalRuinsRouting'
import { filterPersonalMemories } from './personalRuinsRuntime'
import styles from './personalRuins.module.css'

type SelectValue<T extends string> = T | 'all'

export function PersonalRuinsFallback({
  activeDepthSlug,
  memories,
  language,
  recovery,
}: {
  activeDepthSlug: PersonalDepthSlug
  memories: ResolvedPersonalMemoryNode[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<SelectValue<PersonalMemoryNode['form']>>('all')
  const [entryType, setEntryType] = useState<SelectValue<AtlasEntryType>>('all')
  const [status, setStatus] = useState<SelectValue<AtlasStatus>>('all')
  const [revisionState, setRevisionState] = useState<'all' | 'revised' | 'unrevised'>('all')
  const [createdBefore, setCreatedBefore] = useState('')
  const [updatedAfter, setUpdatedAfter] = useState('')
  const hasFilter = Boolean(
    query.trim() ||
    createdBefore ||
    updatedAfter ||
    form !== 'all' ||
    entryType !== 'all' ||
    status !== 'all' ||
    revisionState !== 'all'
  )
  const filtered = useMemo(
    () => filterPersonalMemories(memories, {
      query,
      depthSlug: hasFilter ? 'all' : activeDepthSlug,
      form,
      entryType,
      status,
      revisionState,
      createdBefore: createdBefore || undefined,
      updatedAfter: updatedAfter || undefined,
    }),
    [activeDepthSlug, createdBefore, entryType, form, hasFilter, memories, query, revisionState, status, updatedAfter]
  )
  const forms = [...new Set(memories.map((memory) => memory.form))]
  const entryTypes = [...new Set(memories.map((memory) => memory.entry.type))]
  const statuses = [...new Set(memories.map((memory) => memory.entry.status))]

  return (
    <section id="personal-sonar-index" className={styles.sonarIndex} aria-labelledby="personal-sonar-title">
      <div className={styles.sonarHeader}>
        <div>
          <p className={styles.eyebrow}>{language === 'zh' ? '语义回声目录' : 'Semantic echo directory'}</p>
          <h2 id="personal-sonar-title">{language === 'zh' ? '个人声呐索引' : 'Personal Sonar Index'}</h2>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">{language === 'zh' ? '返回轨道' : 'Orbit'}</Link>
          <Link href="/knowledge/judgments?planet=personal-systems">{language === 'zh' ? '判断地图' : 'Judgment Map'}</Link>
        </div>
      </div>

      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '水下遗迹的空间视图不可用，完整声呐索引已接管导航。'
            : 'The spatial ruins are unavailable. The complete sonar index is active.'}
        </p>
      )}

      <div className={styles.depthGauge} aria-label={language === 'zh' ? '0 至 150 米深度计' : 'Depth gauge from 0 to 150 meters'}>
        <span>0m</span><i aria-hidden="true" /><span>150m</span>
      </div>
      <nav className={styles.depthNav} aria-label={language === 'zh' ? '遗迹深度' : 'Ruins depths'}>
        {PERSONAL_DEPTHS.map((depth, index) => (
          <Link
            key={depth.slug}
            href={serializePersonalRuinsState({ depthSlug: depth.slug })}
            aria-current={depth.slug === activeDepthSlug ? 'page' : undefined}
          >
            <span>{String(index + 1).padStart(2, '0')} / {depth.meters}m</span>
            <strong>{text(depth.title, language)}</strong>
          </Link>
        ))}
      </nav>

      <form className={styles.filterForm} onSubmit={(event) => event.preventDefault()} aria-label={language === 'zh' ? '声呐筛选器' : 'Sonar filters'}>
        <label className={styles.searchField}>
          <span>{language === 'zh' ? '搜索回声' : 'Search echoes'}</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={language === 'zh' ? '想法、学习或记忆' : 'Idea, learning, or memory'} />
        </label>
        <label><span>{language === 'zh' ? '记忆形态' : 'Memory form'}</span><select value={form} onChange={(event) => setForm(event.target.value as SelectValue<PersonalMemoryNode['form']>)}><option value="all">All</option>{forms.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>{language === 'zh' ? '输出类型' : 'Output type'}</span><select value={entryType} onChange={(event) => setEntryType(event.target.value as SelectValue<AtlasEntryType>)}><option value="all">All</option>{entryTypes.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>{language === 'zh' ? '可靠性状态' : 'Canonical status'}</span><select value={status} onChange={(event) => setStatus(event.target.value as SelectValue<AtlasStatus>)}><option value="all">All</option>{statuses.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>{language === 'zh' ? '修订状态' : 'Revision'}</span><select value={revisionState} onChange={(event) => setRevisionState(event.target.value as typeof revisionState)}><option value="all">All</option><option value="revised">Revised</option><option value="unrevised">Unrevised</option></select></label>
        <label><span>{language === 'zh' ? '创建早于' : 'Created before'}</span><input type="date" value={createdBefore} onChange={(event) => setCreatedBefore(event.target.value)} /></label>
        <label><span>{language === 'zh' ? '更新晚于' : 'Updated after'}</span><input type="date" value={updatedAfter} onChange={(event) => setUpdatedAfter(event.target.value)} /></label>
      </form>

      <div className={styles.echoSummary} role="status" aria-live="polite">
        {language === 'zh' ? `${filtered.length} 个回声` : `${filtered.length} ${filtered.length === 1 ? 'echo' : 'echoes'}`}
      </div>
      <ul className={styles.echoList}>
        {filtered.map((memory) => {
          const depth = PERSONAL_DEPTHS.find((candidate) => candidate.slug === memory.depthSlug)
          return (
            <li key={memory.id}>
              <Link
                data-personal-memory-id={memory.id}
                href={serializePersonalRuinsState({ depthSlug: memory.depthSlug, memorySlug: memory.entrySlug })}
                scroll={false}
              >
                <span>{depth?.meters ?? 0}m · {memory.form}</span>
                <strong>{text(memory.entry.title, language)}</strong>
                <p>{text(memory.entry.summary, language)}</p>
                <dl>
                  <div><dt>Status</dt><dd>{memory.entry.status}</dd></div>
                  <div><dt>Created</dt><dd>{formatAtlasDate(memory.entry.createdAt, language)}</dd></div>
                  <div><dt>Updated</dt><dd>{formatAtlasDate(memory.entry.lastUpdated, language)}</dd></div>
                </dl>
              </Link>
            </li>
          )
        })}
      </ul>
      {filtered.length === 0 && <p className={styles.emptyState}>{language === 'zh' ? '当前频段没有匹配回声。' : 'No memory echoes match this frequency.'}</p>}
    </section>
  )
}


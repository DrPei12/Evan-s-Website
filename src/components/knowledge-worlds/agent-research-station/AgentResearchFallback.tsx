'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import {
  AGENT_LABS,
  type AgentLabSlug,
  type AgentTraceNode,
  type ResolvedAgentTraceNode,
} from '@/lib/knowledge-worlds/agentResearchData'
import type { AtlasStatus } from '@/lib/knowledgeAtlasTypes'

import { serializeAgentResearchState } from './agentResearchRouting'
import { filterAgentResearchNodes } from './agentResearchRuntime'
import styles from './agentResearch.module.css'

type LabFilter = 'active' | 'all' | AgentLabSlug
type SelectValue<T extends string> = T | 'all'

export function AgentResearchFallback({
  activeLabSlug,
  nodes,
  language,
  recovery,
}: {
  activeLabSlug: AgentLabSlug
  nodes: ResolvedAgentTraceNode[]
  language: 'en' | 'zh'
  recovery: boolean
}) {
  const [query, setQuery] = useState('')
  const [labFilter, setLabFilter] = useState<LabFilter>('active')
  const [rig, setRig] = useState<SelectValue<AgentTraceNode['rig']>>('all')
  const [status, setStatus] = useState<SelectValue<AtlasStatus>>('all')
  const hasCategoryFilter =
    Boolean(query.trim()) ||
    labFilter !== 'active' ||
    rig !== 'all' ||
    status !== 'all'
  const effectiveLab =
    labFilter === 'active'
      ? hasCategoryFilter
        ? 'all'
        : activeLabSlug
      : labFilter
  const filtered = useMemo(
    () =>
      filterAgentResearchNodes(nodes, {
        query,
        labSlug: effectiveLab,
        rig,
        status,
      }),
    [effectiveLab, nodes, query, rig, status]
  )
  const rigs = [...new Set(nodes.map((node) => node.rig))]
  const statuses = [...new Set(nodes.map((node) => node.entry.status))]

  return (
    <section
      id="agent-research-terminal"
      className={styles.terminal}
      aria-labelledby="agent-terminal-title"
    >
      <div className={styles.terminalHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? '语义控制台' : 'Semantic console'}
          </p>
          <h2 id="agent-terminal-title">
            {language === 'zh' ? '智能体研究终端' : 'Agent Research Terminal'}
          </h2>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=ai-agents">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </div>

      {recovery && (
        <p role="status" className={styles.recovery}>
          {language === 'zh'
            ? '实验室空间视图不可用，完整研究终端已接管导航。'
            : 'The laboratory scene is unavailable. The complete research terminal is active.'}
        </p>
      )}

      <nav
        className={styles.labGrid}
        aria-label={language === 'zh' ? '研究实验室' : 'Research laboratories'}
      >
        {AGENT_LABS.map((lab, index) => (
          <Link
            key={lab.slug}
            href={serializeAgentResearchState({ labSlug: lab.slug })}
            aria-current={lab.slug === activeLabSlug ? 'page' : undefined}
          >
            <span>LAB-{String(index + 1).padStart(2, '0')}</span>
            <strong>{text(lab.title, language)}</strong>
          </Link>
        ))}
      </nav>

      <div className={styles.terminalPrompt} aria-hidden="true">
        <span>atlas://agents/{activeLabSlug}</span>
        <strong>trace --inspect</strong>
        <i />
      </div>

      <form
        className={styles.filterForm}
        onSubmit={(event) => event.preventDefault()}
        aria-label={language === 'zh' ? '研究终端筛选器' : 'Research terminal filters'}
      >
        <label className={styles.searchField}>
          <span>{language === 'zh' ? '搜索' : 'Search'}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={language === 'zh' ? '追踪、摘要或装置' : 'Trace, summary, or rig'}
          />
        </label>
        <label>
          <span>{language === 'zh' ? '实验室' : 'Laboratory'}</span>
          <select
            value={labFilter}
            onChange={(event) => setLabFilter(event.target.value as LabFilter)}
          >
            <option value="active">
              {language === 'zh' ? '当前实验室' : 'Active lab'}
            </option>
            <option value="all">{language === 'zh' ? '全部实验室' : 'All labs'}</option>
            {AGENT_LABS.map((lab) => (
              <option key={lab.slug} value={lab.slug}>
                {text(lab.title, language)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{language === 'zh' ? '装置 / 失效模式' : 'Rig / failure mode'}</span>
          <select
            value={rig}
            onChange={(event) =>
              setRig(
                event.target.value as SelectValue<AgentTraceNode['rig']>
              )
            }
          >
            <option value="all">{language === 'zh' ? '全部' : 'All'}</option>
            {rigs.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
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
      </form>

      <div className={styles.traceSummary} role="status" aria-live="polite">
        {language === 'zh'
          ? `${filtered.length} 条追踪记录`
          : `${filtered.length} ${filtered.length === 1 ? 'trace' : 'traces'} online`}
      </div>
      <ul className={styles.traceList}>
        {filtered.map((node) => (
          <li key={node.id}>
            <Link
              data-agent-trace-id={node.id}
              href={serializeAgentResearchState({
                labSlug: node.labSlug,
                traceSlug: node.entrySlug,
              })}
              scroll={false}
            >
              <span className={styles.traceMeta}>
                {node.rig} · {node.entry.status}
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
            ? '没有匹配当前终端条件的追踪。'
            : 'No traces match the current terminal filters.'}
        </p>
      )}
    </section>
  )
}

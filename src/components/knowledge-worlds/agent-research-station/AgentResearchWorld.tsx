'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type {
  AgentLab,
  ResolvedAgentTraceNode,
} from '@/lib/knowledge-worlds/agentResearchData'

import { AgentResearchFallback } from './AgentResearchFallback'
import {
  parseAgentResearchState,
  serializeAgentResearchState,
  type AgentResearchState,
} from './agentResearchRouting'
import { selectAgentResearchPresentation } from './agentResearchRuntime'
import { AgentResearchScene } from './AgentResearchScene'
import styles from './agentResearch.module.css'
import { AgentTraceDetail } from './AgentTraceDetail'

export default function AgentResearchWorld({
  projection,
}: {
  projection: {
    labs: AgentLab[]
    nodes: ResolvedAgentTraceNode[]
  }
}) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const state = useMemo(
    () => parseAgentResearchState(new URLSearchParams(searchParamKey)),
    [searchParamKey]
  )
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(
    state.invalidReason
  )
  const presentation = selectAgentResearchPresentation({
    compact,
    reducedMotion,
    webglUnavailable,
  })
  const activeLab =
    projection.labs.find((lab) => lab.slug === state.labSlug) ??
    projection.labs[0]
  const activeLabNodes = projection.nodes.filter(
    (node) => node.labSlug === state.labSlug
  )
  const activeTrace = state.traceSlug
    ? activeLabNodes.find((node) => node.entrySlug === state.traceSlug)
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
    router.replace(serializeAgentResearchState({ labSlug: state.labSlug }), {
      scroll: false,
    })
  }, [router, state.invalidReason, state.labSlug])

  const navigate = useCallback(
    (next: Pick<AgentResearchState, 'labSlug' | 'traceSlug'>) => {
      setRouteWarning(undefined)
      router.push(serializeAgentResearchState(next), { scroll: false })
    },
    [router]
  )
  const handleUnavailable = useCallback(() => {
    setWebglUnavailable(true)
  }, [])

  return (
    <main data-atlas-world="ai-agents" className={styles.world}>
      <a className={styles.skipLink} href="#agent-lab-navigation">
        {language === 'zh' ? '跳过空间导航' : 'Skip spatial navigation'}
      </a>

      <header className={styles.stationHeader}>
        <div>
          <p className={styles.eyebrow}>
            {language === 'zh' ? 'AI 智能体 / 运行追踪' : 'AI Agents / Operational traces'}
          </p>
          <h1>
            {language === 'zh' ? '智能体研究站' : 'Agent Research Station'}
          </h1>
          <p>
            {language === 'zh'
              ? '检查架构、记忆、工具调用、多智能体协作与现场修复的真实运行边界。'
              : 'Inspect architecture, memory, tool calls, multi-agent coordination, and field repair boundaries.'}
          </p>
        </div>
        <div className={styles.utilityLinks}>
          <Link href="/knowledge">
            {language === 'zh' ? '返回轨道' : 'Orbit'}
          </Link>
          <Link href="/knowledge/judgments?planet=ai-agents">
            {language === 'zh' ? '判断地图' : 'Judgment Map'}
          </Link>
        </div>
      </header>

      {routeWarning && (
        <p role="status" className={styles.worldWarning}>
          {routeWarning}
        </p>
      )}

      <div className={styles.labNavigation}>
        <nav
          id="agent-lab-navigation"
          className={styles.labGrid}
          aria-label={language === 'zh' ? '研究实验室' : 'Research laboratories'}
        >
          {projection.labs.map((lab, index) => (
            <button
              key={lab.slug}
              type="button"
              aria-current={lab.slug === state.labSlug ? 'page' : undefined}
              onClick={() => navigate({ labSlug: lab.slug })}
            >
              <span>LAB-{String(index + 1).padStart(2, '0')}</span>
              <strong>{text(lab.title, language)}</strong>
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.worldBody}>
        {presentation === 'scene' ? (
          <div className={styles.sceneLayout}>
            <section
              className={styles.scene}
              aria-label={
                language === 'zh' ? '智能体实验室空间视图' : 'Agent laboratory spatial view'
              }
            >
              <AgentResearchScene
                activeLabSlug={state.labSlug}
                onSelectLab={(labSlug) => navigate({ labSlug })}
                onUnavailable={handleUnavailable}
              />
              <div className={styles.sceneReadout}>
                <span>{language === 'zh' ? '当前实验室' : 'Active laboratory'}</span>
                <strong>{text(activeLab.title, language)}</strong>
              </div>
            </section>

            <aside className={styles.sceneTracePanel}>
              <div>
                <p className={styles.eyebrow}>LIVE / TRACE CHANNEL</p>
                <h2>{text(activeLab.title, language)}</h2>
              </div>
              <ul className={styles.traceList}>
                {activeLabNodes.map((node) => (
                  <li key={node.id}>
                    <button
                      type="button"
                      data-agent-trace-id={node.id}
                      onClick={() =>
                        navigate({
                          labSlug: node.labSlug,
                          traceSlug: node.entrySlug,
                        })
                      }
                    >
                      <span className={styles.traceMeta}>
                        {node.rig} · {node.entry.status}
                      </span>
                      <strong>{text(node.entry.title, language)}</strong>
                      <span>{text(node.entry.summary, language)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        ) : (
          <AgentResearchFallback
            activeLabSlug={state.labSlug}
            nodes={projection.nodes}
            language={language}
            recovery={presentation === 'recovery'}
          />
        )}
      </div>

      {activeTrace && (
        <AgentTraceDetail node={activeTrace} language={language} />
      )}
    </main>
  )
}

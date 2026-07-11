'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import {
  formatAtlasDate,
  text,
} from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedAgentTraceNode } from '@/lib/knowledge-worlds/agentResearchData'

import { serializeAgentResearchState } from './agentResearchRouting'
import styles from './agentResearch.module.css'

export function AgentTraceDetail({
  node,
  language,
}: {
  node: ResolvedAgentTraceNode
  language: 'en' | 'zh'
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { entry } = node

  useEffect(() => {
    headingRef.current?.focus()
    const triggerId = node.id
    return () => {
      window.requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(`[data-agent-trace-id="${triggerId}"]`)
          ?.focus()
      })
    }
  }, [node.id])

  return (
    <article
      className={styles.detail}
      aria-labelledby="agent-trace-detail-title"
    >
      <div className={styles.detailHeader}>
        <div>
          <p className={styles.eyebrow}>
            {node.rig} / {entry.status}
          </p>
          <h2 ref={headingRef} id="agent-trace-detail-title" tabIndex={-1}>
            {text(entry.title, language)}
          </h2>
        </div>
        <Link
          href={serializeAgentResearchState({ labSlug: node.labSlug })}
          scroll={false}
        >
          {language === 'zh' ? '关闭' : 'Close'}
        </Link>
      </div>

      <p className={styles.detailSummary}>{text(entry.summary, language)}</p>
      {entry.judgment && (
        <blockquote>{text(entry.judgment, language)}</blockquote>
      )}

      <dl className={styles.detailFacts}>
        <div>
          <dt>{language === 'zh' ? '状态' : 'Status'}</dt>
          <dd>{entry.status}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '最后更新' : 'Last updated'}</dt>
          <dd>{formatAtlasDate(entry.lastUpdated, language)}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '新鲜度' : 'Staleness'}</dt>
          <dd>{entry.staleness}</dd>
        </div>
      </dl>

      {entry.sourceLinks.length > 0 && (
        <section className={styles.detailSection}>
          <h3>{language === 'zh' ? '直接来源' : 'Direct sources'}</h3>
          <ul>
            {entry.sourceLinks.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title} · {source.sourceType}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {entry.relatedPostSlugs.length > 0 && (
        <section className={styles.detailSection}>
          <h3>{language === 'zh' ? '相关文章' : 'Related posts'}</h3>
          <ul>
            {entry.relatedPostSlugs.map((slug) => (
              <li key={slug}>
                <Link href={`/blog/${slug}`}>{slug.replaceAll('-', ' ')}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {entry.relatedProjectSlugs.length > 0 && (
        <section className={styles.detailSection}>
          <h3>{language === 'zh' ? '项目证据' : 'Project evidence'}</h3>
          <ul>
            {entry.relatedProjectSlugs.map((slug) => (
              <li key={slug}>
                <Link href={`/projects/${slug}`}>
                  {slug.replaceAll('-', ' ')}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

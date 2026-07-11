import Link from 'next/link'

import {
  formatAtlasDate,
  text,
} from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedFrontierSignalNode } from '@/lib/knowledge-worlds/frontierStationData'

import { serializeFrontierStationState } from './frontierStationRouting'
import styles from './frontierStation.module.css'

export function FrontierSignalDetail({
  node,
  language,
}: {
  node: ResolvedFrontierSignalNode
  language: 'en' | 'zh'
}) {
  const { entry } = node

  return (
    <article
      className={styles.detail}
      tabIndex={-1}
      aria-labelledby="frontier-signal-detail-title"
    >
      <div className={styles.detailHeader}>
        <div>
          <p className={styles.eyebrow}>
            BRG {String(node.bearing).padStart(3, '0')}° / EL {node.elevation}°
          </p>
          <h2 id="frontier-signal-detail-title">
            {text(entry.title, language)}
          </h2>
        </div>
        <Link
          href={serializeFrontierStationState({ deckSlug: node.deckSlug })}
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
          <dt>{language === 'zh' ? '更新' : 'Updated'}</dt>
          <dd>{formatAtlasDate(entry.lastUpdated, language)}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '优先级' : 'Priority'}</dt>
          <dd>{entry.priority ?? (language === 'zh' ? '未分级' : 'Unranked')}</dd>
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

      {entry.revisionNotes && entry.revisionNotes.length > 0 && (
        <section className={styles.detailSection}>
          <h3>{language === 'zh' ? '修订轨迹' : 'Revision history'}</h3>
          <ol>
            {entry.revisionNotes.map((revision) => (
              <li key={`${revision.date}-${revision.summary.en}`}>
                <time dateTime={revision.date}>
                  {formatAtlasDate(revision.date, language)}
                </time>{' '}
                — {text(revision.summary, language)}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  )
}

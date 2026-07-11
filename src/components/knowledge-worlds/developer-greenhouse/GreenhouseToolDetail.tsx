'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import {
  formatAtlasDate,
  text,
} from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedGreenhousePlant } from '@/lib/knowledge-worlds/developerGreenhouseData'

import {
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
} from './developerGreenhouseRuntime'
import styles from './developerGreenhouse.module.css'

export function GreenhouseToolDetail({
  plant,
  language,
  onClose,
}: {
  plant: ResolvedGreenhousePlant
  language: 'en' | 'zh'
  onClose: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const onCloseRef = useRef(onClose)
  const { entry } = plant

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    headingRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [plant.id])

  return (
    <article className={styles.detail} aria-labelledby="greenhouse-tool-title">
      <div className={styles.detailHeader}>
        <div>
          <p className={styles.eyebrow}>{plant.specimen} / tool specimen</p>
          <h2 ref={headingRef} id="greenhouse-tool-title" tabIndex={-1}>
            {text(entry.title, language)}
          </h2>
        </div>
        <button type="button" onClick={onClose}>
          {language === 'zh' ? '关闭' : 'Close'}
        </button>
      </div>

      <p className={styles.detailSummary}>{text(entry.summary, language)}</p>
      {entry.judgment && (
        <blockquote>{text(entry.judgment, language)}</blockquote>
      )}
      <dl className={styles.detailFacts}>
        <div>
          <dt>{language === 'zh' ? '生长' : 'Growth'}</dt>
          <dd>{greenhouseGrowthForStatus(entry.status)}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '健康' : 'Health'}</dt>
          <dd>{greenhouseHealthForStaleness(entry.staleness)}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '状态' : 'Status'}</dt>
          <dd>{entry.status}</dd>
        </div>
        <div>
          <dt>{language === 'zh' ? '更新' : 'Updated'}</dt>
          <dd>{formatAtlasDate(entry.lastUpdated, language)}</dd>
        </div>
        {entry.lastReviewed && (
          <div>
            <dt>{language === 'zh' ? '复核' : 'Reviewed'}</dt>
            <dd>{formatAtlasDate(entry.lastReviewed, language)}</dd>
          </div>
        )}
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
                <Link href={`/projects/${slug}`}>{slug.replaceAll('-', ' ')}</Link>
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
                <time dateTime={revision.date}>{formatAtlasDate(revision.date, language)}</time>{' '}
                — {text(revision.summary, language)}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  )
}

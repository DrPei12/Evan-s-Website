'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { formatAtlasDate, text } from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedPersonalMemoryNode } from '@/lib/knowledge-worlds/personalRuinsData'

import styles from './personalRuins.module.css'

export function PersonalMemoryDetail({
  memory,
  language,
  onClose,
}: {
  memory: ResolvedPersonalMemoryNode
  language: 'en' | 'zh'
  onClose: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const onCloseRef = useRef(onClose)
  const { entry } = memory
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => { headingRef.current?.focus() }, [memory.id])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  return (
    <article className={styles.memoryDetail} aria-labelledby="personal-memory-title">
      <div className={styles.detailHeader}>
        <div>
          <p className={styles.eyebrow}>{memory.form} / {entry.status}</p>
          <h2 ref={headingRef} id="personal-memory-title" tabIndex={-1}>{text(entry.title, language)}</h2>
        </div>
        <button type="button" onClick={onClose}>{language === 'zh' ? '关闭' : 'Close'}</button>
      </div>
      <p className={styles.detailSummary}>{text(entry.summary, language)}</p>
      {entry.judgment && <blockquote>{text(entry.judgment, language)}</blockquote>}
      <dl className={styles.detailFacts}>
        <div><dt>Status</dt><dd>{entry.status}</dd></div>
        <div><dt>Staleness</dt><dd>{entry.staleness}</dd></div>
        <div><dt>Created</dt><dd>{formatAtlasDate(entry.createdAt, language)}</dd></div>
        <div><dt>Updated</dt><dd>{formatAtlasDate(entry.lastUpdated, language)}</dd></div>
        {entry.lastReviewed && <div><dt>Reviewed</dt><dd>{formatAtlasDate(entry.lastReviewed, language)}</dd></div>}
      </dl>
      {entry.revisionNotes && entry.revisionNotes.length > 0 && (
        <section className={styles.detailSection}>
          <h3>Revision history</h3>
          <ol>{entry.revisionNotes.map((revision) => <li key={`${revision.date}-${revision.summary.en}`}><time>{formatAtlasDate(revision.date, language)}</time> — {revision.previousStatus && `${revision.previousStatus} → `}{revision.nextStatus ?? entry.status}: {text(revision.summary, language)}. {text(revision.reason, language)}</li>)}</ol>
        </section>
      )}
      {entry.sourceLinks.length > 0 && <section className={styles.detailSection}><h3>Sources</h3><ul>{entry.sourceLinks.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} · {source.sourceType}</a></li>)}</ul></section>}
      {entry.relatedPostSlugs.length > 0 && <section className={styles.detailSection}><h3>Related posts</h3><ul>{entry.relatedPostSlugs.map((slug) => <li key={slug}><Link href={`/blog/${slug}`}>{slug.replaceAll('-', ' ')}</Link></li>)}</ul></section>}
      {entry.relatedProjectSlugs.length > 0 && <section className={styles.detailSection}><h3>Related projects</h3><ul>{entry.relatedProjectSlugs.map((slug) => <li key={slug}><Link href={`/projects/${slug}`}>{slug.replaceAll('-', ' ')}</Link></li>)}</ul></section>}
    </article>
  )
}


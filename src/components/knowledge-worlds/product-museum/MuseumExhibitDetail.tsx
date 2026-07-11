'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { formatAtlasDate, text } from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedMuseumExhibit } from '@/lib/knowledge-worlds/productMuseumData'
import { getComparableMuseumExhibits } from './productMuseumRuntime'
import styles from './productMuseum.module.css'

export function MuseumExhibitDetail({ exhibit, exhibits, language, onClose, onCompare, escapeDisabled = false }: {
  exhibit: ResolvedMuseumExhibit
  exhibits: ResolvedMuseumExhibit[]
  language: 'en' | 'zh'
  onClose: () => void
  onCompare: (exhibitId: string) => void
  escapeDisabled?: boolean
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const onCloseRef = useRef(onClose)
  const { entry } = exhibit
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => { headingRef.current?.focus() }, [exhibit.id])
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (!escapeDisabled && event.key === 'Escape') { event.preventDefault(); onCloseRef.current() } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [escapeDisabled])
  const comparable = getComparableMuseumExhibits(exhibits, exhibit.id)
  return <article className={styles.detail} aria-labelledby="museum-exhibit-title">
    <div className={styles.detailHeader}><div><p className={styles.eyebrow}>{exhibit.form} / {entry.status}</p><h2 ref={headingRef} id="museum-exhibit-title" tabIndex={-1}>{text(entry.title, language)}</h2></div><button type="button" onClick={onClose}>Close</button></div>
    <p className={styles.detailSummary}>{text(entry.summary, language)}</p>
    {entry.judgment && <blockquote>{text(entry.judgment, language)}</blockquote>}
    <dl className={styles.detailFacts}><div><dt>Status</dt><dd>{entry.status}</dd></div><div><dt>Updated</dt><dd>{formatAtlasDate(entry.lastUpdated, language)}</dd></div>{entry.lastReviewed && <div><dt>Reviewed</dt><dd>{formatAtlasDate(entry.lastReviewed, language)}</dd></div>}</dl>
    {comparable.length > 0 && <button className={styles.compareButton} type="button" data-museum-compare-id={exhibit.id} onClick={() => onCompare(exhibit.id)}>Compare with {text(comparable[0].entry.title, language)}</button>}
    {entry.sourceLinks.length > 0 && <section className={styles.detailSection}><h3>Direct sources</h3><ul>{entry.sourceLinks.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} · {source.sourceType}</a></li>)}</ul></section>}
    {entry.relatedPostSlugs.length > 0 && <section className={styles.detailSection}><h3>Related posts</h3><ul>{entry.relatedPostSlugs.map((slug) => <li key={slug}><Link href={`/blog/${slug}`}>{slug.replaceAll('-', ' ')}</Link></li>)}</ul></section>}
    {entry.relatedProjectSlugs.length > 0 && <section className={styles.detailSection}><h3>Project evidence</h3><ul>{entry.relatedProjectSlugs.map((slug) => <li key={slug}><Link href={`/projects/${slug}`}>{slug.replaceAll('-', ' ')}</Link></li>)}</ul></section>}
    {entry.revisionNotes && entry.revisionNotes.length > 0 && <section className={styles.detailSection}><h3>Revision history</h3><ol>{entry.revisionNotes.map((revision) => <li key={`${revision.date}-${revision.summary.en}`}><time>{formatAtlasDate(revision.date, language)}</time> — {text(revision.summary, language)}</li>)}</ol></section>}
  </article>
}

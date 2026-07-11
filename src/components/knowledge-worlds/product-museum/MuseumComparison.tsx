'use client'

import { useEffect, useRef } from 'react'
import { formatAtlasDate, text } from '@/components/knowledge-atlas/atlasClientUtils'
import type { ResolvedMuseumExhibit } from '@/lib/knowledge-worlds/productMuseumData'
import styles from './productMuseum.module.css'

export function MuseumComparison({ left, right, language, onClose }: { left: ResolvedMuseumExhibit; right: ResolvedMuseumExhibit; language: 'en' | 'zh'; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])
  useEffect(() => { closeRef.current?.focus(); const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current() } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key) }, [left.id, right.id])
  const column = (exhibit: ResolvedMuseumExhibit) => <article className={styles.comparisonColumn}>
    <p className={styles.eyebrow}>{exhibit.form} / {exhibit.comparisonGroup}</p><h3>{text(exhibit.entry.title, language)}</h3><p>{text(exhibit.entry.summary, language)}</p>{exhibit.entry.judgment && <blockquote>{text(exhibit.entry.judgment, language)}</blockquote>}
    <dl><div><dt>Status</dt><dd>{exhibit.entry.status}</dd></div><div><dt>Evidence links</dt><dd>{exhibit.entry.sourceLinks.length + exhibit.entry.relatedPostSlugs.length + exhibit.entry.relatedProjectSlugs.length}</dd></div><div><dt>Updated</dt><dd>{formatAtlasDate(exhibit.entry.lastUpdated, language)}</dd></div></dl>
    {exhibit.entry.sourceLinks.length > 0 && <section><h4>Sources</h4><ul>{exhibit.entry.sourceLinks.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></section>}
  </article>
  return <section className={styles.comparison} role="dialog" aria-modal="true" aria-labelledby="museum-comparison-title"><header><div><p className={styles.eyebrow}>Compatible exhibit comparison</p><h2 id="museum-comparison-title">Two judgments, one decision surface</h2></div><button ref={closeRef} type="button" onClick={onClose}>Close comparison</button></header><div className={styles.comparisonGrid}>{column(left)}{column(right)}</div></section>
}

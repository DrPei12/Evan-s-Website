'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { MUSEUM_GALLERIES, type MuseumComparisonGroup, type MuseumExhibit, type MuseumGallerySlug, type ResolvedMuseumExhibit } from '@/lib/knowledge-worlds/productMuseumData'
import type { AtlasStatus } from '@/lib/knowledgeAtlasTypes'
import { serializeProductMuseumState } from './productMuseumRouting'
import { filterMuseumExhibits, getComparableMuseumExhibits } from './productMuseumRuntime'
import styles from './productMuseum.module.css'

type SelectValue<T extends string> = T | 'all'

export function ProductMuseumFallback({ activeGallerySlug, exhibits, language, recovery, onCompare }: {
  activeGallerySlug: MuseumGallerySlug
  exhibits: ResolvedMuseumExhibit[]
  language: 'en' | 'zh'
  recovery: boolean
  onCompare: (exhibitId: string) => void
}) {
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<SelectValue<MuseumExhibit['form']>>('all')
  const [group, setGroup] = useState<SelectValue<MuseumComparisonGroup>>('all')
  const [status, setStatus] = useState<SelectValue<AtlasStatus>>('all')
  const [revisionState, setRevisionState] = useState<'all' | 'revised' | 'unrevised'>('all')
  const hasFilter = Boolean(query.trim()) || form !== 'all' || group !== 'all' || status !== 'all' || revisionState !== 'all'
  const filtered = useMemo(() => filterMuseumExhibits(exhibits, {
    query,
    gallerySlug: hasFilter ? 'all' : activeGallerySlug,
    form,
    comparisonGroup: group,
    status,
    revisionState,
  }), [activeGallerySlug, exhibits, form, group, hasFilter, query, revisionState, status])
  const forms = [...new Set(exhibits.map((item) => item.form))]
  const groups = [...new Set(exhibits.map((item) => item.comparisonGroup))]
  const statuses = [...new Set(exhibits.map((item) => item.entry.status))]

  return (
    <section id="product-museum-directory" className={styles.galleryDirectory} aria-labelledby="museum-directory-title">
      <div className={styles.directoryHeader}>
        <div><p className={styles.eyebrow}>{language === 'zh' ? '语义馆藏目录' : 'Semantic collection directory'}</p><h2 id="museum-directory-title">{language === 'zh' ? '产品判断馆藏' : 'Product Judgment Collection'}</h2></div>
        <div className={styles.utilityLinks}><Link href="/knowledge">Orbit</Link><Link href="/knowledge/judgments?planet=product-judgment">Judgment Map</Link></div>
      </div>
      {recovery && <p role="status" className={styles.recovery}>The spatial galleries are unavailable. The complete museum directory is active.</p>}
      <nav className={styles.curatedRoute} aria-label="Curated museum route">
        {MUSEUM_GALLERIES.slice().sort((a,b) => a.routeOrder - b.routeOrder).map((gallery, index) => (
          <Link key={gallery.slug} href={serializeProductMuseumState({ gallerySlug: gallery.slug })} aria-current={gallery.slug === activeGallerySlug ? 'page' : undefined}>
            <span>{String(index + 1).padStart(2, '0')}</span><strong>{text(gallery.title, language)}</strong>
          </Link>
        ))}
      </nav>
      <form className={styles.filterForm} onSubmit={(event) => event.preventDefault()} aria-label="Museum directory filters">
        <label className={styles.searchField}><span>Search</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Case, judgment, or user problem" /></label>
        <label><span>Exhibit form</span><select value={form} onChange={(event) => setForm(event.target.value as SelectValue<MuseumExhibit['form']>)}><option value="all">All</option>{forms.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>Framework</span><select value={group} onChange={(event) => setGroup(event.target.value as SelectValue<MuseumComparisonGroup>)}><option value="all">All</option>{groups.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>Product stage</span><select value={status} onChange={(event) => setStatus(event.target.value as SelectValue<AtlasStatus>)}><option value="all">All</option>{statuses.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label><span>Revision</span><select value={revisionState} onChange={(event) => setRevisionState(event.target.value as typeof revisionState)}><option value="all">All</option><option value="revised">Revised</option><option value="unrevised">Unrevised</option></select></label>
      </form>
      <div className={styles.exhibitSummary} role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'exhibit' : 'exhibits'}</div>
      <ul className={styles.exhibitGrid}>
        {filtered.map((exhibit) => {
          const comparable = getComparableMuseumExhibits(exhibits, exhibit.id).length > 0
          return <li key={exhibit.id} className={styles.plaque}>
            <Link data-museum-exhibit-id={exhibit.id} href={serializeProductMuseumState({ gallerySlug: exhibit.gallerySlug, exhibitSlug: exhibit.entrySlug })} scroll={false}>
              <span>{exhibit.form} · {exhibit.entry.status}</span><strong>{text(exhibit.entry.title, language)}</strong><p>{text(exhibit.entry.summary, language)}</p>
            </Link>
            {comparable && <button type="button" data-museum-compare-id={exhibit.id} onClick={() => onCompare(exhibit.id)}>Compare compatible exhibit</button>}
          </li>
        })}
      </ul>
      {filtered.length === 0 && <p className={styles.emptyState}>No exhibits match the current directory filters.</p>}
    </section>
  )
}

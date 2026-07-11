'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { text } from '@/components/knowledge-atlas/atlasClientUtils'
import { useLanguage } from '@/components/LanguageProvider'
import type { MuseumGallery, ResolvedMuseumExhibit } from '@/lib/knowledge-worlds/productMuseumData'
import { MuseumComparison } from './MuseumComparison'
import { MuseumExhibitDetail } from './MuseumExhibitDetail'
import { ProductMuseumFallback } from './ProductMuseumFallback'
import { parseProductMuseumState, serializeProductMuseumState, type ProductMuseumState } from './productMuseumRouting'
import { getComparableMuseumExhibits, selectProductMuseumPresentation } from './productMuseumRuntime'
import { ProductMuseumScene } from './ProductMuseumScene'
import styles from './productMuseum.module.css'

export default function ProductMuseumWorld({ projection }: { projection: { galleries: MuseumGallery[]; exhibits: ResolvedMuseumExhibit[] } }) {
  const { language } = useLanguage()
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchParamKey = searchParams.toString()
  const state = useMemo(() => parseProductMuseumState(new URLSearchParams(searchParamKey)), [searchParamKey])
  const [compact, setCompact] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [routeWarning, setRouteWarning] = useState<string | undefined>(state.invalidReason)
  const [comparisonPair, setComparisonPair] = useState<readonly [string, string] | undefined>()
  const presentation = selectProductMuseumPresentation({ compact, reducedMotion, webglUnavailable })
  const activeGallery = projection.galleries.find((item) => item.slug === state.gallerySlug) ?? projection.galleries[0]
  const activeGalleryExhibits = projection.exhibits.filter((item) => item.gallerySlug === state.gallerySlug)
  const activeExhibit = state.exhibitSlug ? activeGalleryExhibits.find((item) => item.entrySlug === state.exhibitSlug) : undefined
  const leftComparison = comparisonPair ? projection.exhibits.find((item) => item.id === comparisonPair[0]) : undefined
  const rightComparison = comparisonPair ? projection.exhibits.find((item) => item.id === comparisonPair[1]) : undefined

  useEffect(() => {
    const compactQuery = matchMedia('(max-width: 767px)')
    const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { setCompact(compactQuery.matches); setReducedMotion(motionQuery.matches) }
    update(); compactQuery.addEventListener('change', update); motionQuery.addEventListener('change', update)
    return () => { compactQuery.removeEventListener('change', update); motionQuery.removeEventListener('change', update) }
  }, [])
  useEffect(() => {
    if (!state.invalidReason) return
    setRouteWarning(state.invalidReason)
    router.replace(serializeProductMuseumState({ gallerySlug: state.gallerySlug }), { scroll: false })
  }, [router, state.gallerySlug, state.invalidReason])
  const navigate = useCallback((next: Pick<ProductMuseumState, 'gallerySlug' | 'exhibitSlug'>) => {
    setRouteWarning(undefined); setComparisonPair(undefined); router.push(serializeProductMuseumState(next), { scroll: false })
  }, [router])
  const openCompare = (exhibitId: string) => {
    const candidate = getComparableMuseumExhibits(projection.exhibits, exhibitId)[0]
    if (candidate) setComparisonPair([exhibitId, candidate.id])
  }
  const closeComparison = () => {
    const triggerId = comparisonPair?.[0]
    setComparisonPair(undefined)
    requestAnimationFrame(() => { if (triggerId) document.querySelector<HTMLElement>(`[data-museum-compare-id="${triggerId}"]`)?.focus() })
  }
  const closeExhibit = () => {
    const triggerId = activeExhibit?.id
    router.push(serializeProductMuseumState({ gallerySlug: state.gallerySlug }), { scroll: false })
    requestAnimationFrame(() => { if (triggerId) document.querySelector<HTMLElement>(`[data-museum-exhibit-id="${triggerId}"]`)?.focus() })
  }
  const activeIndex = projection.galleries.findIndex((item) => item.slug === state.gallerySlug)
  const previous = projection.galleries[(activeIndex - 1 + projection.galleries.length) % projection.galleries.length]
  const next = projection.galleries[(activeIndex + 1) % projection.galleries.length]

  return <main data-atlas-world="product-judgment" className={styles.world}>
    <a className={styles.skipLink} href="#product-museum-directory">Skip spatial navigation</a>
    <header className={styles.museumHeader}><div><p className={styles.eyebrow}>Product Judgment / Curated decisions</p><h1>Knowledge Museum</h1><p>Walk through product cases, user problems, frameworks, feature choices, and retrospectives without separating judgment from evidence.</p></div><div className={styles.utilityLinks}><Link href="/knowledge">Orbit</Link><Link href="/knowledge/judgments?planet=product-judgment">Judgment Map</Link></div></header>
    {routeWarning && <p role="status" className={styles.worldWarning}>{routeWarning}</p>}
    <div className={styles.galleryNavigation}><nav id="museum-gallery-navigation" className={styles.curatedRoute} aria-label="Museum galleries">{projection.galleries.map((gallery, index) => <button key={gallery.slug} type="button" aria-current={gallery.slug === state.gallerySlug ? 'page' : undefined} onClick={() => navigate({ gallerySlug: gallery.slug })}><span>{String(index + 1).padStart(2, '0')}</span><strong>{text(gallery.title, language)}</strong></button>)}</nav></div>
    <div className={styles.worldBody}>{presentation === 'scene' ? <div className={styles.sceneLayout}>
      <section className={styles.scene} aria-label="Curated museum spatial view"><ProductMuseumScene activeGallerySlug={state.gallerySlug} exhibits={projection.exhibits} onSelectGallery={(gallerySlug) => navigate({ gallerySlug })} onSelectExhibit={(exhibit) => navigate({ gallerySlug: exhibit.gallerySlug, exhibitSlug: exhibit.entrySlug })} onUnavailable={() => setWebglUnavailable(true)} /><div className={styles.sceneReadout}><button type="button" onClick={() => navigate({ gallerySlug: previous.slug })}>← {text(previous.title, language)}</button><strong>{text(activeGallery.title, language)}</strong><button type="button" onClick={() => navigate({ gallerySlug: next.slug })}>{text(next.title, language)} →</button></div></section>
      <aside className={styles.sceneExhibitPanel}><div><p className={styles.eyebrow}>ON VIEW / {String(activeIndex + 1).padStart(2, '0')}</p><h2>{text(activeGallery.title, language)}</h2></div><ul className={styles.exhibitGrid}>{activeGalleryExhibits.map((exhibit) => <li key={exhibit.id} className={styles.plaque}><button type="button" data-museum-exhibit-id={exhibit.id} onClick={() => navigate({ gallerySlug: exhibit.gallerySlug, exhibitSlug: exhibit.entrySlug })}><span>{exhibit.form}</span><strong>{text(exhibit.entry.title, language)}</strong><p>{text(exhibit.entry.summary, language)}</p></button>{getComparableMuseumExhibits(projection.exhibits, exhibit.id).length > 0 && <button type="button" data-museum-compare-id={exhibit.id} onClick={() => openCompare(exhibit.id)}>Compare compatible exhibit</button>}</li>)}</ul></aside>
    </div> : <ProductMuseumFallback activeGallerySlug={state.gallerySlug} exhibits={projection.exhibits} language={language} recovery={presentation === 'recovery-directory'} onCompare={openCompare} />}</div>
    {activeExhibit && <MuseumExhibitDetail exhibit={activeExhibit} exhibits={projection.exhibits} language={language} onClose={closeExhibit} onCompare={openCompare} escapeDisabled={Boolean(comparisonPair)} />}
    {leftComparison && rightComparison && leftComparison.id !== rightComparison.id && <MuseumComparison left={leftComparison} right={rightComparison} language={language} onClose={closeComparison} />}
  </main>
}

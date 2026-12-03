'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const OPTICAL_CARD_SELECTOR = [
  '.work-tile',
  '.atlas-signal-item',
  '.tool-cell',
  '.closing-note-card',
  '.topic-card',
  '.blog-card',
  '.case-panel',
  '.about-skill-card',
  '.about-value-card',
  '.contact-form-panel',
  '.contact-info-card',
  '.contact-availability-card',
  '.related-post-card',
].join(',')

const REVEAL_SELECTOR = [
  '.section-heading',
  '.page-title',
  '.work-tile',
  '.atlas-portal-card',
  '.closing-note-card',
  '.topic-card',
  '.blog-card',
  '.case-panel',
  '.about-skill-card',
  '.about-value-card',
  '.contact-form-panel',
  '.contact-info-card',
].join(',')

/**
 * Global optical surface & cinematic scroll choreography controller across all routes.
 */
export default function OpticalEffectsProvider() {
  const pathname = usePathname()

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement

    // 1. Scroll-linked reading beam & footer metallic wordmark sweep
    let rafScroll = 0
    const updateScrollVars = () => {
      rafScroll = 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const prog = Math.max(0, Math.min(1, window.scrollY / maxScroll))
      root.style.setProperty('--scroll-progress', prog.toFixed(4))

      const footer = document.querySelector('.site-footer')
      if (footer) {
        const rect = footer.getBoundingClientRect()
        const sweep = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * 0.78)))
        root.style.setProperty('--footer-sweep', `${(sweep * 100).toFixed(1)}%`)
      }
    }

    const onScroll = () => {
      if (!rafScroll) rafScroll = requestAnimationFrame(updateScrollVars)
    }
    updateScrollVars()
    window.addEventListener('scroll', onScroll, { passive: true })

    // 2. Cursor-tracked Specular Spotlight + Restrained 3D Micro-Tilt on cards
    const trackPointer = !reducedMotion && window.matchMedia('(pointer: fine)').matches
    let activeCard: HTMLElement | null = null
    const resetCard = () => {
      activeCard?.style.removeProperty('--tilt-x')
      activeCard?.style.removeProperty('--tilt-y')
      activeCard = null
    }

    // Delegate pointer events: blog search, filters and navigation replace cards.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
      const card = event.target.closest<HTMLElement>(OPTICAL_CARD_SELECTOR)
      if (card !== activeCard) {
        resetCard()
        activeCard = card
      }
      if (!card) return
      card.classList.add('optical-card')
      const isLargePanel = card.matches('.case-panel, .contact-form-panel')
      const isCompact = card.matches('.tool-cell, .atlas-signal-item, .about-value-card')
      const maxTilt = isLargePanel ? 0 : isCompact ? 3 : 1.6
      const rect = card.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const nx = x / Math.max(rect.width, 1) - 0.5
      const ny = y / Math.max(rect.height, 1) - 0.5
      card.style.setProperty('--mx', `${x.toFixed(1)}px`)
      card.style.setProperty('--my', `${y.toFixed(1)}px`)
      if (maxTilt > 0) {
        card.style.setProperty('--tilt-x', `${(-ny * maxTilt * 2).toFixed(2)}deg`)
        card.style.setProperty('--tilt-y', `${(nx * maxTilt * 2).toFixed(2)}deg`)
      }
    }
    const onPointerOut = (event: PointerEvent) => {
      if (activeCard && !(event.relatedTarget instanceof Node && activeCard.contains(event.relatedTarget))) {
        resetCard()
      }
    }
    if (trackPointer) {
      document.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerout', onPointerOut, { passive: true })
    }

    // 3. Cinematic Masked Reveals
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
    let observer: IntersectionObserver | null = null

    if (!reducedMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed')
              observer?.unobserve(entry.target)
            }
          }
        },
        { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }
      )
      for (const el of revealEls) {
        el.classList.add('cinematic-reveal')
        observer.observe(el)
      }
    } else {
      for (const el of revealEls) el.classList.add('is-revealed')
    }

    return () => {
      if (rafScroll) cancelAnimationFrame(rafScroll)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onPointerOut)
      resetCard()
      observer?.disconnect()
    }
  }, [pathname])

  return <div className="scroll-optical-beam" aria-hidden="true" />
}

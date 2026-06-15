'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'

import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'

import { AtlasOrbitFallback } from './AtlasOrbitFallback'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import type { AtlasCrossDomainConnection, AtlasVisualDatum } from './types'

const AtlasOrbit3D = dynamic(() => import('./AtlasOrbit3D'), {
  ssr: false,
})

function AtlasManuscriptBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="atlas-manuscript-wash absolute inset-0" />
      <div className="atlas-manuscript-paper absolute inset-0" />
      <div className="atlas-manuscript-rulings absolute inset-0" />
      <div className="atlas-manuscript-ticks absolute inset-0" />
      <div className="atlas-manuscript-vignette absolute inset-0" />
    </div>
  )
}

export function OrbitStage({
  visualSystem,
  connections,
  language,
  onSelectPlanet,
}: {
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  language: 'en' | 'zh'
  onSelectPlanet: (planetSlug: AtlasPlanetSlug) => void
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [fallbackPreviewSlug, setFallbackPreviewSlug] = useState<
    AtlasPlanetSlug | undefined
  >()
  const [isWebGLUnavailable, setIsWebGLUnavailable] = useState(false)
  const [isCompactViewport, setIsCompactViewport] = useState(false)
  const handleWebGLUnavailable = useCallback(() => {
    setIsWebGLUnavailable(true)
  }, [])
  const shouldUseFallback = prefersReducedMotion || isWebGLUnavailable || isCompactViewport

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const syncViewport = () => setIsCompactViewport(mediaQuery.matches)

    syncViewport()
    mediaQuery.addEventListener('change', syncViewport)

    return () => mediaQuery.removeEventListener('change', syncViewport)
  }, [])

  return (
    <section
      aria-labelledby="atlas-orbit-title"
      className="relative min-h-[34rem] overflow-hidden rounded-none border-y border-[#d9cdb7]/80 bg-[#f6efe2] dark:border-white/10 dark:bg-[#11110f] lg:min-h-[calc(100vh-4rem)]"
    >
      <AtlasManuscriptBackground />

      {!shouldUseFallback ? (
        <AtlasOrbit3D
          visualSystem={visualSystem}
          connections={connections}
          language={language}
          onEnterPlanet={onSelectPlanet}
          onWebGLUnavailable={handleWebGLUnavailable}
        />
      ) : (
        <AtlasOrbitFallback
          visualSystem={visualSystem}
          activeSlug={fallbackPreviewSlug}
          language={language}
          onSelectPlanet={onSelectPlanet}
          onPreviewPlanet={setFallbackPreviewSlug}
        />
      )}

      <div className="pointer-events-none absolute left-4 top-5 max-w-[18rem] sm:left-8 sm:top-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9c6b3f]">
          {language === 'zh' ? '知识星图' : 'Knowledge Atlas'}
        </p>
        <h1
          id="atlas-orbit-title"
          className="mt-2 font-serif text-3xl font-semibold leading-tight text-neutral-950 dark:text-white sm:text-4xl"
        >
          {language === 'zh' ? '我的认知星轨' : 'Six Knowledge Planets'}
        </h1>
      </div>
    </section>
  )
}

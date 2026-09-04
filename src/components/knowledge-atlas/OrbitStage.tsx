'use client'

import dynamic from 'next/dynamic'
import { useCallback, useState } from 'react'

import type { SpacePlanetId } from '@/lib/knowledge-space/entityDefinitions'
import type { LaunchRequest } from '@/lib/knowledge-space/launchIntent'

import { OrbitCompatibilityError } from './OrbitCompatibilityError'
import { OrbitLaunchPanel } from './OrbitLaunchPanel'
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
  onLaunch,
  launchDisabled = false,
  runtimeEnabled = true,
}: {
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  language: 'en' | 'zh'
  onLaunch: (request: LaunchRequest) => void
  launchDisabled?: boolean
  runtimeEnabled?: boolean
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [selectedPlanetSlug, setSelectedPlanetSlug] = useState<
    SpacePlanetId | undefined
  >()
  const [isWebGLUnavailable, setIsWebGLUnavailable] = useState(false)
  const handleWebGLUnavailable = useCallback(() => {
    setIsWebGLUnavailable(true)
  }, [])
  const clearSelection = useCallback(() => setSelectedPlanetSlug(undefined), [])

  return (
    <section
      aria-labelledby="atlas-orbit-title"
      className="relative min-h-[34rem] overflow-hidden rounded-none border-y border-[#d9cdb7]/80 bg-[#f6efe2] dark:border-white/10 dark:bg-[#11110f] lg:min-h-[calc(100vh-4rem)]"
    >
      <AtlasManuscriptBackground />

      {runtimeEnabled && !isWebGLUnavailable ? (
        <AtlasOrbit3D
          visualSystem={visualSystem}
          connections={connections}
          language={language}
          selectedPlanetSlug={selectedPlanetSlug}
          onSelectPlanet={setSelectedPlanetSlug}
          onClearSelection={clearSelection}
          prefersReducedMotion={prefersReducedMotion}
          onWebGLUnavailable={handleWebGLUnavailable}
        />
      ) : runtimeEnabled ? (
        <OrbitCompatibilityError language={language} />
      ) : null}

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

      {runtimeEnabled && !isWebGLUnavailable && (
        <OrbitLaunchPanel
          selectedPlanetId={selectedPlanetSlug}
          language={language}
          disabled={launchDisabled}
          onLaunch={onLaunch}
        />
      )}
    </section>
  )
}

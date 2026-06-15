import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'

import { text } from './atlasClientUtils'
import type { AtlasVisualDatum } from './types'

export function AtlasOrbitFallback({
  visualSystem,
  activeSlug,
  language,
  onSelectPlanet,
  onPreviewPlanet,
}: {
  visualSystem: AtlasVisualDatum[]
  activeSlug?: string
  language: 'en' | 'zh'
  onSelectPlanet: (planetSlug: AtlasPlanetSlug) => void
  onPreviewPlanet: (planetSlug?: AtlasPlanetSlug) => void
}) {
  return (
    <div
      className="absolute inset-0"
      aria-label={language === 'zh' ? '知识星图轨道控制' : 'Knowledge Atlas orbit controls'}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-neutral-300/40 dark:border-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[52%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-neutral-300/30 dark:border-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[58%] -translate-x-1/2 -translate-y-1/2 rotate-12 rounded-[50%] border border-neutral-300/25 dark:border-white/10" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#d7b878]/60 bg-[#f2dcad]/70 text-center text-[0.65rem] font-semibold leading-tight text-neutral-800 shadow-[0_0_55px_rgba(216,160,82,0.25)] dark:border-[#d7b878]/30 dark:bg-[#d7b878]/10 dark:text-[#f5dca9]">
        {language === 'zh' ? '知识核心' : 'Knowledge Core'}
      </div>

      {visualSystem.map((datum, index) => {
        const angle = datum.layout.orbitalPhase
        const orbitScale = Math.min(38, 22 + datum.layout.orbitRadius / 18)
        const left = 50 + Math.cos(angle) * orbitScale
        const top = 50 + Math.sin(angle) * orbitScale * 0.62
        const isActive = datum.planet.slug === activeSlug
        const planetSize = Math.round(datum.encoding.planetRadius * 0.82)

        return (
          <button
            key={datum.planet.slug}
            type="button"
            onClick={() => onSelectPlanet(datum.planet.slug)}
            onMouseEnter={() => onPreviewPlanet(datum.planet.slug)}
            onMouseLeave={() => onPreviewPlanet(undefined)}
            onFocus={() => onPreviewPlanet(datum.planet.slug)}
            onBlur={() => onPreviewPlanet(undefined)}
            className="group absolute min-h-12 min-w-12 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f8f5ed] dark:focus-visible:ring-offset-neutral-950"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              animationDelay: `${index * 120}ms`,
            }}
            aria-label={`${text(datum.planet.title, language)}. ${
              language === 'zh' ? '进入星球' : 'Enter planet'
            }`}
          >
            <span
              className={`relative mx-auto block rounded-full border transition group-hover:scale-105 ${
                isActive
                  ? 'border-neutral-950 dark:border-white'
                  : 'border-white/60 dark:border-white/20'
              }`}
              style={{
                width: `${planetSize}px`,
                height: `${planetSize}px`,
                background: `radial-gradient(circle at 32% 26%, #fff9 0 7%, ${datum.planet.visualSeed.accent} 8% 28%, ${datum.planet.visualSeed.color} 58%, #191716 100%)`,
                boxShadow: `0 0 ${Math.round(datum.encoding.glowIntensity * 36)}px ${datum.planet.visualSeed.accent}55`,
              }}
            >
              {Array.from({ length: datum.encoding.ringCount }).map((_, ringIndex) => (
                <span
                  key={ringIndex}
                  className="pointer-events-none absolute left-1/2 top-1/2 block h-[116%] w-[150%] -translate-x-1/2 -translate-y-1/2 rotate-[-16deg] rounded-[50%] border border-white/50 dark:border-white/25"
                />
              ))}
              {Array.from({ length: datum.encoding.darkPatchCount }).map((_, patchIndex) => (
                <span
                  key={patchIndex}
                  className="pointer-events-none absolute block rounded-full bg-black/35"
                  style={{
                    width: `${Math.max(5, planetSize * 0.16)}px`,
                    height: `${Math.max(5, planetSize * 0.1)}px`,
                    left: `${24 + patchIndex * 13}%`,
                    top: `${38 + (patchIndex % 2) * 18}%`,
                  }}
                />
              ))}
            </span>
            <span className="mt-2 block max-w-[8rem] rounded-md bg-white/80 px-2 py-1 text-center text-[0.68rem] font-semibold leading-tight text-neutral-900 shadow-sm backdrop-blur dark:bg-neutral-950/80 dark:text-white">
              {text(datum.planet.shortTitle, language)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

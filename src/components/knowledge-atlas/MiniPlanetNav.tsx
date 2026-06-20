import Link from 'next/link'

import { getAtlasWorldScene } from '@/lib/knowledgeAtlasWorlds'

import { buildAtlasHref, text } from './atlasClientUtils'
import type { AtlasNavigationTarget, AtlasVisualDatum } from './types'

export function MiniPlanetNav({
  visualSystem,
  activePlanetSlug,
  language,
}: {
  visualSystem: AtlasVisualDatum[]
  activePlanetSlug?: string
  language: 'en' | 'zh'
}) {
  return (
    <nav
      aria-label={language === 'zh' ? '星球导航' : 'Planet navigation'}
      className="grid gap-2 pb-2 sm:flex sm:overflow-x-auto"
    >
      {visualSystem.map(({ planet, encoding }) => {
        const isActive = planet.slug === activePlanetSlug
        // Planets with a world scene enter at its first stop (entry-hall);
        // others keep the default-continent target. The default continent maps
        // to an empty stop in slice 1, so scene planets must not use it.
        const scene = getAtlasWorldScene(planet.slug)
        const href =
          scene && scene.stops.length > 0
            ? buildAtlasHref({
                planetSlug: planet.slug,
                stop: scene.stops[0].slug,
              })
            : buildAtlasHref({
                planetSlug: planet.slug,
                continentSlug: planet.defaultContinentSlug,
              } satisfies AtlasNavigationTarget)

        return (
          <Link
            key={planet.slug}
            href={href}
            className={`group flex min-w-0 items-center gap-3 rounded-lg border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] sm:min-w-[11.5rem] ${
              isActive
                ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                : 'border-neutral-200 bg-white/70 text-neutral-800 hover:border-neutral-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-100 dark:hover:border-white/30'
            }`}
          >
            <span
              className="relative block h-7 w-7 shrink-0 rounded-full"
              style={{
                background: `radial-gradient(circle at 34% 28%, #fff8, ${planet.visualSeed.accent} 0 28%, ${planet.visualSeed.color} 62%, #161616 100%)`,
                boxShadow: `0 0 ${Math.round(encoding.glowIntensity * 18)}px ${planet.visualSeed.accent}66`,
              }}
              aria-hidden="true"
            />
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">
                {text(planet.shortTitle, language)}
              </span>
              <span
                className={`block text-[0.65rem] ${
                  isActive
                    ? 'text-white/70 dark:text-neutral-700'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {language === 'zh' ? '进入默认大洲' : 'Open default continent'}
              </span>
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

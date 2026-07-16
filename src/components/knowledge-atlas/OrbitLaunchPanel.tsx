import { Rocket } from 'lucide-react'

import type { SpacePlanetId } from '@/lib/knowledge-space/entityDefinitions'
import type { LaunchRequest } from '@/lib/knowledge-space/launchIntent'

export function OrbitLaunchPanel({
  selectedPlanetId,
  language,
  disabled,
  onLaunch,
}: {
  selectedPlanetId?: SpacePlanetId
  language: 'en' | 'zh'
  disabled: boolean
  onLaunch: (request: LaunchRequest) => void
}) {
  return (
    <div className="absolute inset-x-4 bottom-5 z-50 flex justify-center gap-3">
      <button
        data-enter-galaxy
        type="button"
        disabled={disabled}
        onClick={() => onLaunch({ mode: 'explore' })}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-cyan-200/40 bg-black/80 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(90,220,255,0.18)] backdrop-blur transition hover:border-cyan-100/70 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 disabled:cursor-progress disabled:opacity-55"
      >
        <Rocket aria-hidden="true" size={18} />
        {language === 'zh' ? '进入星系' : 'Enter Galaxy'}
      </button>
      {selectedPlanetId && (
        <button
          data-launch-target={selectedPlanetId}
          type="button"
          disabled={disabled}
          onClick={() =>
            onLaunch({ mode: 'targeted', targetId: selectedPlanetId })
          }
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-black shadow-[0_0_34px_rgba(255,255,255,0.24)] transition hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-progress disabled:opacity-55"
        >
          {language === 'zh' ? '启航' : 'Launch'}
        </button>
      )}
    </div>
  )
}

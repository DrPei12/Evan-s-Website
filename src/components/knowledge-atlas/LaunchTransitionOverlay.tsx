import type { LaunchRequest } from '@/lib/knowledge-space/launchIntent'

export type LaunchTransitionState =
  | { phase: 'idle' }
  | { phase: 'charging'; request: LaunchRequest }
  | { phase: 'handoff'; request: LaunchRequest }

export function LaunchTransitionOverlay({
  state,
}: {
  state: LaunchTransitionState
}) {
  if (state.phase === 'idle') return null

  const isHandoff = state.phase === 'handoff'

  return (
    <div
      data-launch-transition={state.phase}
      aria-live="polite"
      aria-label={isHandoff ? 'Opening planet arrival' : 'Preparing arrival'}
      className={`pointer-events-auto fixed inset-0 z-[100] overflow-hidden transition-colors duration-500 ${
        isHandoff ? 'bg-black/90' : 'bg-black/35'
      } motion-reduce:duration-200`}
    >
      <div
        data-launch-glow
        className={`absolute inset-x-[-20%] bottom-[-35%] h-[70%] rounded-[50%] bg-cyan-100/80 blur-3xl transition duration-700 ${
          isHandoff ? '-translate-y-[22%] scale-125 opacity-100' : 'opacity-75'
        } motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-70 motion-reduce:transition-opacity`}
      />
      <div
        data-launch-streaks
        className={`absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_7%,rgba(255,255,255,0.16)_7.2%,transparent_7.5%_14%)] transition-opacity duration-500 [transform:perspective(400px)_rotateX(70deg)_scale(2)] ${
          isHandoff ? 'opacity-80' : 'opacity-35'
        } motion-reduce:bg-none motion-reduce:opacity-0`}
      />
      <p className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs font-semibold uppercase tracking-[0.28em] text-white">
        {isHandoff ? 'Planet arrival' : 'Preparing arrival'}
      </p>
    </div>
  )
}

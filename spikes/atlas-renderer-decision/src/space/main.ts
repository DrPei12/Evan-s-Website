import './space.css'

import { mountDeepSpaceCandidateShell } from './candidateShell.ts'
import { connectCandidateSpacePage } from './candidateSpacePage.ts'
import { createCandidateSpaceRuntime } from './candidateSpaceRuntime.ts'

const host = document.querySelector<HTMLElement>('#deep-space-candidate')
if (!host) {
  throw new Error('atlas-deep-space-candidate-host-missing')
}

const candidateShell = mountDeepSpaceCandidateShell(host)
const candidateRuntime = createCandidateSpaceRuntime({
  mount: candidateShell.canvasMount,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
})
const candidatePage = connectCandidateSpacePage({
  shell: candidateShell,
  runtime: candidateRuntime,
  fullscreenDocument: document,
  fullscreenTarget: host,
})

window.render_game_to_text = () => candidateRuntime.renderText()
window.advanceTime = (milliseconds) => {
  const status = candidateRuntime.getSnapshot().status
  if (status === 'ready' || status === 'running') {
    candidateRuntime.advanceTime(milliseconds)
  }
}
window.__atlasDeepSpaceCandidateShell = candidateShell
window.__atlasDeepSpaceCandidateRuntime = candidateRuntime
window.__atlasDeepSpaceCandidatePage = candidatePage

let pageDisposed = false
const disposeCandidatePage = () => {
  if (pageDisposed) return
  pageDisposed = true
  try {
    candidatePage.dispose()
  } catch (error) {
    console.error('atlas-deep-space-candidate-cleanup-failed', error)
  }
}
window.addEventListener('pagehide', disposeCandidatePage, { once: true })
window.addEventListener('beforeunload', disposeCandidatePage, { once: true })

declare global {
  interface Window {
    render_game_to_text: () => string
    advanceTime: (milliseconds: number) => void
    __atlasDeepSpaceCandidateShell: typeof candidateShell
    __atlasDeepSpaceCandidateRuntime: typeof candidateRuntime
    __atlasDeepSpaceCandidatePage: typeof candidatePage
  }
}

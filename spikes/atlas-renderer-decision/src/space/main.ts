import './space.css'

import { mountDeepSpaceCandidateShell } from './candidateShell.ts'

const host = document.querySelector<HTMLElement>('#deep-space-candidate')
if (!host) {
  throw new Error('atlas-deep-space-candidate-host-missing')
}

const candidateShell = mountDeepSpaceCandidateShell(host)

window.render_game_to_text = () => candidateShell.renderText()
window.__atlasDeepSpaceCandidateShell = candidateShell

declare global {
  interface Window {
    render_game_to_text: () => string
    __atlasDeepSpaceCandidateShell: typeof candidateShell
  }
}

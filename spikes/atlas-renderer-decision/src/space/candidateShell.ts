export type CandidateShellStatus =
  | 'compatibility'
  | 'loading'
  | 'error'
  | 'ready'

export interface CandidateShellSnapshot {
  readonly status: CandidateShellStatus
  readonly message: string
}

export interface CandidateShellTransition {
  readonly status: CandidateShellStatus
  readonly message: string
}

export interface CandidateShellController {
  readonly canvasMount: HTMLElement
  getSnapshot(): CandidateShellSnapshot
  renderText(): string
  setState(transition: CandidateShellTransition): CandidateShellSnapshot
  destroy(): void
}

export function createCandidateShellSnapshot(
  status: CandidateShellStatus,
  message: string,
): CandidateShellSnapshot {
  return Object.freeze({ status, message })
}

export function transitionCandidateShell(
  _current: CandidateShellSnapshot,
  transition: CandidateShellTransition,
): CandidateShellSnapshot {
  return createCandidateShellSnapshot(transition.status, transition.message)
}

export function renderCandidateToText(
  snapshot: CandidateShellSnapshot,
): string {
  return JSON.stringify({
    schemaVersion: 'atlas-deep-space-candidate-text/v1',
    candidate: 'Candidate S',
    isolation: 'renderer-decision-isolated',
    runtime: {
      status: snapshot.status,
      message: snapshot.message,
      canvasCount: 0,
      renderer: 'not-created',
    },
    target: null,
  })
}

export function mountDeepSpaceCandidateShell(
  host: HTMLElement,
): CandidateShellController {
  let destroyed = false
  let snapshot = createCandidateShellSnapshot(
    'compatibility',
    'Renderer compatibility has not been evaluated',
  )

  const shell = document.createElement('section')
  shell.className = 'candidate-shell'
  shell.dataset.atlasDeepSpaceCandidate = 'candidate-s'
  shell.dataset.rendererDecisionIsolation = 'renderer-decision-isolated'

  const header = document.createElement('header')
  header.className = 'candidate-shell__header'

  const identity = document.createElement('div')
  identity.className = 'candidate-shell__identity'
  identity.innerHTML = [
    '<span class="candidate-shell__eyebrow">CANDIDATE S</span>',
    '<strong>ATLAS / DEEP SPACE</strong>',
  ].join('')

  const isolation = document.createElement('span')
  isolation.className = 'candidate-shell__isolation'
  isolation.textContent = 'renderer-decision-isolated'

  const status = document.createElement('output')
  status.className = 'candidate-shell__status'
  status.setAttribute('aria-live', 'polite')

  header.append(identity, isolation, status)

  const canvasMount = document.createElement('div')
  canvasMount.className = 'candidate-shell__canvas-mount'
  canvasMount.dataset.atlasCanvasMount = 'reserved'
  canvasMount.setAttribute('aria-label', 'Deep Space renderer mount')

  const observability = document.createElement('pre')
  observability.className = 'candidate-shell__observability'
  observability.dataset.atlasTextObservability = 'v1'

  shell.append(header, canvasMount, observability)
  host.replaceChildren(shell)

  const publish = () => {
    shell.dataset.candidateStatus = snapshot.status
    status.textContent = `${snapshot.status.toUpperCase()} / ${snapshot.message}`
    observability.textContent = renderCandidateToText(snapshot)
  }
  publish()

  return {
    canvasMount,
    getSnapshot: () => snapshot,
    renderText: () => renderCandidateToText(snapshot),
    setState: (transition) => {
      if (destroyed) {
        throw new Error('Cannot update a destroyed Deep Space candidate shell')
      }
      snapshot = transitionCandidateShell(snapshot, transition)
      publish()
      return snapshot
    },
    destroy: () => {
      if (destroyed) return
      destroyed = true
      if (shell.parentNode === host) shell.remove()
    },
  }
}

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

export type CandidateShellControl = Pick<
  HTMLButtonElement,
  'addEventListener' | 'blur' | 'removeEventListener'
>

export interface CandidateShellControls {
  readonly approach: CandidateShellControl
  readonly fullscreen: CandidateShellControl
  readonly manual: CandidateShellControl
  readonly pointerLock: CandidateShellControl
}

export interface CandidateShellController {
  readonly canvasMount: HTMLElement
  readonly controls: CandidateShellControls
  getSnapshot(): CandidateShellSnapshot
  renderText(): string
  setState(transition: CandidateShellTransition): CandidateShellSnapshot
  setRuntimeText(text: string): void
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
  let runtimeText: string | undefined

  const shell = document.createElement('section')
  shell.className = 'candidate-shell'
  shell.dataset.atlasDeepSpaceCandidate = 'candidate-s'
  shell.dataset.rendererDecisionIsolation = 'renderer-decision-isolated'

  const header = document.createElement('header')
  header.className = 'candidate-shell__header'

  const identity = document.createElement('div')
  identity.className = 'candidate-shell__identity'
  identity.innerHTML = [
    '<span class="candidate-shell__eyebrow">Atlas</span>',
    '<strong>Deep Space</strong>',
  ].join('')

  const isolation = document.createElement('span')
  isolation.className = 'candidate-shell__isolation'
  isolation.textContent = 'Candidate renderer study'

  const status = document.createElement('output')
  status.className = 'candidate-shell__status'
  status.setAttribute('aria-live', 'polite')

  header.append(identity, isolation, status)

  const canvasMount = document.createElement('div')
  canvasMount.className = 'candidate-shell__canvas-mount'
  canvasMount.dataset.atlasCanvasMount = 'reserved'
  canvasMount.setAttribute('aria-label', 'Deep Space renderer mount')

  const targetGuide = document.createElement('div')
  targetGuide.className = 'candidate-shell__target-guide'
  targetGuide.textContent = 'AI Research · Planetary approach'

  const inputGuide = document.createElement('div')
  inputGuide.className = 'candidate-shell__input-guide'
  inputGuide.textContent = 'Mouse steer · W thrust · Shift boost · Ctrl descend · Space ascend · X brake'

  const hud = document.createElement('aside')
  hud.className = 'candidate-shell__hud'

  const telemetry = document.createElement('div')
  telemetry.className = 'candidate-shell__telemetry'

  const observability = document.createElement('pre')
  observability.className = 'candidate-shell__observability'
  observability.dataset.atlasTextObservability = 'v1'

  const controlsRoot = document.createElement('div')
  controlsRoot.className = 'candidate-shell__controls'
  controlsRoot.setAttribute('aria-label', 'Deep Space candidate controls')

  const createControl = (
    action: string,
    label: string,
    title: string,
  ): HTMLButtonElement => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'candidate-shell__control'
    button.dataset.candidateAction = action
    button.textContent = label
    button.setAttribute('title', title)
    return button
  }
  const controls = Object.freeze({
    pointerLock: createControl('pointer-lock', 'Assisted flight', 'Capture mouse for assisted heading control'),
    approach: createControl('approach', 'Approach AI Research', 'Select AI Research and resume autopilot'),
    manual: createControl('manual', 'Manual', 'Take manual flight control'),
    fullscreen: createControl('fullscreen', 'Fullscreen', 'Toggle fullscreen'),
  })
  controlsRoot.append(
    controls.pointerLock,
    controls.approach,
    controls.manual,
    controls.fullscreen,
  )
  telemetry.append(observability)
  hud.append(controlsRoot, telemetry)

  shell.append(header, canvasMount, targetGuide, inputGuide, hud)
  host.replaceChildren(shell)

  const publish = () => {
    shell.dataset.candidateStatus = snapshot.status
    const statusLabel = snapshot.status[0]!.toUpperCase() + snapshot.status.slice(1)
    status.textContent = `${statusLabel} · ${snapshot.message}`
    observability.textContent = runtimeText ?? renderCandidateToText(snapshot)
  }
  publish()

  return {
    canvasMount,
    controls,
    getSnapshot: () => snapshot,
    renderText: () => runtimeText ?? renderCandidateToText(snapshot),
    setState: (transition) => {
      if (destroyed) {
        throw new Error('Cannot update a destroyed Deep Space candidate shell')
      }
      snapshot = transitionCandidateShell(snapshot, transition)
      publish()
      return snapshot
    },
    setRuntimeText: (text) => {
      if (destroyed) {
        throw new Error('Cannot update a destroyed Deep Space candidate shell')
      }
      runtimeText = text
      publish()
    },
    destroy: () => {
      if (destroyed) return
      destroyed = true
      if (shell.parentNode === host) shell.remove()
    },
  }
}

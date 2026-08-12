import type {
  CandidateShellController,
  CandidateShellStatus,
  CandidateShellTransition,
} from './candidateShell.ts'
import type {
  CandidateSpaceRuntime,
  CandidateSpaceRuntimeSnapshot,
} from './candidateSpaceRuntime.ts'

type FullscreenDocument = Readonly<{
  readonly fullscreenElement: unknown
  exitFullscreen(): Promise<void>
}>

type FullscreenTarget = Readonly<{
  requestFullscreen(): Promise<void>
}>

export type CandidateSpacePageOptions = Readonly<{
  shell: CandidateShellController
  runtime: CandidateSpaceRuntime
  fullscreenDocument: FullscreenDocument
  fullscreenTarget: FullscreenTarget
}>

export type CandidateSpacePageController = Readonly<{
  ready: Promise<void>
  dispose(): void
}>

function safeMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function shellStatus(status: CandidateSpaceRuntimeSnapshot['status']): CandidateShellStatus {
  switch (status) {
    case 'created':
      return 'compatibility'
    case 'initializing':
      return 'loading'
    case 'ready':
    case 'running':
      return 'ready'
    case 'error':
    case 'disposed':
      return 'error'
  }
}

export function connectCandidateSpacePage(
  options: CandidateSpacePageOptions,
): CandidateSpacePageController {
  const { shell, runtime } = options
  let disposed = false

  const updateShell = (transition: CandidateShellTransition): void => {
    if (disposed) return
    shell.setState(transition)
    shell.setRuntimeText(runtime.renderText())
  }

  const unsubscribe = runtime.subscribe((snapshot) => {
    updateShell({
      status: shellStatus(snapshot.status),
      message: snapshot.message,
    })
  })

  const reportActionError = (error: unknown): void => {
    if (disposed) return
    updateShell({
      status: runtime.getSnapshot().status === 'error' ? 'error' : 'ready',
      message: safeMessage(error),
    })
  }

  const runAction = (action: () => void): void => {
    try {
      action()
    } catch (error) {
      reportActionError(error)
    }
  }

  const handleApproach = (): void => {
    runAction(() => {
      runtime.selectAiResearch()
      runtime.resumeAutopilot()
    })
  }
  const handleManual = (): void => runAction(() => runtime.setManual())
  const handlePointerLock = (): void => {
    runAction(() => runtime.setManual())
    void runtime.requestPointerLock().catch(reportActionError)
  }
  const handleFullscreen = (): void => {
    const operation = options.fullscreenDocument.fullscreenElement
      ? options.fullscreenDocument.exitFullscreen()
      : options.fullscreenTarget.requestFullscreen()
    void operation.catch(reportActionError)
  }

  const bindAction = (
    control: typeof shell.controls.approach,
    action: () => void,
  ) => [
    control,
    () => {
      control.blur()
      action()
    },
  ] as const
  const bindings = [
    bindAction(shell.controls.approach, handleApproach),
    bindAction(shell.controls.manual, handleManual),
    bindAction(shell.controls.pointerLock, handlePointerLock),
    bindAction(shell.controls.fullscreen, handleFullscreen),
  ] as const
  for (const [control, listener] of bindings) {
    control.addEventListener('click', listener)
  }

  const ready = (async () => {
    try {
      await runtime.initialize()
      if (!disposed) runtime.start()
    } catch (error) {
      if (!disposed) {
        updateShell({ status: 'error', message: safeMessage(error) })
      }
    }
  })()

  return Object.freeze({
    ready,
    dispose() {
      if (disposed) return
      disposed = true
      const errors: unknown[] = []
      for (const [control, listener] of bindings) {
        try {
          control.removeEventListener('click', listener)
        } catch (error) {
          errors.push(error)
        }
      }
      try {
        unsubscribe()
      } catch (error) {
        errors.push(error)
      }
      try {
        runtime.dispose()
      } catch (error) {
        errors.push(error)
      }
      try {
        shell.destroy()
      } catch (error) {
        errors.push(error)
      }
      if (errors.length === 1) throw errors[0]
      if (errors.length > 1) {
        throw new AggregateError(errors, 'Deep Space candidate page cleanup failed.')
      }
    },
  })
}

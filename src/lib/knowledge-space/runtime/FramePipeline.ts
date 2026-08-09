export const FRAME_PHASES = Object.freeze([
  'input',
  'flight',
  'pre-physics',
  'physics',
  'sync',
  'navigation',
  'camera',
  'effects',
  'render',
] as const)

export type FramePhase = (typeof FRAME_PHASES)[number]

export type FramePipelineStep<Context> = {
  phase: FramePhase
  priority?: number
  update: (context: Context) => void | Promise<void>
  dispose?: () => void | Promise<void>
}

type RegisteredStep<Context> = FramePipelineStep<Context> & {
  order: number
}

const phaseOrder = new Map<FramePhase, number>(
  FRAME_PHASES.map((phase, index) => [phase, index])
)

export class FramePipeline<Context = void> {
  private readonly steps: RegisteredStep<Context>[] = []
  private nextOrder = 0
  private disposed = false
  private activeUpdate: Promise<void> | undefined
  private disposePromise: Promise<void> | undefined

  add(step: FramePipelineStep<Context>): void {
    if (this.disposed) {
      throw new Error('Cannot add a frame step after the pipeline is disposed.')
    }
    if (!phaseOrder.has(step.phase)) {
      throw new TypeError(`Unsupported frame phase: ${String(step.phase)}`)
    }

    this.steps.push({ ...step, order: this.nextOrder })
    this.nextOrder += 1
  }

  update(context: Context): Promise<void> {
    if (this.disposed) return Promise.resolve()
    if (this.activeUpdate) {
      return Promise.reject(
        new Error('FramePipeline update already in progress.')
      )
    }

    const update = Promise.resolve().then(() => this.runUpdate(context))
    this.activeUpdate = update
    void update.then(
      () => this.clearActiveUpdate(update),
      () => this.clearActiveUpdate(update)
    )
    return update
  }

  dispose(): Promise<void> {
    if (this.disposePromise) return this.disposePromise

    this.disposed = true
    this.disposePromise = this.disposeAfterUpdate(this.activeUpdate)
    return this.disposePromise
  }

  private async runUpdate(context: Context): Promise<void> {
    for (const step of this.orderedSteps()) {
      await step.update(context)
    }
  }

  private clearActiveUpdate(update: Promise<void>): void {
    if (this.activeUpdate === update) this.activeUpdate = undefined
  }

  private orderedSteps(): RegisteredStep<Context>[] {
    return [...this.steps].sort((left, right) => {
      const phaseDifference =
        (phaseOrder.get(left.phase) ?? Number.MAX_SAFE_INTEGER) -
        (phaseOrder.get(right.phase) ?? Number.MAX_SAFE_INTEGER)
      if (phaseDifference !== 0) return phaseDifference

      const priorityDifference = (left.priority ?? 0) - (right.priority ?? 0)
      if (priorityDifference !== 0) return priorityDifference

      return left.order - right.order
    })
  }

  private async disposeSteps(): Promise<void> {
    const reverseExecutionOrder = this.orderedSteps().reverse()
    let firstError: unknown

    for (const step of reverseExecutionOrder) {
      try {
        await step.dispose?.()
      } catch (error) {
        firstError ??= error
      }
    }

    this.steps.length = 0
    if (firstError !== undefined) throw firstError
  }

  private async disposeAfterUpdate(
    activeUpdate: Promise<void> | undefined
  ): Promise<void> {
    try {
      await activeUpdate
    } catch {
      // The update caller owns its rejection; cleanup must still proceed.
    }

    await this.disposeSteps()
  }
}

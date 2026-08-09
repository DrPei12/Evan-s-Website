export type RuntimeLifecycleStatus =
  | 'idle'
  | 'initializing'
  | 'initialized'
  | 'starting'
  | 'running'
  | 'cancelling'
  | 'disposed'
  | 'failed'

export type RuntimeLifecycleSnapshot = Readonly<{
  status: RuntimeLifecycleStatus
  message?: string
}>

export type RuntimeLifecycleAdapter = {
  initialize: (signal: AbortSignal) => void | Promise<void>
  start: () => void | Promise<void>
  dispose: () => void | Promise<void>
}

const INITIALIZATION_FAILURE_MESSAGE = 'Runtime initialization failed.'
const START_FAILURE_MESSAGE = 'Runtime failed to start.'
const DISPOSAL_FAILURE_MESSAGE = 'Runtime cleanup failed.'

type DeferredOperation = Readonly<{
  promise: Promise<void>
  resolve: () => void
  reject: (reason: unknown) => void
}>

function createDeferredOperation(): DeferredOperation {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return Object.freeze({ promise, resolve, reject })
}

export class RuntimeLifecycleCoordinator {
  private readonly adapter: RuntimeLifecycleAdapter
  private snapshot: RuntimeLifecycleSnapshot = Object.freeze({ status: 'idle' })
  private abortController: AbortController | undefined
  private initializationPromise: Promise<void> | undefined
  private startPromise: Promise<void> | undefined
  private disposePromise: Promise<void> | undefined
  private adapterDisposePromise: Promise<void> | undefined
  private disposeRequested = false

  constructor(adapter: RuntimeLifecycleAdapter) {
    this.adapter = adapter
  }

  getSnapshot(): RuntimeLifecycleSnapshot {
    return this.snapshot
  }

  initialize(): Promise<void> {
    if (this.snapshot.status !== 'idle') {
      return Promise.reject(
        new Error(
          `Runtime cannot initialize from ${this.snapshot.status} state.`
        )
      )
    }

    const abortController = new AbortController()
    this.abortController = abortController
    this.setSnapshot('initializing')

    const trackedInitialization = createDeferredOperation()
    this.initializationPromise = trackedInitialization.promise
    const initialization = (async () => {
      try {
        await this.adapter.initialize(abortController.signal)
      } catch {
        if (this.disposeRequested && abortController.signal.aborted) return

        this.setSnapshot('failed', INITIALIZATION_FAILURE_MESSAGE)
        throw new Error(INITIALIZATION_FAILURE_MESSAGE)
      }

      if (!this.disposeRequested) {
        this.setSnapshot('initialized')
      }
    })()
    void initialization.then(
      trackedInitialization.resolve,
      trackedInitialization.reject
    )
    return trackedInitialization.promise
  }

  start(): Promise<void> {
    if (this.startPromise) return this.startPromise

    if (this.snapshot.status !== 'initialized') {
      return Promise.reject(
        new Error(`Runtime cannot start from ${this.snapshot.status} state.`)
      )
    }

    this.setSnapshot('starting')
    const trackedStart = createDeferredOperation()
    this.startPromise = trackedStart.promise
    const starting = (async () => {
      try {
        await this.adapter.start()
      } catch {
        if (this.disposeRequested) return

        this.setSnapshot('failed', START_FAILURE_MESSAGE)
        throw new Error(START_FAILURE_MESSAGE)
      }

      if (!this.disposeRequested) {
        this.setSnapshot('running')
      }
    })()
    void starting.then(trackedStart.resolve, trackedStart.reject)
    return trackedStart.promise
  }

  dispose(): Promise<void> {
    if (this.disposePromise) return this.disposePromise

    this.disposeRequested = true
    this.abortController?.abort()
    this.setSnapshot('cancelling')

    const disposal = (async () => {
      await Promise.allSettled([
        this.initializationPromise,
        this.startPromise,
      ].filter((operation): operation is Promise<void> => operation !== undefined))

      try {
        await this.disposeAdapterOnce()
      } catch {
        this.setSnapshot('failed', DISPOSAL_FAILURE_MESSAGE)
        throw new Error(DISPOSAL_FAILURE_MESSAGE)
      }

      this.setSnapshot('disposed')
    })()

    this.disposePromise = disposal
    return disposal
  }

  private disposeAdapterOnce(): Promise<void> {
    if (!this.adapterDisposePromise) {
      try {
        this.adapterDisposePromise = Promise.resolve(this.adapter.dispose())
      } catch {
        this.adapterDisposePromise = Promise.reject(
          new Error(DISPOSAL_FAILURE_MESSAGE)
        )
      }
    }

    return this.adapterDisposePromise
  }

  private setSnapshot(status: RuntimeLifecycleStatus, message?: string): void {
    this.snapshot = Object.freeze(
      message === undefined ? { status } : { status, message }
    )
  }
}

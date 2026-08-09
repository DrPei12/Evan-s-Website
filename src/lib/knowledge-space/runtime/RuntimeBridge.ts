export type RendererNeutralPrimitive = string | number | boolean | null

export type RendererNeutralValue =
  | RendererNeutralPrimitive
  | readonly RendererNeutralValue[]
  | { readonly [key: string]: RendererNeutralValue }

export type RendererNeutralSnapshot = Readonly<{
  [key: string]: RendererNeutralValue
}>

export type RuntimeBridgeSubscriber<Snapshot extends RendererNeutralSnapshot> = (
  snapshot: Readonly<Snapshot>
) => void

function isRendererNeutralValue(
  value: unknown,
  ancestors: WeakSet<object>
): value is RendererNeutralValue {
  if (value === null) return true

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return true
  }

  if (typeof value !== 'object') return false
  if (ancestors.has(value)) return false

  ancestors.add(value)
  const valid = Array.isArray(value)
    ? value.every((entry) => isRendererNeutralValue(entry, ancestors))
    : (Object.getPrototypeOf(value) === Object.prototype ||
        Object.getPrototypeOf(value) === null) &&
      Object.values(value).every((entry) =>
        isRendererNeutralValue(entry, ancestors)
      )
  ancestors.delete(value)

  return valid
}

function cloneAndFreezeValue(
  value: RendererNeutralValue
): RendererNeutralValue {
  if (value === null || typeof value !== 'object') return value

  if (Array.isArray(value)) {
    return Object.freeze(value.map((entry) => cloneAndFreezeValue(entry)))
  }

  return Object.freeze(
    Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        cloneAndFreezeValue(entry),
      ])
    )
  )
}

function freezeSnapshot<Snapshot extends RendererNeutralSnapshot>(
  snapshot: Snapshot
): Readonly<Snapshot> {
  if (!isRendererNeutralValue(snapshot, new WeakSet<object>())) {
    throw new TypeError(
      'RuntimeBridge snapshots must contain renderer-neutral data only.'
    )
  }

  return cloneAndFreezeValue(snapshot) as Readonly<Snapshot>
}

export class RuntimeBridge<Snapshot extends RendererNeutralSnapshot> {
  private currentSnapshot: Readonly<Snapshot>
  private readonly subscribers = new Set<RuntimeBridgeSubscriber<Snapshot>>()
  private disposed = false

  constructor(initialSnapshot: Snapshot) {
    this.currentSnapshot = freezeSnapshot(initialSnapshot)
  }

  getSnapshot(): Readonly<Snapshot> {
    return this.currentSnapshot
  }

  subscribe(subscriber: RuntimeBridgeSubscriber<Snapshot>): () => void {
    this.assertActive('subscribe')
    this.subscribers.add(subscriber)
    try {
      subscriber(this.currentSnapshot)
    } catch (error) {
      this.subscribers.delete(subscriber)
      throw error
    }

    return () => {
      this.subscribers.delete(subscriber)
    }
  }

  publish(snapshot: Snapshot): void {
    this.assertActive('publish')
    this.currentSnapshot = freezeSnapshot(snapshot)
    let firstError: unknown
    let subscriberFailed = false

    for (const subscriber of [...this.subscribers]) {
      try {
        subscriber(this.currentSnapshot)
      } catch (error) {
        if (!subscriberFailed) {
          firstError = error
          subscriberFailed = true
        }
      }
    }

    if (subscriberFailed) throw firstError
  }

  dispose(): void {
    if (this.disposed) return

    this.disposed = true
    this.subscribers.clear()
  }

  private assertActive(operation: string): void {
    if (this.disposed) {
      throw new Error(`Cannot ${operation} after RuntimeBridge is disposed.`)
    }
  }
}

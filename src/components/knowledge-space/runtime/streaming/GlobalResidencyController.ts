export type ResidencyPoolKind = 'mesh-texture'

export type ResidencyDemand = Readonly<{
  kind: ResidencyPoolKind
  demandScore: number
  minimumBytes: number
}>

export type ResidencySnapshot = Readonly<{
  residentBytes: number
  requested: number
  decoded: number
  resident: number
  evicted: number
}>

export interface ResidencyAdapter {
  readonly kind: ResidencyPoolKind
  applyGrant(bytes: number): void
  evictToGrant(): void
  snapshot(): ResidencySnapshot
  dispose(): void
}

export type GlobalResidencyControllerOptions = Readonly<{
  gpuBytes: number
}>

const SNAPSHOT_FIELDS = [
  'residentBytes',
  'requested',
  'decoded',
  'resident',
  'evicted',
] as const satisfies readonly (keyof ResidencySnapshot)[]

function assertByteCount(label: string, value: number): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer.`)
  }
}

function validateDemand(demand: ResidencyDemand): ResidencyDemand {
  if (demand.kind !== 'mesh-texture') {
    throw new RangeError(`Unknown residency kind "${String(demand.kind)}".`)
  }
  if (!Number.isFinite(demand.demandScore) || demand.demandScore < 0) {
    throw new RangeError('Residency demand score must be finite and non-negative.')
  }
  assertByteCount('Residency minimum bytes', demand.minimumBytes)
  return Object.freeze({
    kind: demand.kind,
    demandScore: demand.demandScore,
    minimumBytes: demand.minimumBytes,
  })
}

function validateSnapshot(snapshot: ResidencySnapshot): void {
  for (const field of SNAPSHOT_FIELDS) {
    assertByteCount(`Residency snapshot ${field}`, snapshot[field])
  }
}

export class GlobalResidencyController {
  private readonly gpuBytes: number
  private readonly adapters = new Map<ResidencyPoolKind, ResidencyAdapter>()
  private readonly demands = new Map<ResidencyPoolKind, ResidencyDemand>()
  private disposed = false

  constructor(options: GlobalResidencyControllerOptions) {
    assertByteCount('Global GPU budget', options.gpuBytes)
    if (options.gpuBytes === 0) {
      throw new RangeError('Global GPU budget must be greater than zero.')
    }
    this.gpuBytes = options.gpuBytes
  }

  register(adapter: ResidencyAdapter): void {
    this.assertActive()
    if (adapter.kind !== 'mesh-texture') {
      throw new RangeError(`Unknown residency kind "${String(adapter.kind)}".`)
    }
    if (this.adapters.has(adapter.kind)) {
      throw new Error(`Residency kind "${adapter.kind}" is already registered.`)
    }
    this.adapters.set(adapter.kind, adapter)
  }

  setDemand(demand: ResidencyDemand): void {
    this.assertActive()
    const canonical = validateDemand(demand)
    if (!this.adapters.has(canonical.kind)) {
      throw new Error(
        `Residency kind "${canonical.kind}" must be registered before demand.`
      )
    }
    this.demands.set(canonical.kind, canonical)
  }

  rebalance(): ReadonlyMap<ResidencyPoolKind, number> {
    this.assertActive()
    if (this.adapters.size === 0) {
      return new Map<ResidencyPoolKind, number>()
    }

    const entries = [...this.adapters.entries()]
    const demands = entries.map(([kind]) => {
      const demand = this.demands.get(kind)
      if (!demand) {
        throw new Error(`Residency kind "${kind}" has no current demand.`)
      }
      return demand
    })
    const minimumTotal = demands.reduce(
      (total, demand) => total + demand.minimumBytes,
      0
    )
    if (!Number.isSafeInteger(minimumTotal) || minimumTotal > this.gpuBytes) {
      throw new RangeError('Residency minimum exceeds the global GPU budget.')
    }

    const grants = new Map<ResidencyPoolKind, number>()
    for (const demand of demands) {
      grants.set(demand.kind, demand.minimumBytes)
    }

    let remaining = this.gpuBytes - minimumTotal
    const totalScore = demands.reduce(
      (total, demand) => total + demand.demandScore,
      0
    )
    if (!Number.isFinite(totalScore)) {
      throw new RangeError('Residency demand score total must be finite.')
    }
    for (let index = 0; index < demands.length; index += 1) {
      const demand = demands[index]
      const isLast = index === demands.length - 1
      const share =
        isLast || totalScore === 0
          ? remaining
          : Math.floor(remaining * (demand.demandScore / totalScore))
      grants.set(demand.kind, (grants.get(demand.kind) ?? 0) + share)
      remaining -= share
    }

    for (const [kind, adapter] of entries) {
      adapter.applyGrant(grants.get(kind) ?? 0)
    }
    for (const [, adapter] of entries) {
      adapter.evictToGrant()
    }

    let measuredTotal = 0
    for (const [kind, adapter] of entries) {
      const snapshot = adapter.snapshot()
      validateSnapshot(snapshot)
      const grant = grants.get(kind) ?? 0
      if (snapshot.residentBytes > grant) {
        throw new RangeError(
          `Residency kind "${kind}" remains above its applied grant.`
        )
      }
      measuredTotal += snapshot.residentBytes
    }
    if (!Number.isSafeInteger(measuredTotal) || measuredTotal > this.gpuBytes) {
      throw new RangeError('Measured residency exceeds the global GPU budget.')
    }

    return new Map(grants)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    let firstError: unknown
    for (const adapter of this.adapters.values()) {
      try {
        adapter.dispose()
      } catch (error) {
        firstError ??= error
      }
    }
    this.adapters.clear()
    this.demands.clear()
    if (firstError !== undefined) throw firstError
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('GlobalResidencyController is disposed.')
    }
  }
}

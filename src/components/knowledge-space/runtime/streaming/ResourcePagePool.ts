import type {
  ResidencyAdapter,
  ResidencySnapshot,
} from './GlobalResidencyController.ts'

export type ResourcePageDescriptor = Readonly<{
  id: string
  bytes: number
}>

export type ResourcePagePoolSnapshot = ResidencySnapshot &
  Readonly<{
    failed: number
  }>

export type ResourcePagePoolOptions = Readonly<{
  capacity: number
  onEvict: (page: ResourcePageDescriptor) => void
}>

type ResourcePageState =
  | 'requested'
  | 'decoded'
  | 'resident'
  | 'evicted'
  | 'failed'

type ResourcePageRecord = {
  readonly page: ResourcePageDescriptor
  state: ResourcePageState
  slot: number | null
  lastUsed: number
  order: number
  pinned: boolean
}

function canonicalPage(page: ResourcePageDescriptor): ResourcePageDescriptor {
  if (typeof page.id !== 'string' || page.id.trim().length === 0) {
    throw new TypeError('Resource page id must be non-empty.')
  }
  if (!Number.isSafeInteger(page.bytes) || page.bytes <= 0) {
    throw new RangeError('Resource page bytes must be a positive safe integer.')
  }
  return Object.freeze({ id: page.id, bytes: page.bytes })
}

function assertAccessTime(lastUsed: number): void {
  if (!Number.isFinite(lastUsed) || lastUsed < 0) {
    throw new RangeError('Resource page access time must be finite and non-negative.')
  }
}

function assertGrant(bytes: number): void {
  if (!Number.isSafeInteger(bytes) || bytes < 0) {
    throw new RangeError('Resource page grant must be a non-negative safe integer.')
  }
}

export class ResourcePagePool implements ResidencyAdapter {
  readonly kind = 'mesh-texture' as const

  private readonly slots: Array<string | null>
  private readonly records = new Map<string, ResourcePageRecord>()
  private readonly onEvict: (page: ResourcePageDescriptor) => void
  private nextOrder = 0
  private grantBytes = Number.MAX_SAFE_INTEGER
  private evictedCount = 0
  private disposed = false

  constructor(options: ResourcePagePoolOptions) {
    if (!Number.isSafeInteger(options.capacity) || options.capacity <= 0) {
      throw new RangeError('Resource page capacity must be a positive safe integer.')
    }
    if (typeof options.onEvict !== 'function') {
      throw new TypeError('Resource page eviction callback is required.')
    }
    this.slots = Array.from({ length: options.capacity }, () => null)
    this.onEvict = options.onEvict
  }

  request(page: ResourcePageDescriptor): void {
    this.assertActive()
    const canonical = canonicalPage(page)
    const existing = this.records.get(canonical.id)
    if (existing) {
      this.assertMatchingBytes(existing, canonical)
      if (existing.state === 'resident') {
        throw new Error(`Resource page "${canonical.id}" is already resident.`)
      }
      if (existing.state === 'requested' || existing.state === 'decoded') return
      existing.state = 'requested'
      existing.pinned = false
      return
    }
    this.records.set(canonical.id, {
      page: canonical,
      state: 'requested',
      slot: null,
      lastUsed: 0,
      order: this.takeOrder(),
      pinned: false,
    })
  }

  markDecoded(id: string): void {
    this.assertActive()
    const record = this.requireRecord(id)
    if (record.state === 'decoded') return
    if (record.state !== 'requested') {
      throw new Error(`Resource page "${id}" is not awaiting decode completion.`)
    }
    record.state = 'decoded'
  }

  markFailed(id: string): void {
    this.assertActive()
    const record = this.requireRecord(id)
    if (record.state === 'failed') return
    if (record.state !== 'requested' && record.state !== 'decoded') {
      throw new Error(`Resource page "${id}" cannot fail from ${record.state}.`)
    }
    record.state = 'failed'
  }

  resident(page: ResourcePageDescriptor, lastUsed: number): void {
    this.assertActive()
    assertAccessTime(lastUsed)
    const canonical = canonicalPage(page)
    const existing = this.records.get(canonical.id)
    if (existing?.state === 'resident') {
      this.assertMatchingBytes(existing, canonical)
      this.touch(canonical.id, lastUsed)
      return
    }
    if (existing) this.assertMatchingBytes(existing, canonical)

    let slot = this.slots.indexOf(null)
    let victim: ResourcePageRecord | undefined
    if (slot < 0) {
      victim = this.oldestUnpinnedResident()
      if (!victim || victim.slot === null) {
        throw new Error('Resource page capacity is exhausted by pinned pages.')
      }
      slot = victim.slot
    }

    const retainedBytes =
      this.residentBytes() - (victim?.page.bytes ?? 0)
    if (canonical.bytes > Number.MAX_SAFE_INTEGER - retainedBytes) {
      throw new RangeError('Resident resource byte count exceeds safe range.')
    }
    if (victim) this.onEvict(victim.page)
    if (victim) this.commitEviction(victim)
    const order = this.takeOrder()
    const record: ResourcePageRecord = existing ?? {
      page: canonical,
      state: 'resident',
      slot,
      lastUsed,
      order,
      pinned: false,
    }
    record.state = 'resident'
    record.slot = slot
    record.lastUsed = lastUsed
    record.order = order
    record.pinned = false
    this.records.set(canonical.id, record)
    this.slots[slot] = canonical.id
  }

  touch(id: string, lastUsed: number): void {
    this.assertActive()
    assertAccessTime(lastUsed)
    const record = this.requireResident(id)
    record.lastUsed = lastUsed
    record.order = this.takeOrder()
  }

  pin(id: string): void {
    this.assertActive()
    this.requireResident(id).pinned = true
  }

  unpin(id: string): void {
    this.assertActive()
    this.requireResident(id).pinned = false
  }

  applyGrant(bytes: number): void {
    this.assertActive()
    assertGrant(bytes)
    this.grantBytes = bytes
  }

  evictToGrant(): void {
    this.assertActive()
    while (this.residentBytes() > this.grantBytes) {
      const victim = this.oldestUnpinnedResident()
      if (!victim) {
        throw new Error(
          'Pinned resource pages exceed the applied residency grant.'
        )
      }
      this.onEvict(victim.page)
      this.commitEviction(victim)
    }
  }

  snapshot(): ResourcePagePoolSnapshot {
    const counts = {
      requested: 0,
      decoded: 0,
      resident: 0,
      failed: 0,
    }
    for (const record of this.records.values()) {
      if (record.state === 'requested') counts.requested += 1
      if (record.state === 'decoded') counts.decoded += 1
      if (record.state === 'resident') counts.resident += 1
      if (record.state === 'failed') counts.failed += 1
    }
    return Object.freeze({
      residentBytes: this.residentBytes(),
      requested: counts.requested,
      decoded: counts.decoded,
      resident: counts.resident,
      evicted: this.evictedCount,
      failed: counts.failed,
    })
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    let firstError: unknown
    const residents = [...this.records.values()].filter(
      (record) => record.state === 'resident'
    )
    for (const record of residents) {
      try {
        this.onEvict(record.page)
      } catch (error) {
        firstError ??= error
      }
      this.evictedCount += 1
    }
    this.records.clear()
    this.slots.fill(null)
    this.grantBytes = 0
    if (firstError !== undefined) throw firstError
  }

  private commitEviction(record: ResourcePageRecord): void {
    if (record.slot !== null) this.slots[record.slot] = null
    record.state = 'evicted'
    record.slot = null
    record.pinned = false
    this.evictedCount += 1
  }

  private oldestUnpinnedResident(): ResourcePageRecord | undefined {
    return [...this.records.values()]
      .filter((record) => record.state === 'resident' && !record.pinned)
      .sort(
        (left, right) =>
          left.lastUsed - right.lastUsed || left.order - right.order
      )[0]
  }

  private residentBytes(): number {
    let bytes = 0
    for (const record of this.records.values()) {
      if (record.state === 'resident') bytes += record.page.bytes
    }
    if (!Number.isSafeInteger(bytes)) {
      throw new RangeError('Resident resource byte count exceeds safe range.')
    }
    return bytes
  }

  private requireRecord(id: string): ResourcePageRecord {
    const record = this.records.get(id)
    if (!record) throw new Error(`Unknown resource page "${id}".`)
    return record
  }

  private requireResident(id: string): ResourcePageRecord {
    const record = this.requireRecord(id)
    if (record.state !== 'resident') {
      throw new Error(`Resource page "${id}" is not resident.`)
    }
    return record
  }

  private assertMatchingBytes(
    record: ResourcePageRecord,
    page: ResourcePageDescriptor
  ): void {
    if (record.page.bytes !== page.bytes) {
      throw new RangeError(`Resource page "${page.id}" changed byte size.`)
    }
  }

  private takeOrder(): number {
    if (!Number.isSafeInteger(this.nextOrder)) {
      throw new RangeError('Resource page access order is exhausted.')
    }
    const order = this.nextOrder
    this.nextOrder += 1
    return order
  }

  private assertActive(): void {
    if (this.disposed) throw new Error('ResourcePagePool is disposed.')
  }
}

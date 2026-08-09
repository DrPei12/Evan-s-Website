import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { REFERENCE_PC_BUDGET } from '../src/lib/knowledge-space/resourceBudget.ts'
import { scoreStreamingPage } from '../src/lib/knowledge-space/streamingPriority.ts'
import {
  GlobalResidencyController,
  type ResidencyAdapter,
} from '../src/components/knowledge-space/runtime/streaming/GlobalResidencyController.ts'
import { ResourcePagePool } from '../src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts'

test('reference profile exposes one immutable full-quality resource ceiling', () => {
  assert.deepEqual(REFERENCE_PC_BUDGET, {
    sceneProfile: 'full-quality',
    gpuBytes: 536_870_912,
    decodedCpuBytes: 805_306_368,
    inFlightBytes: 67_108_864,
    maxConcurrentRequests: 6,
  })
  assert.equal(Object.isFrozen(REFERENCE_PC_BUDGET), true)
})

test('screen contribution scoring is deterministic, bounded, and fail-closed', () => {
  const base = {
    projectedPixels: 80,
    centerWeight: 0.2,
    velocityAlignment: 0,
    targetWeight: 0,
    etaSeconds: 90,
  }
  const directed = {
    ...base,
    centerWeight: 1,
    velocityAlignment: 1,
    targetWeight: 1,
    etaSeconds: 8,
  }
  const snapshot = structuredClone(directed)

  assert.ok(scoreStreamingPage(directed) > scoreStreamingPage(base))
  assert.equal(
    scoreStreamingPage({
      ...directed,
      centerWeight: 5,
      velocityAlignment: 5,
      targetWeight: 5,
    }),
    scoreStreamingPage(directed)
  )
  assert.equal(scoreStreamingPage({ ...base, projectedPixels: -1 }), 0)
  assert.deepEqual(directed, snapshot)

  for (const invalid of [
    { ...base, projectedPixels: Number.NaN },
    { ...base, centerWeight: Number.POSITIVE_INFINITY },
    { ...base, velocityAlignment: Number.NEGATIVE_INFINITY },
    { ...base, targetWeight: Number.NaN },
    { ...base, etaSeconds: -1 },
  ]) {
    assert.throws(() => scoreStreamingPage(invalid), /finite|non-negative/i)
  }
})

test('fixed page pool evicts the least-recently-used unpinned page', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 2,
    onEvict: (page) => evicted.push(page.id),
  })

  pool.resident({ id: 'station:root', bytes: 64 }, 1)
  pool.resident({ id: 'planet:far', bytes: 64 }, 2)
  pool.touch('station:root', 3)
  pool.resident({ id: 'ship:detail', bytes: 64 }, 4)

  assert.deepEqual(evicted, ['planet:far'])
  assert.deepEqual(pool.snapshot(), {
    residentBytes: 128,
    requested: 0,
    decoded: 0,
    resident: 2,
    evicted: 1,
    failed: 0,
  })
})

test('page pool tracks neutral request states and preserves pinned minima', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 3,
    onEvict: (page) => evicted.push(page.id),
  })

  pool.request({ id: 'ship:coarse', bytes: 40 })
  pool.markDecoded('ship:coarse')
  pool.resident({ id: 'ship:coarse', bytes: 40 }, 1)
  pool.pin('ship:coarse')
  pool.resident({ id: 'station:detail', bytes: 40 }, 2)
  pool.resident({ id: 'planet:detail', bytes: 40 }, 3)
  pool.applyGrant(80)
  pool.evictToGrant()

  assert.deepEqual(evicted, ['station:detail'])
  assert.equal(pool.snapshot().residentBytes, 80)

  pool.applyGrant(39)
  assert.throws(() => pool.evictToGrant(), /pinned.*grant/i)
  assert.equal(pool.snapshot().residentBytes, 40)

  pool.request({ id: 'retryable', bytes: 8 })
  pool.markFailed('retryable')
  assert.equal(pool.snapshot().failed, 1)
})

test('capacity exhaustion by pinned pages is atomic and readable', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 1,
    onEvict: (page) => evicted.push(page.id),
  })
  pool.resident({ id: 'critical', bytes: 32 }, 1)
  pool.pin('critical')
  const before = pool.snapshot()

  assert.throws(
    () => pool.resident({ id: 'optional', bytes: 32 }, 2),
    /capacity.*pinned/i
  )
  assert.deepEqual(pool.snapshot(), before)
  assert.deepEqual(evicted, [])
})

test('aggregate resident byte overflow is rejected before pool mutation', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 2,
    onEvict: (page) => evicted.push(page.id),
  })
  pool.resident({ id: 'largest-safe-page', bytes: Number.MAX_SAFE_INTEGER }, 1)
  const before = pool.snapshot()

  assert.throws(
    () => pool.resident({ id: 'overflowing-page', bytes: 1 }, 2),
    /resident.*byte.*safe range/i
  )
  assert.deepEqual(pool.snapshot(), before)
  assert.deepEqual(evicted, [])
})

test('page pool disposal evicts every resident once and remains terminal', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 2,
    onEvict: (page) => evicted.push(page.id),
  })
  pool.resident({ id: 'a', bytes: 10 }, 1)
  pool.resident({ id: 'b', bytes: 20 }, 2)

  pool.dispose()
  pool.dispose()

  assert.deepEqual(evicted.sort(), ['a', 'b'])
  assert.equal(pool.snapshot().residentBytes, 0)
  assert.throws(
    () => pool.resident({ id: 'c', bytes: 10 }, 3),
    /disposed/i
  )
})

test('global residency applies one fixed grant and verifies measured bytes', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({
    capacity: 3,
    onEvict: (page) => evicted.push(page.id),
  })
  pool.resident({ id: 'coarse', bytes: 40 }, 1)
  pool.pin('coarse')
  pool.resident({ id: 'medium', bytes: 40 }, 2)
  pool.resident({ id: 'fine', bytes: 40 }, 3)

  const controller = new GlobalResidencyController({ gpuBytes: 100 })
  controller.register(pool)
  controller.setDemand({
    kind: 'mesh-texture',
    demandScore: 3,
    minimumBytes: 40,
  })
  const grants = controller.rebalance()

  assert.equal(grants.get('mesh-texture'), 100)
  assert.ok(pool.snapshot().residentBytes <= 100)
  assert.deepEqual(evicted, ['medium'])

  controller.dispose()
  controller.dispose()
  assert.equal(pool.snapshot().residentBytes, 0)
})

test('global residency fails before applying an impossible minimum', () => {
  let applied = 0
  const adapter: ResidencyAdapter = {
    kind: 'mesh-texture',
    applyGrant(bytes) {
      applied += bytes
    },
    evictToGrant() {},
    snapshot() {
      return {
        residentBytes: 0,
        requested: 0,
        decoded: 0,
        resident: 0,
        evicted: 0,
      }
    },
    dispose() {},
  }
  const controller = new GlobalResidencyController({ gpuBytes: 100 })
  controller.register(adapter)
  controller.setDemand({
    kind: 'mesh-texture',
    demandScore: 1,
    minimumBytes: 101,
  })

  assert.throws(() => controller.rebalance(), /minimum.*budget/i)
  assert.equal(applied, 0)
})

test('neutral residency source has no fetching, worker, renderer, or engine path', async () => {
  const sources = await Promise.all(
    [
      '../src/lib/knowledge-space/resourceBudget.ts',
      '../src/lib/knowledge-space/streamingPriority.ts',
      '../src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts',
      '../src/components/knowledge-space/runtime/streaming/GlobalResidencyController.ts',
    ].map((path) => readFile(new URL(path, import.meta.url), 'utf8'))
  )
  const source = sources.join('\n')

  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:fetch|Worker|WebAssembly|renderer|canvas|document|navigator|GPUDevice)\b/
  )
})

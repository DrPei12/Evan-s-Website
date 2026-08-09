import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'

import * as runtimeCore from '../src/lib/knowledge-space/runtime/index.ts'
import {
  FRAME_PHASES,
  FramePipeline,
} from '../src/lib/knowledge-space/runtime/FramePipeline.ts'
import { RuntimeBridge } from '../src/lib/knowledge-space/runtime/RuntimeBridge.ts'
import { RuntimeOwnershipGuard } from '../src/lib/knowledge-space/runtime/RuntimeOwnershipGuard.ts'
import {
  RuntimeLifecycleCoordinator,
  type RuntimeLifecycleAdapter,
} from '../src/lib/knowledge-space/runtime/RuntimeLifecycleCoordinator.ts'
import {
  evaluateRuntimeCompatibility,
  type RuntimeFeatureSnapshot,
} from '../src/lib/knowledge-space/runtime/compatibility.ts'

const compatibleFeatures = {
  browser: true,
  keyboard: true,
  mouse: true,
  pointerLock: true,
  canvas: true,
  requestAnimationFrame: true,
  webgpu: true,
  webgl2: true,
  reducedMotion: false,
} satisfies RuntimeFeatureSnapshot

test('FramePipeline runs stable phases and awaits priority-ordered updates', async () => {
  const events: string[] = []
  const pipeline = new FramePipeline<string[]>()

  pipeline.add({
    phase: 'render',
    update: (context) => {
      context.push('render')
    },
  })
  pipeline.add({
    phase: 'input',
    priority: 10,
    update: (context) => {
      context.push('input:10')
    },
  })
  pipeline.add({
    phase: 'input',
    priority: 0,
    update: (context) => {
      context.push('input:0:first')
    },
  })
  pipeline.add({
    phase: 'navigation',
    update: (context) => {
      context.push('navigation')
    },
  })
  pipeline.add({
    phase: 'physics',
    update: async (context) => {
      context.push('physics:start')
      await Promise.resolve()
      context.push('physics:end')
    },
  })
  for (const phase of [
    'flight',
    'pre-physics',
    'sync',
    'camera',
    'effects',
  ] as const) {
    pipeline.add({
      phase,
      update: (context) => {
        context.push(phase)
      },
    })
  }
  pipeline.add({
    phase: 'input',
    priority: 0,
    update: (context) => {
      context.push('input:0:second')
    },
  })

  await pipeline.update(events)

  assert.deepEqual(FRAME_PHASES, [
    'input',
    'flight',
    'pre-physics',
    'physics',
    'sync',
    'navigation',
    'camera',
    'effects',
    'render',
  ])
  assert.deepEqual(events, [
    'input:0:first',
    'input:0:second',
    'input:10',
    'flight',
    'pre-physics',
    'physics:start',
    'physics:end',
    'sync',
    'navigation',
    'camera',
    'effects',
    'render',
  ])
})

test('FramePipeline rejects stale broad and unknown phases before registration', () => {
  const pipeline = new FramePipeline<void>()

  for (const phase of ['simulation', 'presentation', 'unknown']) {
    assert.throws(
      () =>
        pipeline.add({
          phase: phase as never,
          update: () => undefined,
        }),
      /unsupported frame phase/i
    )
  }
})

test('FramePipeline disposes in reverse execution order exactly once', async () => {
  const disposals: string[] = []
  const pipeline = new FramePipeline<void>()

  pipeline.add({
    phase: 'render',
    update: () => undefined,
    dispose: () => {
      disposals.push('render')
    },
  })
  pipeline.add({
    phase: 'input',
    priority: 0,
    update: () => undefined,
    dispose: () => {
      disposals.push('input:first')
    },
  })
  pipeline.add({
    phase: 'input',
    priority: 0,
    update: () => undefined,
    dispose: async () => {
      await Promise.resolve()
      disposals.push('input:second')
    },
  })

  await pipeline.dispose()
  await pipeline.dispose()

  assert.deepEqual(disposals, [
    'render',
    'input:second',
    'input:first',
  ])
})

test('FramePipeline rejects additions and skips updates after disposal', async () => {
  let updates = 0
  const pipeline = new FramePipeline<void>()

  pipeline.add({
    phase: 'physics',
    update: () => {
      updates += 1
    },
  })
  await pipeline.dispose()

  assert.throws(
    () =>
      pipeline.add({
        phase: 'input',
        update: () => undefined,
      }),
    /disposed/i
  )
  await pipeline.update()
  assert.equal(updates, 0)
})

test('FramePipeline rejects a second update while one is in flight', async () => {
  let finishUpdate: (() => void) | undefined
  const updateGate = new Promise<void>((resolve) => {
    finishUpdate = resolve
  })
  let updateRuns = 0
  const pipeline = new FramePipeline<void>()
  pipeline.add({
    phase: 'physics',
    update: async () => {
      updateRuns += 1
      await updateGate
    },
  })

  const acceptedUpdate = pipeline.update()
  const overlappingUpdate = pipeline.update()
  assert.ok(finishUpdate)
  finishUpdate()
  const [acceptedResult, overlappingResult] = await Promise.allSettled([
    acceptedUpdate,
    overlappingUpdate,
  ])

  assert.equal(updateRuns, 1)
  assert.equal(acceptedResult.status, 'fulfilled')
  assert.equal(overlappingResult.status, 'rejected')
  if (overlappingResult.status === 'rejected') {
    assert.match(String(overlappingResult.reason), /update already in progress/i)
  }
})

test('FramePipeline rejects a synchronous nested update without recursive execution', async () => {
  type NestedOutcome =
    | { status: 'fulfilled' }
    | { status: 'rejected'; reason: unknown }

  let updateRuns = 0
  let nestedOutcome: Promise<NestedOutcome> | undefined
  const pipeline = new FramePipeline<void>()
  pipeline.add({
    phase: 'physics',
    update: () => {
      updateRuns += 1
      if (updateRuns !== 1) return

      nestedOutcome = pipeline.update().then(
        () => ({ status: 'fulfilled' as const }),
        (reason: unknown) => ({ status: 'rejected' as const, reason })
      )
    },
  })

  await pipeline.update()
  assert.ok(nestedOutcome)
  const outcome = await nestedOutcome

  assert.equal(updateRuns, 1)
  assert.equal(outcome.status, 'rejected')
  if (outcome.status === 'rejected') {
    assert.match(String(outcome.reason), /update already in progress/i)
  }
})

test('FramePipeline finishes an accepted frame before a synchronous dispose request', async () => {
  const events: string[] = []
  let disposal: Promise<void> | undefined
  const pipeline = new FramePipeline<void>()
  pipeline.add({
    phase: 'input',
    update: () => {
      events.push('frame:start')
      disposal = pipeline.dispose()
    },
    dispose: () => {
      events.push('dispose:input')
    },
  })
  pipeline.add({
    phase: 'render',
    update: () => {
      events.push('frame:end')
    },
    dispose: () => {
      events.push('dispose:render')
    },
  })

  await pipeline.update()
  assert.ok(disposal)
  await disposal

  assert.deepEqual(events, [
    'frame:start',
    'frame:end',
    'dispose:render',
    'dispose:input',
  ])
})

test('FramePipeline waits for a rejected update before disposing once', async () => {
  const events: string[] = []
  let failUpdate: ((reason: Error) => void) | undefined
  let markUpdateStarted: (() => void) | undefined
  const updateStarted = new Promise<void>((resolve) => {
    markUpdateStarted = resolve
  })
  const updateGate = new Promise<void>((_resolve, reject) => {
    failUpdate = reject
  })
  const pipeline = new FramePipeline<void>()
  pipeline.add({
    phase: 'physics',
    update: async () => {
      events.push('update:start')
      markUpdateStarted?.()
      await updateGate
    },
    dispose: () => {
      events.push('dispose')
    },
  })

  const update = pipeline.update()
  await updateStarted
  const disposal = pipeline.dispose()
  const beforeSettlement = [...events]

  assert.ok(failUpdate)
  failUpdate(new Error('update failed'))
  await assert.rejects(update, /update failed/)
  await disposal
  await pipeline.dispose()

  assert.deepEqual(beforeSettlement, ['update:start'])
  assert.deepEqual(events, ['update:start', 'dispose'])
})

test('RuntimeBridge deep-clones and deep-freezes published snapshots', () => {
  const nested = { distance: 10, waypoints: [1, 2] }
  const initial = { status: 'idle', nested }
  const bridge = new RuntimeBridge(initial)
  const received: Array<Readonly<typeof initial>> = []

  const unsubscribe = bridge.subscribe((snapshot) => {
    received.push(snapshot)
  })

  assert.equal(received.length, 1)
  assert.equal(received[0], bridge.getSnapshot())
  assert.notEqual(bridge.getSnapshot(), initial)
  assert.equal(Object.isFrozen(bridge.getSnapshot()), true)
  assert.equal(Object.isFrozen(bridge.getSnapshot().nested), true)
  assert.equal(Object.isFrozen(bridge.getSnapshot().nested.waypoints), true)

  nested.distance = 99
  nested.waypoints.push(3)
  assert.deepEqual(bridge.getSnapshot().nested, {
    distance: 10,
    waypoints: [1, 2],
  })

  const published = {
    status: 'running',
    nested: { distance: 8, waypoints: [3, 4] },
  }
  bridge.publish(published)
  assert.equal(received.length, 2)
  assert.equal(received[1], bridge.getSnapshot())
  assert.notEqual(bridge.getSnapshot(), published)
  assert.equal(Object.isFrozen(bridge.getSnapshot()), true)
  published.nested.distance = 0
  published.nested.waypoints.push(5)
  assert.deepEqual(bridge.getSnapshot().nested, {
    distance: 8,
    waypoints: [3, 4],
  })

  unsubscribe()
  bridge.publish({
    status: 'paused',
    nested: { distance: 8, waypoints: [3, 4] },
  })
  assert.equal(received.length, 2)

  let lateSnapshot: Readonly<typeof initial> | undefined
  bridge.subscribe((snapshot) => {
    lateSnapshot = snapshot
  })
  assert.equal(lateSnapshot, bridge.getSnapshot())
})

test('RuntimeBridge removes a subscriber whose immediate callback fails', () => {
  const bridge = new RuntimeBridge({ status: 'idle' })
  const immediateError = new Error('immediate callback failed')
  let calls = 0

  assert.throws(
    () =>
      bridge.subscribe(() => {
        calls += 1
        throw immediateError
      }),
    (error) => error === immediateError
  )

  let publishError: unknown
  try {
    bridge.publish({ status: 'running' })
  } catch (error) {
    publishError = error
  }

  assert.equal(publishError, undefined)
  assert.equal(calls, 1)
})

test('RuntimeBridge publishes to every subscriber before propagating the first error', () => {
  const bridge = new RuntimeBridge({ status: 'idle' })
  const firstError = new Error('first subscriber failed')
  const secondError = new Error('second subscriber failed')
  const events: string[] = []

  bridge.subscribe((snapshot) => {
    if (snapshot.status !== 'running') return
    events.push('first')
    throw firstError
  })
  bridge.subscribe((snapshot) => {
    if (snapshot.status !== 'running') return
    events.push('second')
    throw secondError
  })
  bridge.subscribe((snapshot) => {
    if (snapshot.status === 'running') events.push('third')
  })

  let publishedError: unknown
  try {
    bridge.publish({ status: 'running' })
  } catch (error) {
    publishedError = error
  }

  assert.equal(publishedError, firstError)
  assert.deepEqual(events, ['first', 'second', 'third'])
  assert.deepEqual(bridge.getSnapshot(), { status: 'running' })
})

test('RuntimeBridge clears listeners and rejects publishing or subscribing after disposal', () => {
  const bridge = new RuntimeBridge({ status: 'running' })
  let notifications = 0

  bridge.subscribe(() => {
    notifications += 1
  })
  bridge.dispose()
  bridge.dispose()

  assert.throws(() => bridge.publish({ status: 'stopped' }), /disposed/i)
  assert.throws(() => bridge.subscribe(() => undefined), /disposed/i)
  assert.equal(notifications, 1)
  assert.deepEqual(bridge.getSnapshot(), { status: 'running' })
})

test('RuntimeBridge rejects non-data runtime objects', () => {
  class GraphicsHandle {
    draw() {
      return undefined
    }
  }

  const invalidSnapshot = {
    status: 'running',
    resource: new GraphicsHandle(),
  } as unknown as { status: string; resource: string }

  assert.throws(
    () => new RuntimeBridge(invalidSnapshot),
    /renderer-neutral data/i
  )
})

test('RuntimeOwnershipGuard grants one combined canvas and GPU lease', () => {
  const guard = new RuntimeOwnershipGuard()
  const lease = guard.acquire('space-route')

  assert.equal(lease.canvasOwner, true)
  assert.equal(lease.gpuRuntimeOwner, true)
  assert.deepEqual(guard.getSnapshot(), {
    activeLeaseCount: 1,
    canvasOwnerCount: 1,
    gpuRuntimeOwnerCount: 1,
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
  })

  assert.throws(() => guard.acquire('second-route'), /already leased/i)
  assert.equal(guard.getSnapshot().maxCanvasCount <= 1, true)
  assert.equal(guard.getSnapshot().gpuRuntimeOverlapCount, 0)

  lease.release()
  lease.release()
  assert.deepEqual(guard.getSnapshot(), {
    activeLeaseCount: 0,
    canvasOwnerCount: 0,
    gpuRuntimeOwnerCount: 0,
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
  })

  const replacement = guard.acquire('replacement-route')
  lease.release()
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
  replacement.release()
})

test('compatibility accepts either graphics capability without choosing a backend', () => {
  const report = evaluateRuntimeCompatibility(() => ({
    ...compatibleFeatures,
    webgpu: false,
  }))

  assert.equal(report.status, 'supported')
  assert.equal(report.navigation, 'standard')
  assert.deepEqual(report.graphics, { webgpu: false, webgl2: true })
  assert.equal('backend' in report, false)
  assert.match(report.reasons.join(' '), /available/i)
})

test('compatibility treats reduced motion as degraded navigation, not incompatible', () => {
  const report = evaluateRuntimeCompatibility(() => ({
    ...compatibleFeatures,
    reducedMotion: true,
  }))

  assert.equal(report.status, 'degraded')
  assert.equal(report.navigation, 'reduced-motion')
  assert.match(report.reasons.join(' '), /reduced motion/i)
})

test('compatibility reports missing pointer lock as a readable incompatibility', () => {
  const report = evaluateRuntimeCompatibility(() => ({
    ...compatibleFeatures,
    pointerLock: false,
  }))

  assert.equal(report.status, 'incompatible')
  assert.equal(report.navigation, 'standard')
  assert.match(report.reasons.join(' '), /pointer lock.*required/i)
  assert.doesNotMatch(report.reasons.join(' '), /non-locking/i)
})

test('compatibility reports missing browser, input, frame, canvas, and graphics features', () => {
  const report = evaluateRuntimeCompatibility(() => ({
    ...compatibleFeatures,
    browser: false,
    mouse: false,
    canvas: false,
    requestAnimationFrame: false,
    webgpu: false,
    webgl2: false,
  }))
  const reasons = report.reasons.join(' ')

  assert.equal(report.status, 'incompatible')
  assert.match(reasons, /desktop browser/i)
  assert.match(reasons, /keyboard and mouse/i)
  assert.match(reasons, /canvas/i)
  assert.match(reasons, /animation frame/i)
  assert.match(reasons, /WebGPU or WebGL2/i)
})

test('RuntimeLifecycleCoordinator initializes, starts, and exposes presentable state', async () => {
  const calls: string[] = []
  const adapter: RuntimeLifecycleAdapter = {
    initialize: async (signal) => {
      assert.equal(signal.aborted, false)
      calls.push('initialize')
      await Promise.resolve()
    },
    start: () => {
      calls.push('start')
    },
    dispose: () => {
      calls.push('dispose')
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  assert.deepEqual(coordinator.getSnapshot(), { status: 'idle' })
  const initialization = coordinator.initialize()
  assert.deepEqual(coordinator.getSnapshot(), { status: 'initializing' })
  await initialization
  assert.deepEqual(coordinator.getSnapshot(), { status: 'initialized' })

  await coordinator.start()
  assert.deepEqual(coordinator.getSnapshot(), { status: 'running' })
  assert.equal(Object.isFrozen(coordinator.getSnapshot()), true)

  await coordinator.dispose()
  assert.deepEqual(coordinator.getSnapshot(), { status: 'disposed' })
  assert.deepEqual(calls, ['initialize', 'start', 'dispose'])
})

test('RuntimeLifecycleCoordinator reports initialization failure without leaking its cause', async () => {
  const privateResource = { secret: 'private-runtime-object' }
  let disposeCalls = 0
  const adapter: RuntimeLifecycleAdapter = {
    initialize: () => {
      throw Object.assign(new Error('private driver detail'), {
        privateResource,
      })
    },
    start: () => undefined,
    dispose: () => {
      disposeCalls += 1
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  await assert.rejects(
    coordinator.initialize(),
    /Runtime initialization failed\./
  )

  const snapshot = coordinator.getSnapshot()
  assert.deepEqual(snapshot, {
    status: 'failed',
    message: 'Runtime initialization failed.',
  })
  assert.equal('error' in snapshot, false)
  assert.equal(JSON.stringify(snapshot).includes('private'), false)

  await coordinator.dispose()
  assert.equal(disposeCalls, 1)
})

test('RuntimeLifecycleCoordinator aborts and waits when disposed during initialization', async () => {
  const events: string[] = []
  let settleInitialization: (() => void) | undefined
  let initializationSignal: AbortSignal | undefined
  const adapter: RuntimeLifecycleAdapter = {
    initialize: (signal) => {
      initializationSignal = signal
      events.push('initialize:start')
      signal.addEventListener(
        'abort',
        () => {
          events.push('initialize:abort')
        },
        { once: true }
      )

      return new Promise<void>((resolve) => {
        settleInitialization = () => {
          events.push('initialize:settled')
          resolve()
        }
      })
    },
    start: () => {
      events.push('start')
    },
    dispose: () => {
      events.push('adapter:dispose')
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  const initialization = coordinator.initialize()
  const disposal = coordinator.dispose()

  assert.equal(initializationSignal?.aborted, true)
  assert.deepEqual(coordinator.getSnapshot(), { status: 'cancelling' })
  await Promise.resolve()
  assert.deepEqual(events, ['initialize:start', 'initialize:abort'])

  assert.ok(settleInitialization)
  settleInitialization()
  await Promise.all([initialization, disposal])

  assert.deepEqual(events, [
    'initialize:start',
    'initialize:abort',
    'initialize:settled',
    'adapter:dispose',
  ])
  assert.deepEqual(coordinator.getSnapshot(), { status: 'disposed' })
})

test('RuntimeLifecycleCoordinator tracks initialization before invoking a reentrant adapter', async () => {
  const events: string[] = []
  let finishInitialization: (() => void) | undefined
  let disposal: Promise<void> | undefined
  const adapter: RuntimeLifecycleAdapter = {
    initialize: () => {
      events.push('initialize:start')
      disposal = coordinator.dispose()
      return new Promise<void>((resolve) => {
        finishInitialization = () => {
          events.push('initialize:settled')
          resolve()
        }
      })
    },
    start: () => undefined,
    dispose: () => {
      events.push('adapter:dispose')
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  const initialization = coordinator.initialize()
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.deepEqual(events, ['initialize:start'])

  assert.ok(finishInitialization)
  finishInitialization()
  await Promise.all([initialization, disposal])
  assert.deepEqual(events, [
    'initialize:start',
    'initialize:settled',
    'adapter:dispose',
  ])
})

test('RuntimeLifecycleCoordinator starts once and disposal waits for the shared start', async () => {
  let startCalls = 0
  let disposeCalls = 0
  let finishStart: (() => void) | undefined
  const startGate = new Promise<void>((resolve) => {
    finishStart = resolve
  })
  const adapter: RuntimeLifecycleAdapter = {
    initialize: () => undefined,
    start: () => {
      startCalls += 1
      return startGate
    },
    dispose: () => {
      disposeCalls += 1
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  await coordinator.initialize()
  const firstStart = coordinator.start()
  const secondStart = coordinator.start()

  assert.equal(firstStart, secondStart)
  assert.equal(startCalls, 1)
  assert.deepEqual(coordinator.getSnapshot(), { status: 'starting' })

  const disposal = coordinator.dispose()
  assert.equal(disposeCalls, 0)

  assert.ok(finishStart)
  finishStart()
  await Promise.all([firstStart, secondStart, disposal])

  assert.equal(disposeCalls, 1)
  assert.deepEqual(coordinator.getSnapshot(), { status: 'disposed' })
})

test('RuntimeLifecycleCoordinator tracks start before invoking a reentrant adapter', async () => {
  const events: string[] = []
  let finishStart: (() => void) | undefined
  let disposal: Promise<void> | undefined
  const adapter: RuntimeLifecycleAdapter = {
    initialize: () => undefined,
    start: () => {
      events.push('start:begin')
      disposal = coordinator.dispose()
      return new Promise<void>((resolve) => {
        finishStart = () => {
          events.push('start:settled')
          resolve()
        }
      })
    },
    dispose: () => {
      events.push('adapter:dispose')
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)
  await coordinator.initialize()

  const starting = coordinator.start()
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.deepEqual(events, ['start:begin'])

  assert.ok(finishStart)
  finishStart()
  await Promise.all([starting, disposal])
  assert.deepEqual(events, ['start:begin', 'start:settled', 'adapter:dispose'])
})

test('RuntimeLifecycleCoordinator shares concurrent disposal and disposes its adapter once', async () => {
  let disposeCalls = 0
  let finishDisposal: (() => void) | undefined
  let markDisposalStarted: (() => void) | undefined
  const disposalStarted = new Promise<void>((resolve) => {
    markDisposalStarted = resolve
  })
  const adapter: RuntimeLifecycleAdapter = {
    initialize: () => undefined,
    start: () => undefined,
    dispose: () => {
      disposeCalls += 1
      markDisposalStarted?.()
      return new Promise<void>((resolve) => {
        finishDisposal = resolve
      })
    },
  }
  const coordinator = new RuntimeLifecycleCoordinator(adapter)

  await coordinator.initialize()
  await coordinator.start()
  const firstDisposal = coordinator.dispose()
  const secondDisposal = coordinator.dispose()

  assert.equal(firstDisposal, secondDisposal)
  assert.deepEqual(coordinator.getSnapshot(), { status: 'cancelling' })
  await disposalStarted
  assert.equal(disposeCalls, 1)

  assert.ok(finishDisposal)
  finishDisposal()
  await Promise.all([firstDisposal, secondDisposal])
  await coordinator.dispose()

  assert.equal(disposeCalls, 1)
  assert.deepEqual(coordinator.getSnapshot(), { status: 'disposed' })
})

test('runtime index exposes the renderer-neutral core entry points', () => {
  assert.equal(runtimeCore.FramePipeline, FramePipeline)
  assert.equal(runtimeCore.RuntimeBridge, RuntimeBridge)
  assert.equal(
    runtimeCore.RuntimeLifecycleCoordinator,
    RuntimeLifecycleCoordinator
  )
  assert.equal(runtimeCore.RuntimeOwnershipGuard, RuntimeOwnershipGuard)
  assert.equal(
    runtimeCore.evaluateRuntimeCompatibility,
    evaluateRuntimeCompatibility
  )
})

test('runtime core stays free of renderer and UI framework imports or backend decisions', async () => {
  const runtimeDirectory = new URL(
    '../src/lib/knowledge-space/runtime/',
    import.meta.url
  )
  const files = (await readdir(runtimeDirectory)).filter((file) =>
    file.endsWith('.ts')
  )
  const sources = await Promise.all(
    files.map((file) => readFile(new URL(file, runtimeDirectory), 'utf8'))
  )
  const combinedSource = sources.join('\n')
  const forbiddenBackendTerms = [
    'webgpu' + '-mesh',
    'WebGPU' + 'Renderer',
    'split' + ' architecture',
  ]

  assert.doesNotMatch(
    combinedSource,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  for (const term of forbiddenBackendTerms) {
    assert.equal(combinedSource.includes(term), false)
  }
})

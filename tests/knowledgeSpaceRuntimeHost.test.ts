import assert from 'node:assert/strict'
import test from 'node:test'

import {
  SPACE_RUNTIME_SNAPSHOT_VERSION,
  createSpaceRuntimeMount,
  parseSpaceRuntimePublishedSnapshot,
  type SpaceRuntimePreflight,
  type SpaceRuntimeFactory,
  type SpaceRuntimeMount,
  type SpaceRuntimePort,
  type SpaceRuntimePublishedSnapshot,
} from '../src/components/knowledge-space/runtime/SpaceRuntimeTypes.ts'
import {
  SpaceHostController as RuntimeSpaceHostController,
  type SpaceHostControllerOptions,
} from '../src/components/knowledge-space/runtime/SpaceHostController.ts'
import type { RuntimeCompatibilityReport } from '../src/lib/knowledge-space/runtime/compatibility.ts'
import { RuntimeOwnershipGuard } from '../src/lib/knowledge-space/runtime/RuntimeOwnershipGuard.ts'
import type { LaunchIntent } from '../src/lib/knowledge-space/launchIntent.ts'

const exploreIntent: LaunchIntent = Object.freeze({
  version: 1,
  mode: 'explore',
  autopilot: false,
  source: 'orbit-hub',
})

const targetedIntent: LaunchIntent = Object.freeze({
  version: 1,
  mode: 'targeted',
  targetId: 'ai-research',
  autopilot: true,
  source: 'orbit-hub',
})

const loadingSnapshot = (): SpaceRuntimePublishedSnapshot => ({
  version: SPACE_RUNTIME_SNAPSHOT_VERSION,
  status: 'loading',
  speedMetersPerSecond: 0,
  controlMode: 'manual',
  autopilotPhase: null,
  selectedTargetId: null,
  entryReady: false,
  message: null,
})

const readySnapshot = (): SpaceRuntimePublishedSnapshot => ({
  version: SPACE_RUNTIME_SNAPSHOT_VERSION,
  status: 'ready',
  speedMetersPerSecond: 12.5,
  controlMode: 'autopilot',
  autopilotPhase: 'near-orbit-hold',
  selectedTargetId: 'ai-research',
  entryReady: true,
  message: null,
})

type ControlledPort = SpaceRuntimePort & {
  publish(snapshot: unknown): void
}

const runtimeMount: SpaceRuntimeMount = Object.freeze({
  attach: () => undefined,
  clear: () => undefined,
})

const supportedCompatibilityReport: RuntimeCompatibilityReport = Object.freeze({
  status: 'supported',
  navigation: 'standard',
  graphics: Object.freeze({ webgpu: true, webgl2: false }),
  reasons: Object.freeze([
    'Required desktop browser capabilities are available.',
  ]),
})

const supportedPreflight: SpaceRuntimePreflight = () =>
  supportedCompatibilityReport

type TestHostControllerOptions = Omit<
  SpaceHostControllerOptions,
  'preflight'
> &
  Readonly<{ preflight?: SpaceRuntimePreflight | null }>

class SpaceHostController extends RuntimeSpaceHostController {
  constructor(options: TestHostControllerOptions) {
    const preflight = Object.hasOwn(options, 'preflight')
      ? (options.preflight ?? null)
      : options.runtimeFactory === null
        ? null
        : supportedPreflight
    super({ ...options, preflight })
  }
}

test('runtime mount owns at most one attached node and can be reused after clear', () => {
  let children: HTMLElement[] = []
  const host = {
    replaceChildren: (...nodes: HTMLElement[]) => {
      children = nodes
    },
  } as unknown as HTMLElement
  const first = {} as HTMLElement
  const second = {} as HTMLElement
  const mount = createSpaceRuntimeMount(host)

  mount.attach(first)
  mount.attach(first)
  assert.deepEqual(children, [first])
  assert.throws(() => mount.attach(second), /already owns/i)
  assert.deepEqual(children, [first])

  mount.clear()
  mount.attach(second)
  assert.deepEqual(children, [second])
})

function createControlledPort(options?: {
  immediateSubscription?: boolean
  onSubscribe?: () => void
  onGetSnapshot?: () => void
  initialize?: (signal: AbortSignal) => void | Promise<void>
  start?: () => void | Promise<void>
  dispose?: () => void | Promise<void>
  unsubscribe?: () => void
  initialSnapshot?: unknown
  events?: string[]
}): ControlledPort {
  let snapshot: unknown = options?.initialSnapshot ?? loadingSnapshot()
  const listeners = new Set<(next: unknown) => void>()
  const retainedListeners: Array<(next: unknown) => void> = []
  const events = options?.events

  return {
    adapterKind: 'test',
    getSnapshot: () => {
      options?.onGetSnapshot?.()
      return snapshot
    },
    subscribe(listener) {
      options?.onSubscribe?.()
      listeners.add(listener)
      retainedListeners.push(listener)
      if (options?.immediateSubscription !== false) listener(snapshot)
      return () => {
        listeners.delete(listener)
        options?.unsubscribe?.()
      }
    },
    initialize: async (signal) => {
      events?.push('initialize')
      await options?.initialize?.(signal)
    },
    start: async () => {
      events?.push('start')
      await options?.start?.()
    },
    dispose: async () => {
      events?.push('dispose')
      await options?.dispose?.()
    },
    publish(next) {
      snapshot = next
      for (const listener of [...retainedListeners]) listener(next)
    },
  }
}

function createDeferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

test('published runtime snapshots are exact, versioned, immutable semantic data', () => {
  const parsed = parseSpaceRuntimePublishedSnapshot(readySnapshot())

  assert.deepEqual(parsed, readySnapshot())
  assert.ok(Object.isFrozen(parsed))
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        version: 2,
      }),
    /version/i
  )
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        debugObject: {},
      }),
    /unsupported fields/i
  )
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        speedMetersPerSecond: Number.NaN,
      }),
    /finite/i
  )
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        speedMetersPerSecond: -1,
      }),
    /non-negative/i
  )
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        selectedTargetId: 'unknown-target',
      }),
    /target/i
  )
  assert.throws(
    () =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        selectedTargetId: 'atlas-navigation-station',
      }),
    /entry readiness/i
  )

  for (const controlMode of ['manual', 'course-hold'] as const) {
    assert.doesNotThrow(() =>
      parseSpaceRuntimePublishedSnapshot({
        ...readySnapshot(),
        controlMode,
        autopilotPhase: null,
      })
    )
  }
})

test('an unconfigured shipping host explains the missing runtime and never claims ready', async () => {
  let preflightCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: null,
    preflight: () => {
      preflightCalls += 1
      throw new Error('an unconfigured host must not probe')
    },
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  assert.equal(controller.getSnapshot().status, 'idle')
  assert.equal(controller.getSnapshot().adapterKind, 'unconfigured')
  assert.match(controller.getSnapshot().message ?? '', /not connected/i)

  await controller.start()

  assert.equal(controller.getSnapshot().status, 'idle')
  assert.notEqual(controller.getSnapshot().status as string, 'ready')
  assert.match(controller.getSnapshot().message ?? '', /not connected/i)
  assert.equal(preflightCalls, 0)
})

test('preflight runs before factory attach and lifecycle and passes a deep-frozen neutral report', async () => {
  const events: string[] = []
  const reports: RuntimeCompatibilityReport[] = [
    {
      status: 'degraded',
      navigation: 'reduced-motion',
      graphics: { webgpu: false, webgl2: true },
      reasons: ['Reduced motion navigation is active.'],
    },
    {
      status: 'supported',
      navigation: 'standard',
      graphics: { webgpu: true, webgl2: false },
      reasons: ['Desktop requirements are available.'],
    },
  ]
  const ports = [
    createControlledPort({ events }),
    createControlledPort({ events }),
  ]
  const observedReports: RuntimeCompatibilityReport[] = []
  const observedReducedMotion: boolean[] = []
  let preflightCalls = 0
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    preflight: () => {
      events.push(`preflight-${preflightCalls + 1}`)
      return reports[preflightCalls++]
    },
    runtimeFactory: (context) => {
      factoryCalls += 1
      events.push(`factory-${factoryCalls}`)
      observedReports.push(context.compatibility)
      observedReducedMotion.push(context.reducedMotion)
      assert.ok(Object.isFrozen(context.compatibility))
      assert.ok(Object.isFrozen(context.compatibility.graphics))
      assert.ok(Object.isFrozen(context.compatibility.reasons))
      assert.equal(
        Reflect.set(context.compatibility.graphics, 'webgpu', false),
        false
      )
      context.mount.attach({} as HTMLElement)
      events.push(`attach-${factoryCalls}`)
      return ports[factoryCalls - 1]
    },
    runtimeMount: {
      attach: () => undefined,
      clear: () => events.push('mount-clear'),
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  controller.setReducedMotion(true)
  await controller.retry()

  assert.equal(preflightCalls, 2)
  assert.equal(factoryCalls, 2)
  assert.deepEqual(
    observedReports.map((report) => [report.status, report.navigation]),
    [
      ['degraded', 'reduced-motion'],
      ['supported', 'standard'],
    ]
  )
  assert.notEqual(observedReports[0], reports[0])
  assert.notEqual(observedReports[1], reports[1])
  assert.deepEqual(observedReducedMotion, [true, true])
  assert.ok(events.indexOf('preflight-1') < events.indexOf('factory-1'))
  assert.ok(events.indexOf('factory-1') < events.indexOf('attach-1'))
  assert.ok(events.indexOf('attach-1') < events.indexOf('initialize'))
  assert.ok(events.indexOf('preflight-2') < events.indexOf('factory-2'))
  assert.equal(controller.getSnapshot().status, 'loading')
})

test('incompatible preflight exposes reasons without creating a runtime and retry probes again', async () => {
  let preflightCalls = 0
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    preflight: () => {
      preflightCalls += 1
      return preflightCalls === 1
        ? {
            status: 'incompatible',
            navigation: 'standard',
            graphics: { webgpu: false, webgl2: false },
            reasons: [
              'Pointer lock is required for flight navigation.',
              'WebGPU or WebGL2 graphics support is required.',
            ],
          }
        : supportedCompatibilityReport
    },
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort()
    },
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  assert.equal(controller.getSnapshot().status, 'incompatible')
  assert.equal(controller.getSnapshot().recovery, 'retry-and-return')
  assert.match(controller.getSnapshot().message ?? '', /pointer lock/i)
  assert.match(controller.getSnapshot().message ?? '', /webgpu or webgl2/i)
  assert.equal(factoryCalls, 0)

  await controller.retry()
  assert.equal(preflightCalls, 2)
  assert.equal(factoryCalls, 1)
  assert.equal(controller.getSnapshot().status, 'loading')
})

test('preflight failures are sanitized fail-closed and recover by probing again', async () => {
  let preflightCalls = 0
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    preflight: () => {
      preflightCalls += 1
      if (preflightCalls === 1) {
        throw new Error('secret adapter and driver detail')
      }
      return supportedCompatibilityReport
    },
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort()
    },
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(controller.getSnapshot().recovery, 'retry-and-return')
  assert.match(controller.getSnapshot().message ?? '', /compatibility check/i)
  assert.doesNotMatch(controller.getSnapshot().message ?? '', /secret|driver/i)
  assert.equal(factoryCalls, 0)

  await controller.retry()
  assert.equal(preflightCalls, 2)
  assert.equal(factoryCalls, 1)
  assert.equal(controller.getSnapshot().status, 'loading')
})

test('incoherent preflight reports fail closed before runtime creation', async () => {
  const incoherentReports = [
    {
      status: 'supported',
      navigation: 'standard',
      graphics: { webgpu: false, webgl2: false },
      reasons: ['Claims support without graphics.'],
    },
    {
      status: 'supported',
      navigation: 'reduced-motion',
      graphics: { webgpu: true, webgl2: false },
      reasons: ['Claims standard support with reduced navigation.'],
    },
    {
      status: 'degraded',
      navigation: 'standard',
      graphics: { webgpu: true, webgl2: false },
      reasons: ['Claims degradation without reduced navigation.'],
    },
  ] as const

  for (const report of incoherentReports) {
    let factoryCalls = 0
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      preflight: () => report as unknown as RuntimeCompatibilityReport,
      runtimeFactory: () => {
        factoryCalls += 1
        return createControlledPort()
      },
      runtimeMount,
      navigateToOrbit: () => undefined,
    })

    await controller.start()

    assert.equal(factoryCalls, 0)
    assert.equal(controller.getSnapshot().status, 'failed')
    assert.match(
      controller.getSnapshot().message ?? '',
      /compatibility check/i
    )
    await controller.dispose()
  }
})

test('dispose return and retry can supersede a reentrant preflight without overlap', async () => {
  for (const action of ['dispose', 'return', 'retry'] as const) {
    let preflightCalls = 0
    let factoryCalls = 0
    let navigationCalls = 0
    let supersedingOperation: Promise<void> | undefined
    let supersede = (): Promise<void> => Promise.resolve()
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      preflight: () => {
        preflightCalls += 1
        if (preflightCalls === 1) {
          supersedingOperation = supersede()
        }
        return supportedCompatibilityReport
      },
      runtimeFactory: () => {
        factoryCalls += 1
        return createControlledPort()
      },
      runtimeMount,
      navigateToOrbit: () => {
        navigationCalls += 1
      },
    })
    supersede = () =>
      action === 'dispose'
        ? controller.dispose()
        : action === 'return'
          ? controller.returnToOrbit()
          : controller.retry()

    await controller.start()
    await supersedingOperation

    assert.equal(preflightCalls, action === 'retry' ? 2 : 1)
    assert.equal(factoryCalls, action === 'retry' ? 1 : 0)
    assert.equal(navigationCalls, action === 'return' ? 1 : 0)
    assert.equal(
      controller.getSnapshot().status,
      action === 'retry' ? 'loading' : 'disposed'
    )
    await controller.dispose()
  }
})

test('the controller creates a port synchronously and awaits initialize before start', async () => {
  const events: string[] = []
  const port = createControlledPort({ events })
  const factory: SpaceRuntimeFactory = (context) => {
    events.push(`create:${String(context.reducedMotion)}`)
    assert.equal(context.mount, runtimeMount)
    return port
  }
  const controller = new SpaceHostController({
    initialIntent: targetedIntent,
    runtimeFactory: factory,
    runtimeMount,
    navigateToOrbit: () => undefined,
    reducedMotion: true,
  })

  await controller.start()
  assert.deepEqual(events, ['create:true', 'initialize', 'start'])
  assert.equal(controller.getSnapshot().status, 'loading')

  port.publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'ready')
  assert.equal(controller.getSnapshot().speedMetersPerSecond, 12.5)
  assert.equal(controller.getSnapshot().autopilotPhase, 'near-orbit-hold')
  assert.equal(controller.getSnapshot().launchTargetId, 'ai-research')
  assert.equal(controller.getSnapshot().adapterKind, 'test')
})

test('factory failure after mount attachment clears the host with sanitized errors', async () => {
  for (const clearFails of [false, true]) {
    const events: string[] = []
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: (context) => {
        context.mount.attach({} as HTMLElement)
        throw new Error('secret factory detail')
      },
      runtimeMount: {
        attach: () => {
          events.push('attach')
        },
        clear: () => {
          events.push('mount-clear')
          if (clearFails) throw new Error('secret clear detail')
        },
      },
      navigateToOrbit: () => undefined,
    })

    await assert.doesNotReject(controller.start())
    assert.deepEqual(events, ['attach', 'mount-clear'])
    assert.equal(controller.getSnapshot().status, 'failed')
    assert.match(
      controller.getSnapshot().message ?? '',
      clearFails ? /cleaned up/i : /could not be created/i
    )
    assert.doesNotMatch(
      controller.getSnapshot().message ?? '',
      /secret/i
    )
  }
})

test('subscription works whether the port emits its current snapshot immediately or later', async () => {
  const port = createControlledPort({ immediateSubscription: false })
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount,
    navigateToOrbit: () => undefined,
  })
  const statuses: string[] = []
  const unsubscribe = controller.subscribe(() => {
    statuses.push(controller.getSnapshot().status)
  })

  await controller.start()
  assert.equal(controller.getSnapshot().status, 'loading')
  port.publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'ready')
  assert.deepEqual(statuses, ['loading', 'ready'])
  unsubscribe()
})

test('invalid runtime publication fails closed and cannot be followed by a false ready state', async () => {
  const events: string[] = []
  const port = createControlledPort({ events })
  const controller = new SpaceHostController({
    initialIntent: targetedIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  port.publish({
    ...readySnapshot(),
    speedMetersPerSecond: Number.POSITIVE_INFINITY,
  })
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /invalid semantic snapshot/i)

  port.publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'failed')
  await new Promise<void>((resolve) => setImmediate(resolve))
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
})

test('invalid initial getSnapshot publication retires the partial runtime', async () => {
  const events: string[] = []
  const port = createControlledPort({
    events,
    immediateSubscription: false,
    initialSnapshot: { ...loadingSnapshot(), unexpected: true },
  })
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
})

test('synchronous incompatible publication unsubscribes and disposes exactly once', async () => {
  const events: string[] = []
  const port = createControlledPort({
    events,
    initialSnapshot: {
      ...loadingSnapshot(),
      status: 'incompatible',
      message: 'Required capabilities are unavailable.',
    },
    unsubscribe: () => {
      events.push('unsubscribe')
    },
  })
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  assert.equal(controller.getSnapshot().status, 'incompatible')
  assert.equal(events.filter((entry) => entry === 'unsubscribe').length, 1)
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
})

test('initialize and start rejection retire partial runtimes with sanitized failure', async () => {
  for (const rejectedPhase of ['initialize', 'start'] as const) {
    const events: string[] = []
    const port = createControlledPort({
      events,
      initialize:
        rejectedPhase === 'initialize'
          ? () => {
              throw new Error('secret initialize detail')
            }
          : undefined,
      start:
        rejectedPhase === 'start'
          ? () => {
              throw new Error('secret start detail')
            }
          : undefined,
    })
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => port,
      runtimeMount: {
        attach: () => undefined,
        clear: () => {
          events.push('mount-clear')
        },
      },
      navigateToOrbit: () => undefined,
    })

    await controller.start()
    assert.equal(controller.getSnapshot().status, 'failed')
    assert.doesNotMatch(controller.getSnapshot().message ?? '', /secret/i)
    assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
    assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
  }
})

test('runtime-published failed state promptly retires the active runtime', async () => {
  const events: string[] = []
  const port = createControlledPort({ events })
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  port.publish({
    ...loadingSnapshot(),
    status: 'failed',
    message: 'Runtime reported a recoverable failure.',
  })
  await new Promise<void>((resolve) => setImmediate(resolve))

  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
})

test('retry fully disposes the old runtime before creating the replacement', async () => {
  const events: string[] = []
  let releaseDispose: (() => void) | undefined
  const first = createControlledPort({
    events,
    dispose: () =>
      new Promise<void>((resolve) => {
        releaseDispose = () => {
          events.push('dispose-complete')
          resolve()
        }
      }),
  })
  const second = createControlledPort({ events })
  const clearingMount: SpaceRuntimeMount = {
    attach: () => undefined,
    clear: () => {
      events.push('mount-clear')
    },
  }
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      events.push(`create-${factoryCalls}`)
      return factoryCalls === 1 ? first : second
    },
    runtimeMount: clearingMount,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  const retry = controller.retry()
  for (let turn = 0; turn < 8 && events.at(-1) !== 'dispose'; turn += 1) {
    await Promise.resolve()
  }
  assert.equal(factoryCalls, 1)
  assert.equal(events.at(-1), 'dispose')

  releaseDispose?.()
  await retry
  assert.equal(factoryCalls, 2)
  assert.ok(events.indexOf('dispose-complete') < events.indexOf('create-2'))
  assert.ok(events.indexOf('dispose-complete') < events.indexOf('mount-clear'))
  assert.ok(events.indexOf('mount-clear') < events.indexOf('create-2'))
})

test('faulty unsubscribe still disposes and clears but permanently poisons recovery', async () => {
  const events: string[] = []
  const port = createControlledPort({
    events,
    unsubscribe: () => {
      events.push('unsubscribe-fault')
      throw new Error('unsubscribe failed')
    },
  })
  let factoryCalls = 0
  let navigationCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      return port
    },
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => {
      navigationCalls += 1
    },
  })

  await controller.start()
  await controller.returnToOrbit()
  assert.equal(events.filter((entry) => entry === 'unsubscribe-fault').length, 1)
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
  assert.ok(events.indexOf('unsubscribe-fault') < events.indexOf('dispose'))
  assert.ok(events.indexOf('dispose') < events.indexOf('mount-clear'))
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(controller.getSnapshot().recovery, 'reload-required')

  await controller.start()
  await controller.retry()
  await controller.returnToOrbit()
  await controller.dispose()
  assert.equal(factoryCalls, 1)
  assert.equal(navigationCalls, 0)
})

test('late publications from a retired generation cannot overwrite the replacement state', async () => {
  const first = createControlledPort()
  const second = createControlledPort()
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => (++factoryCalls === 1 ? first : second),
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  await controller.retry()
  assert.equal(controller.getSnapshot().status, 'loading')

  first.publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'loading')

  second.publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'ready')
})

test('return waits for cleanup and coalesces double activation before navigation', async () => {
  const events: string[] = []
  let releaseDispose: (() => void) | undefined
  const port = createControlledPort({
    events,
    dispose: () =>
      new Promise<void>((resolve) => {
        releaseDispose = resolve
      }),
  })
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })
  await controller.start()

  const first = controller.returnToOrbit()
  const second = controller.returnToOrbit()
  assert.equal(first, second)
  assert.equal(controller.getSnapshot().status, 'returning')
  assert.equal(events.includes('navigate'), false)

  for (let turn = 0; turn < 8 && releaseDispose === undefined; turn += 1) {
    await Promise.resolve()
  }
  assert.equal(events.at(-1), 'dispose')
  releaseDispose?.()
  await first
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
  assert.equal(events.filter((entry) => entry === 'navigate').length, 1)
  assert.ok(events.indexOf('mount-clear') < events.indexOf('navigate'))
  assert.equal(controller.getSnapshot().status, 'disposed')

  await controller.dispose()
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
})

test('dispose rejection still clears the host and prevents Orbit navigation', async () => {
  const events: string[] = []
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () =>
      createControlledPort({
        events,
        dispose: () => {
          throw new Error('adapter disposal failed')
        },
      }),
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })

  await controller.start()
  await controller.returnToOrbit()

  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
  assert.equal(events.includes('navigate'), false)
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /cleaned up/i)
})

test('reduced-motion preference changes do not reset status and are used by retry', async () => {
  const observed: boolean[] = []
  const ports = [createControlledPort(), createControlledPort()]
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: (context) => {
      observed.push(context.reducedMotion)
      return ports[observed.length - 1]
    },
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  ports[0].publish(readySnapshot())
  controller.setReducedMotion(true)
  assert.equal(controller.getSnapshot().status, 'ready')

  await controller.retry()
  assert.deepEqual(observed, [false, true])
  assert.equal(controller.getSnapshot().status, 'loading')
})

test('runtime incompatibility remains recoverable through retry and return', async () => {
  const ports = [createControlledPort(), createControlledPort()]
  let calls = 0
  let navigations = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => ports[calls++],
    runtimeMount,
    navigateToOrbit: () => {
      navigations += 1
    },
  })

  await controller.start()
  ports[0].publish({
    ...loadingSnapshot(),
    status: 'incompatible',
    message: 'Required desktop capabilities are unavailable.',
  })
  assert.equal(controller.getSnapshot().status, 'incompatible')
  assert.equal(controller.getSnapshot().recovery, 'retry-and-return')

  await controller.retry()
  assert.equal(controller.getSnapshot().status, 'loading')
  await controller.returnToOrbit()
  assert.equal(navigations, 1)
})

test('disposed is terminal and start cannot resurrect a retired controller', async () => {
  let factoryCalls = 0
  let navigations = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort()
    },
    runtimeMount,
    navigateToOrbit: () => {
      navigations += 1
    },
  })
  let notifications = 0
  controller.subscribe(() => {
    notifications += 1
  })

  await controller.start()
  await controller.dispose()
  const notificationsAtDispose = notifications
  const unsubscribeLate = controller.subscribe(() => {
    notifications += 100
  })
  await controller.start()
  await controller.returnToOrbit()
  await controller.dispose()
  unsubscribeLate()

  assert.equal(factoryCalls, 1)
  assert.equal(navigations, 0)
  assert.equal(notifications, notificationsAtDispose)
  assert.equal(controller.getSnapshot().status, 'disposed')
})

test('return retry and dispose synchronously quiesce same-tick publications', async () => {
  for (const action of ['return', 'dispose'] as const) {
    const port = createControlledPort()
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => port,
      runtimeMount,
      navigateToOrbit: () => undefined,
    })
    await controller.start()

    const committed =
      action === 'return'
        ? controller.returnToOrbit()
        : controller.dispose()
    port.publish(readySnapshot())

    assert.notEqual(controller.getSnapshot().status, 'ready')
    await committed
    assert.equal(controller.getSnapshot().status, 'disposed')
  }

  const ports = [createControlledPort(), createControlledPort()]
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => ports[factoryCalls++],
    runtimeMount,
    navigateToOrbit: () => undefined,
  })
  await controller.start()

  const retry = controller.retry()
  ports[0].publish(readySnapshot())
  assert.notEqual(controller.getSnapshot().status, 'ready')

  await retry
  ports[1].publish(readySnapshot())
  assert.equal(controller.getSnapshot().status, 'ready')
  await controller.dispose()
})

test('navigation rejection leaves returning state recoverable for another return', async () => {
  let navigationAttempts = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => createControlledPort(),
    runtimeMount,
    navigateToOrbit: async () => {
      navigationAttempts += 1
      if (navigationAttempts === 1) throw new Error('route rejected')
    },
  })

  await controller.start()
  await controller.returnToOrbit()
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /navigation/i)

  await controller.returnToOrbit()
  assert.equal(navigationAttempts, 2)
  assert.equal(controller.getSnapshot().status, 'disposed')
})

test('host validates and snapshots launch intent before factories can mutate it', async () => {
  const mutableIntent: Extract<LaunchIntent, { mode: 'targeted' }> = {
    version: 1,
    mode: 'targeted',
    targetId: 'ai-research',
    autopilot: true,
    source: 'orbit-hub',
  }
  const observedTargets: string[] = []
  const mutationResults: boolean[] = []
  const frozenResults: boolean[] = []
  const ports = [createControlledPort(), createControlledPort()]
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: mutableIntent,
    runtimeFactory: (context) => {
      observedTargets.push(
        context.initialIntent.mode === 'targeted'
          ? context.initialIntent.targetId
          : 'explore'
      )
      frozenResults.push(Object.isFrozen(context.initialIntent))
      mutationResults.push(
        Reflect.set(context.initialIntent, 'targetId', 'personal-systems')
      )
      return ports[factoryCalls++]
    },
    runtimeMount,
    navigateToOrbit: () => undefined,
  })

  mutableIntent.targetId = 'ai-agents'
  await controller.start()
  await controller.retry()

  assert.deepEqual(observedTargets, ['ai-research', 'ai-research'])
  assert.deepEqual(frozenResults, [true, true])
  assert.deepEqual(mutationResults, [false, false])
  assert.equal(controller.getSnapshot().launchTargetId, 'ai-research')

  assert.throws(
    () =>
      new SpaceHostController({
        initialIntent: {
          ...targetedIntent,
          unsupported: true,
        } as unknown as LaunchIntent,
        runtimeFactory: null,
        runtimeMount,
        navigateToOrbit: () => undefined,
      }),
    /launch intent/i
  )
})

test('factory reentrant host disposal retires the returned port without starting it', async () => {
  const events: string[] = []
  const port = createControlledPort({ events })
  let hostDisposal: Promise<void> | undefined
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      events.push('factory')
      hostDisposal = controller.dispose()
      return port
    },
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })

  await controller.start()
  await hostDisposal
  await new Promise<void>((resolve) => setImmediate(resolve))

  assert.equal(controller.getSnapshot().status, 'disposed')
  assert.equal(events.filter((entry) => entry === 'factory').length, 1)
  assert.equal(events.filter((entry) => entry === 'initialize').length, 0)
  assert.equal(events.filter((entry) => entry === 'start').length, 0)
  assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
  assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)

  await controller.start()
  await controller.retry()
  await controller.returnToOrbit()
  assert.equal(events.filter((entry) => entry === 'factory').length, 1)
  assert.equal(events.filter((entry) => entry === 'navigate').length, 0)
})

test('start coalesces with an in-flight retry instead of creating an overlapping runtime', async () => {
  const oldDisposal = createDeferred()
  const events: string[] = []
  const ports = [
    createControlledPort({
      dispose: async () => {
        events.push('dispose-old')
        await oldDisposal.promise
        events.push('dispose-old-complete')
      },
    }),
    createControlledPort({
      initialize: () => {
        events.push('initialize-replacement')
      },
      dispose: () => {
        events.push('dispose-replacement')
      },
    }),
    createControlledPort({
      initialize: () => {
        events.push('initialize-overlap')
      },
      dispose: () => {
        events.push('dispose-overlap')
      },
    }),
  ]
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => ports[factoryCalls++],
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  const retry = controller.retry()
  const concurrentStart = controller.start()
  const operationsCoalesced = retry === concurrentStart
  oldDisposal.resolve()
  await Promise.all([retry, concurrentStart])

  assert.equal(operationsCoalesced, true)
  assert.equal(factoryCalls, 2)
  assert.equal(events.filter((entry) => entry === 'initialize-replacement').length, 1)
  assert.equal(events.filter((entry) => entry === 'initialize-overlap').length, 0)
  assert.ok(
    events.indexOf('mount-clear') < events.indexOf('initialize-replacement')
  )

  await controller.dispose()
  assert.equal(events.filter((entry) => entry === 'dispose-replacement').length, 1)
  assert.equal(events.filter((entry) => entry === 'dispose-overlap').length, 0)
})

test('host disposal during pending Orbit navigation is terminal without waiting for navigation', async () => {
  const navigation = createDeferred()
  let factoryCalls = 0
  let navigationCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort()
    },
    runtimeMount,
    navigateToOrbit: () => {
      navigationCalls += 1
      return navigation.promise
    },
  })

  await controller.start()
  const returning = controller.returnToOrbit()
  for (let turn = 0; turn < 16 && navigationCalls === 0; turn += 1) {
    await new Promise<void>((resolve) => setImmediate(resolve))
  }
  assert.equal(navigationCalls, 1)

  let disposalSettled = false
  const disposal = controller.dispose().then(() => {
    disposalSettled = true
  })
  await new Promise<void>((resolve) => setImmediate(resolve))
  const settledBeforeNavigation = disposalSettled

  const blockedBeforeNavigation = [
    controller.start(),
    controller.retry(),
    controller.returnToOrbit(),
  ]
  navigation.reject(new Error('route rejected after host disposal'))
  await Promise.all([returning, disposal, ...blockedBeforeNavigation])

  await controller.start()
  await controller.retry()
  await controller.returnToOrbit()
  assert.equal(settledBeforeNavigation, true)
  assert.equal(controller.getSnapshot().status, 'disposed')
  assert.equal(factoryCalls, 1)
  assert.equal(navigationCalls, 1)
})

test('unconfirmed cleanup permanently poisons start retry and return', async () => {
  let factoryCalls = 0
  let navigationCalls = 0
  let disposalCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort({
        dispose: () => {
          disposalCalls += 1
          throw new Error('adapter cleanup was not confirmed')
        },
      })
    },
    runtimeMount,
    navigateToOrbit: () => {
      navigationCalls += 1
    },
  })

  await controller.start()
  await controller.returnToOrbit()
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /cleaned up/i)

  await controller.start()
  await controller.retry()
  await controller.returnToOrbit()
  await controller.dispose()

  assert.equal(factoryCalls, 1)
  assert.equal(disposalCalls, 1)
  assert.equal(navigationCalls, 0)
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /cleaned up/i)
})

test('terminal publication waits for pending lifecycle work before clearing the mount', async () => {
  for (const phase of ['initialize', 'start'] as const) {
    const pendingPhase = createDeferred()
    const events: string[] = []
    const portReference: { current?: ControlledPort } = {}
    const publishTerminalAndWait = async () => {
      assert.ok(portReference.current)
      portReference.current.publish({
        ...loadingSnapshot(),
        status: 'failed',
        message: `Runtime failed during ${phase}.`,
      })
      await pendingPhase.promise
      events.push(`${phase}-settled`)
    }
    const port = createControlledPort({
      events,
      initialize: phase === 'initialize' ? publishTerminalAndWait : undefined,
      start: phase === 'start' ? publishTerminalAndWait : undefined,
    })
    portReference.current = port
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => port,
      runtimeMount: {
        attach: () => undefined,
        clear: () => {
          events.push('mount-clear')
        },
      },
      navigateToOrbit: () => undefined,
    })

    const starting = controller.start()
    for (
      let turn = 0;
      turn < 8 && controller.getSnapshot().status !== 'failed';
      turn += 1
    ) {
      await Promise.resolve()
    }
    assert.equal(controller.getSnapshot().status, 'failed')
    assert.equal(events.includes('dispose'), false)
    assert.equal(events.includes('mount-clear'), false)

    pendingPhase.resolve()
    await starting
    assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
    assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
    assert.ok(events.indexOf(`${phase}-settled`) < events.indexOf('dispose'))
    assert.ok(events.indexOf('dispose') < events.indexOf('mount-clear'))
  }
})

test('retry cannot create a replacement when dispose or return wins the cleanup race', async () => {
  for (const terminalAction of ['dispose', 'return'] as const) {
    const oldDisposal = createDeferred()
    let factoryCalls = 0
    let navigationCalls = 0
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => {
        factoryCalls += 1
        return createControlledPort({
          dispose: () => oldDisposal.promise,
        })
      },
      runtimeMount,
      navigateToOrbit: () => {
        navigationCalls += 1
      },
    })

    await controller.start()
    const retry = controller.retry()
    const terminal =
      terminalAction === 'dispose'
        ? controller.dispose()
        : controller.returnToOrbit()
    oldDisposal.resolve()
    await Promise.all([retry, terminal])

    assert.equal(factoryCalls, 1)
    assert.equal(navigationCalls, terminalAction === 'return' ? 1 : 0)
    assert.equal(controller.getSnapshot().status, 'disposed')
  }
})

test('reentrant disposal keeps start pending through subscribe getSnapshot initialize and start cleanup', async () => {
  const observations: Array<{
    phase: 'subscribe' | 'getSnapshot' | 'initialize' | 'start'
    startSettled: boolean
    cleaned: boolean
  }> = []

  for (const phase of [
    'subscribe',
    'getSnapshot',
    'initialize',
    'start',
  ] as const) {
    const cleanupGate = createDeferred()
    const events: string[] = []
    let cleaned = false
    let disposeFromHook = () => undefined
    const invokeDisposal = () => {
      disposeFromHook()
    }
    const port = createControlledPort({
      events,
      onSubscribe: phase === 'subscribe' ? invokeDisposal : undefined,
      onGetSnapshot: phase === 'getSnapshot' ? invokeDisposal : undefined,
      initialize: phase === 'initialize' ? invokeDisposal : undefined,
      start: phase === 'start' ? invokeDisposal : undefined,
      dispose: async () => {
        await cleanupGate.promise
        cleaned = true
      },
    })
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => port,
      runtimeMount: {
        attach: () => undefined,
        clear: () => {
          events.push('mount-clear')
        },
      },
      navigateToOrbit: () => undefined,
    })
    disposeFromHook = () => {
      void controller.dispose()
    }

    let startSettled = false
    const starting = controller.start().then(() => {
      startSettled = true
    })
    for (
      let turn = 0;
      turn < 16 && !events.includes('dispose');
      turn += 1
    ) {
      await new Promise<void>((resolve) => setImmediate(resolve))
    }
    assert.equal(events.includes('dispose'), true)
    observations.push({ phase, startSettled, cleaned })

    cleanupGate.resolve()
    await starting
    await controller.dispose()
    assert.equal(cleaned, true)
    assert.equal(events.filter((entry) => entry === 'dispose').length, 1)
    assert.equal(events.filter((entry) => entry === 'mount-clear').length, 1)
    assert.equal(controller.getSnapshot().status, 'disposed')
  }

  assert.deepEqual(
    observations,
    [
      { phase: 'subscribe', startSettled: false, cleaned: false },
      { phase: 'getSnapshot', startSettled: false, cleaned: false },
      { phase: 'initialize', startSettled: false, cleaned: false },
      { phase: 'start', startSettled: false, cleaned: false },
    ]
  )
})

test('runtime ownership remains leased until port disposal and mount cleanup both finish', async () => {
  const guard = new RuntimeOwnershipGuard()
  const disposalGate = createDeferred()
  const events: string[] = []
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      events.push('factory')
      assert.equal(guard.getSnapshot().activeLeaseCount, 1)
      return createControlledPort({
        dispose: async () => {
          events.push('dispose-start')
          await disposalGate.promise
          events.push('dispose-finish')
        },
      })
    },
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    runtimeOwnership: guard,
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })

  await controller.start()
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)

  const returning = controller.returnToOrbit()
  for (let turn = 0; turn < 16 && !events.includes('dispose-start'); turn += 1) {
    await new Promise<void>((resolve) => setImmediate(resolve))
  }
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
  assert.throws(() => guard.acquire('overlapping-route'), /already leased/i)

  disposalGate.resolve()
  await returning
  assert.deepEqual(events.slice(-3), ['dispose-finish', 'mount-clear', 'navigate'])
  assert.equal(guard.getSnapshot().activeLeaseCount, 0)

  const replacement = guard.acquire('replacement-route')
  replacement.release()
})

test('cleanup failure keeps runtime ownership poisoned and blocks replacement admission', async () => {
  const guard = new RuntimeOwnershipGuard()
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () =>
      createControlledPort({
        dispose: () => {
          throw new Error('runtime cleanup failed')
        },
      }),
    runtimeMount,
    runtimeOwnership: guard,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  await controller.returnToOrbit()

  assert.equal(controller.getSnapshot().recovery, 'reload-required')
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
  assert.throws(() => guard.acquire('replacement-route'), /already leased/i)
})

test('ownership collision fails before factory creation and retry can enter after confirmed release', async () => {
  const guard = new RuntimeOwnershipGuard()
  const incumbent = guard.acquire('orbit-route')
  let factoryCalls = 0
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      factoryCalls += 1
      return createControlledPort()
    },
    runtimeMount,
    runtimeOwnership: guard,
    navigateToOrbit: () => undefined,
  })

  await controller.start()
  assert.equal(factoryCalls, 0)
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.match(controller.getSnapshot().message ?? '', /ownership/i)

  incumbent.release()
  await controller.retry()
  assert.equal(factoryCalls, 1)
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
  await controller.dispose()
  assert.equal(guard.getSnapshot().activeLeaseCount, 0)
})

test('factory failure after ownership admission is reload-required and retains the lease', async () => {
  const guard = new RuntimeOwnershipGuard()
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => {
      throw new Error('factory failed after acquiring ownership')
    },
    runtimeMount,
    runtimeOwnership: guard,
    navigateToOrbit: () => undefined,
  })

  await controller.start()

  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(controller.getSnapshot().recovery, 'reload-required')
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
  assert.throws(() => guard.acquire('replacement-route'), /already leased/i)
})

test('ambiguous subscription cleanup retains ownership and requires a hard reload', async () => {
  for (const failureMode of ['throw', 'invalid-return'] as const) {
    const guard = new RuntimeOwnershipGuard()
    let retainedListeners = 0
    const base = createControlledPort()
    const port: SpaceRuntimePort = {
      ...base,
      subscribe: (listener) => {
        retainedListeners += 1
        void listener
        if (failureMode === 'throw') {
          throw new Error('subscribe failed after retaining listener')
        }
        return undefined as unknown as () => void
      },
    }
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => port,
      runtimeMount,
      runtimeOwnership: guard,
      navigateToOrbit: () => undefined,
    })

    await controller.start()

    assert.equal(retainedListeners, 1)
    assert.equal(controller.getSnapshot().status, 'failed')
    assert.equal(controller.getSnapshot().recovery, 'reload-required')
    assert.equal(guard.getSnapshot().activeLeaseCount, 1)
    assert.throws(() => guard.acquire('replacement-route'), /already leased/i)
  }
})

test('return waits for asynchronous unsubscribe before releasing ownership or navigating', async () => {
  const unsubscribeGate = createDeferred()
  const guard = new RuntimeOwnershipGuard()
  const events: string[] = []
  const base = createControlledPort({
    dispose: () => {
      events.push('dispose')
    },
  })
  const port: SpaceRuntimePort = {
    ...base,
    subscribe: () => async () => {
      events.push('unsubscribe-start')
      await unsubscribeGate.promise
      events.push('unsubscribe-finish')
    },
  }
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    runtimeOwnership: guard,
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })

  await controller.start()
  const returning = controller.returnToOrbit()
  for (
    let turn = 0;
    turn < 16 && !events.includes('unsubscribe-start');
    turn += 1
  ) {
    await new Promise<void>((resolve) => setImmediate(resolve))
  }
  let returnSettled = false
  void returning.then(() => {
    returnSettled = true
  })
  await new Promise<void>((resolve) => setImmediate(resolve))

  assert.equal(returnSettled, false)
  assert.deepEqual(events, ['unsubscribe-start'])
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)

  unsubscribeGate.resolve()
  await returning

  assert.deepEqual(events, [
    'unsubscribe-start',
    'unsubscribe-finish',
    'dispose',
    'mount-clear',
    'navigate',
  ])
  assert.equal(guard.getSnapshot().activeLeaseCount, 0)
})

test('rejected asynchronous unsubscribe cleans remaining resources but poisons ownership', async () => {
  const guard = new RuntimeOwnershipGuard()
  const events: string[] = []
  const unsubscribeFailure = Promise.reject(
    new Error('asynchronous unsubscribe failed')
  )
  void unsubscribeFailure.catch(() => undefined)
  const base = createControlledPort({
    dispose: () => {
      events.push('dispose')
    },
  })
  const port: SpaceRuntimePort = {
    ...base,
    subscribe: () => () => {
      events.push('unsubscribe')
      return unsubscribeFailure
    },
  }
  const controller = new SpaceHostController({
    initialIntent: exploreIntent,
    runtimeFactory: () => port,
    runtimeMount: {
      attach: () => undefined,
      clear: () => {
        events.push('mount-clear')
      },
    },
    runtimeOwnership: guard,
    navigateToOrbit: () => {
      events.push('navigate')
    },
  })

  await controller.start()
  await controller.returnToOrbit()

  assert.deepEqual(events, ['unsubscribe', 'dispose', 'mount-clear'])
  assert.equal(controller.getSnapshot().status, 'failed')
  assert.equal(controller.getSnapshot().recovery, 'reload-required')
  assert.equal(guard.getSnapshot().activeLeaseCount, 1)
})

test('dispose return and retry invoked inside the factory wait for the returned port cleanup', async () => {
  for (const action of ['dispose', 'return', 'retry'] as const) {
    const cleanupGate = createDeferred()
    const guard = new RuntimeOwnershipGuard()
    const events: string[] = []
    let factoryCalls = 0
    let supersedingOperation: Promise<void> | undefined
    const controller = new SpaceHostController({
      initialIntent: exploreIntent,
      runtimeFactory: () => {
        factoryCalls += 1
        const first = factoryCalls === 1
        if (first) {
          supersedingOperation =
            action === 'dispose'
              ? controller.dispose()
              : action === 'return'
                ? controller.returnToOrbit()
                : controller.retry()
        }
        return createControlledPort({
          dispose: first
            ? async () => {
                events.push('dispose-start')
                await cleanupGate.promise
                events.push('dispose-finish')
              }
            : undefined,
        })
      },
      runtimeMount: {
        attach: () => undefined,
        clear: () => {
          events.push('mount-clear')
        },
      },
      runtimeOwnership: guard,
      navigateToOrbit: () => {
        events.push('navigate')
      },
    })

    const starting = controller.start()
    for (
      let turn = 0;
      turn < 16 && !events.includes('dispose-start');
      turn += 1
    ) {
      await new Promise<void>((resolve) => setImmediate(resolve))
    }
    assert.ok(supersedingOperation)
    let supersedingSettled = false
    void supersedingOperation.then(() => {
      supersedingSettled = true
    })
    await new Promise<void>((resolve) => setImmediate(resolve))
    assert.equal(supersedingSettled, false)
    assert.equal(events.includes('navigate'), false)
    assert.equal(guard.getSnapshot().activeLeaseCount, 1)

    cleanupGate.resolve()
    await Promise.all([starting, supersedingOperation])

    assert.ok(events.indexOf('dispose-finish') < events.indexOf('mount-clear'))
    assert.equal(events.includes('navigate'), action === 'return')
    assert.equal(factoryCalls, action === 'retry' ? 2 : 1)
    assert.equal(
      guard.getSnapshot().activeLeaseCount,
      action === 'retry' ? 1 : 0,
    )
    await controller.dispose()
  }
})

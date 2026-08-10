import { RuntimeLifecycleCoordinator } from '../../../lib/knowledge-space/runtime/RuntimeLifecycleCoordinator.ts'
import type { RuntimeCompatibilityReport } from '../../../lib/knowledge-space/runtime/compatibility.ts'
import type {
  RuntimeOwnershipGuard,
  RuntimeOwnershipLease,
} from '../../../lib/knowledge-space/runtime/RuntimeOwnershipGuard.ts'
import { isSpacePlanetId } from '../../../lib/knowledge-space/entityDefinitions.ts'
import {
  LAUNCH_INTENT_VERSION,
  type LaunchIntent,
} from '../../../lib/knowledge-space/launchIntent.ts'

import {
  SPACE_RUNTIME_SNAPSHOT_VERSION,
  SPACE_RUNTIME_UNCONFIGURED_MESSAGE,
  parseSpaceRuntimePublishedSnapshot,
  type SpaceHostSnapshot,
  type SpaceRuntimeFactory,
  type SpaceRuntimeMount,
  type SpaceRuntimePort,
  type SpaceRuntimePreflight,
  type SpaceRuntimePublishedSnapshot,
} from './SpaceRuntimeTypes.ts'

type ActiveRuntime = {
  generation: number
  port: SpaceRuntimePort
  mount: SpaceRuntimeMount
  lifecycle: RuntimeLifecycleCoordinator
  unsubscribe: () => void
  acceptingPublications: boolean
  lifecycleStarted: boolean
  latestPublication: SpaceRuntimePublishedSnapshot | undefined
  retirementOperation: Promise<void> | undefined
  ownershipLease: RuntimeOwnershipLease | undefined
  subscriptionCleanupConfirmed: boolean
}

type PendingRuntimeCreation = {
  retirementOperation: Promise<void>
  finish: () => void
}

export type SpaceHostControllerOptions = Readonly<{
  initialIntent: LaunchIntent
  runtimeFactory: SpaceRuntimeFactory | null
  preflight: SpaceRuntimePreflight | null
  runtimeMount?: SpaceRuntimeMount | null
  runtimeOwnership?: RuntimeOwnershipGuard | null
  navigateToOrbit: () => void | Promise<void>
  reducedMotion?: boolean
}>

const INVALID_PUBLICATION_MESSAGE =
  'The Space runtime published an invalid semantic snapshot.'
const FACTORY_FAILURE_MESSAGE = 'The Space runtime could not be created.'
const PREFLIGHT_FAILURE_MESSAGE =
  'The Space runtime compatibility check could not be completed.'
const LIFECYCLE_FAILURE_MESSAGE = 'The Space runtime could not be started.'
const CLEANUP_FAILURE_MESSAGE = 'The Space runtime could not be cleaned up.'
const NAVIGATION_FAILURE_MESSAGE = 'Orbit navigation could not be completed.'
const MOUNT_FAILURE_MESSAGE = 'The Space runtime mount is unavailable.'
const INVALID_LAUNCH_INTENT_MESSAGE = 'The Space host launch intent is invalid.'
const OWNERSHIP_FAILURE_MESSAGE =
  'Space runtime ownership is unavailable while another runtime is still active.'

const EXPLORE_INTENT_KEYS = [
  'version',
  'mode',
  'autopilot',
  'source',
] as const
const TARGETED_INTENT_KEYS = [...EXPLORE_INTENT_KEYS, 'targetId'] as const
const COMPATIBILITY_REPORT_KEYS = [
  'status',
  'navigation',
  'graphics',
  'reasons',
] as const
const COMPATIBILITY_GRAPHICS_KEYS = ['webgpu', 'webgl2'] as const
const COMPATIBILITY_REASON_LIMIT = 8
const COMPATIBILITY_REASON_LENGTH_LIMIT = 300

function hasExactKeys(
  keys: readonly string[],
  expected: readonly string[]
): boolean {
  return (
    keys.length === expected.length &&
    expected.every((key) => keys.includes(key))
  )
}

function cloneLaunchIntent(value: unknown): LaunchIntent {
  try {
    if (
      value === null ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      Object.getPrototypeOf(value) !== Object.prototype
    ) {
      throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
    }

    const descriptors = Object.getOwnPropertyDescriptors(value) as Record<
      PropertyKey,
      PropertyDescriptor
    >
    const ownKeys = Reflect.ownKeys(descriptors)
    if (
      ownKeys.some((key) => typeof key !== 'string') ||
      ownKeys.some((key) => {
        const descriptor = descriptors[key]
        return descriptor.enumerable !== true || !('value' in descriptor)
      })
    ) {
      throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
    }

    const keys = ownKeys as string[]
    const read = (key: string): unknown => descriptors[key]?.value
    const version = read('version')
    const mode = read('mode')
    const autopilot = read('autopilot')
    const source = read('source')
    if (version !== LAUNCH_INTENT_VERSION || source !== 'orbit-hub') {
      throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
    }

    if (mode === 'explore') {
      if (!hasExactKeys(keys, EXPLORE_INTENT_KEYS) || autopilot !== false) {
        throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
      }
      return Object.freeze({
        version: LAUNCH_INTENT_VERSION,
        mode: 'explore',
        autopilot: false,
        source: 'orbit-hub',
      })
    }

    const targetId = read('targetId')
    if (
      mode !== 'targeted' ||
      !hasExactKeys(keys, TARGETED_INTENT_KEYS) ||
      autopilot !== true ||
      typeof targetId !== 'string' ||
      !isSpacePlanetId(targetId)
    ) {
      throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
    }
    return Object.freeze({
      version: LAUNCH_INTENT_VERSION,
      mode: 'targeted',
      targetId,
      autopilot: true,
      source: 'orbit-hub',
    })
  } catch {
    throw new TypeError(INVALID_LAUNCH_INTENT_MESSAGE)
  }
}

function readExactDataObject(
  value: unknown,
  expectedKeys: readonly string[]
): Readonly<Record<string, unknown>> {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  const descriptors = Object.getOwnPropertyDescriptors(value)
  const ownKeys = Reflect.ownKeys(descriptors)
  if (ownKeys.some((key) => typeof key !== 'string')) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }
  const stringKeys = ownKeys as string[]
  if (
    !hasExactKeys(stringKeys, expectedKeys) ||
    stringKeys.some((key) => {
      const descriptor = descriptors[key]
      return descriptor.enumerable !== true || !('value' in descriptor)
    })
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  return Object.fromEntries(
    expectedKeys.map((key) => [key, descriptors[key].value])
  )
}

function cloneCompatibilityReasons(value: unknown): readonly string[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  const descriptors = Object.getOwnPropertyDescriptors(value) as Record<
    string,
    PropertyDescriptor
  >
  const lengthDescriptor = descriptors.length
  const length = lengthDescriptor?.value
  if (
    typeof length !== 'number' ||
    !Number.isInteger(length) ||
    length < 1 ||
    length > COMPATIBILITY_REASON_LIMIT
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  const expectedKeys = [
    ...Array.from({ length }, (_, index) => String(index)),
    'length',
  ]
  const ownKeys = Reflect.ownKeys(descriptors)
  if (
    ownKeys.some((key) => typeof key !== 'string') ||
    !hasExactKeys(ownKeys as string[], expectedKeys)
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  const reasons: string[] = []
  for (let index = 0; index < length; index += 1) {
    const descriptor = descriptors[String(index)]
    const reason = descriptor?.value
    if (
      descriptor?.enumerable !== true ||
      !('value' in descriptor) ||
      typeof reason !== 'string' ||
      reason.trim().length === 0 ||
      reason.length > COMPATIBILITY_REASON_LENGTH_LIMIT
    ) {
      throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
    }
    reasons.push(reason)
  }
  return Object.freeze(reasons)
}

function cloneCompatibilityReport(value: unknown): RuntimeCompatibilityReport {
  const report = readExactDataObject(value, COMPATIBILITY_REPORT_KEYS)
  if (
    report.status !== 'supported' &&
    report.status !== 'degraded' &&
    report.status !== 'incompatible'
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }
  if (
    report.navigation !== 'standard' &&
    report.navigation !== 'reduced-motion'
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  const graphics = readExactDataObject(
    report.graphics,
    COMPATIBILITY_GRAPHICS_KEYS
  )
  if (
    typeof graphics.webgpu !== 'boolean' ||
    typeof graphics.webgl2 !== 'boolean'
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }
  if (
    (report.status !== 'incompatible' &&
      !graphics.webgpu &&
      !graphics.webgl2) ||
    (report.status === 'supported' && report.navigation !== 'standard') ||
    (report.status === 'degraded' &&
      report.navigation !== 'reduced-motion')
  ) {
    throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
  }

  return Object.freeze({
    status: report.status,
    navigation: report.navigation,
    graphics: Object.freeze({
      webgpu: graphics.webgpu,
      webgl2: graphics.webgl2,
    }),
    reasons: cloneCompatibilityReasons(report.reasons),
  })
}

function freezeSnapshot(snapshot: SpaceHostSnapshot): SpaceHostSnapshot {
  return Object.freeze({ ...snapshot })
}

function snapshotsEqual(
  left: SpaceHostSnapshot,
  right: SpaceHostSnapshot
): boolean {
  return (
    left.version === right.version &&
    left.status === right.status &&
    Object.is(left.speedMetersPerSecond, right.speedMetersPerSecond) &&
    left.controlMode === right.controlMode &&
    left.autopilotPhase === right.autopilotPhase &&
    left.launchTargetId === right.launchTargetId &&
    left.selectedTargetId === right.selectedTargetId &&
    left.entryReady === right.entryReady &&
    left.message === right.message &&
    left.adapterKind === right.adapterKind &&
    left.recovery === right.recovery
  )
}

function assertRuntimePort(value: unknown): asserts value is SpaceRuntimePort {
  if (value === null || typeof value !== 'object') {
    throw new TypeError(FACTORY_FAILURE_MESSAGE)
  }
  const port = value as Partial<SpaceRuntimePort>
  if (
    (port.adapterKind !== 'runtime' && port.adapterKind !== 'test') ||
    typeof port.getSnapshot !== 'function' ||
    typeof port.subscribe !== 'function' ||
    typeof port.initialize !== 'function' ||
    typeof port.start !== 'function' ||
    typeof port.dispose !== 'function'
  ) {
    throw new TypeError(FACTORY_FAILURE_MESSAGE)
  }
}

export class SpaceHostController {
  private readonly initialIntent: LaunchIntent
  private readonly runtimeFactory: SpaceRuntimeFactory | null
  private readonly preflight: SpaceRuntimePreflight | null
  private readonly runtimeOwnership: RuntimeOwnershipGuard | null
  private runtimeMount: SpaceRuntimeMount | null
  private readonly navigateToOrbit: () => void | Promise<void>
  private readonly subscribers = new Set<() => void>()
  private snapshot: SpaceHostSnapshot
  private activeRuntime: ActiveRuntime | undefined
  private generation = 0
  private reducedMotion: boolean
  private startOperation: Promise<void> | undefined
  private retryOperation: Promise<void> | undefined
  private returnOperation: Promise<void> | undefined
  private hostDisposeOperation: Promise<void> | undefined
  private runtimeDisposeOperation: Promise<void> | undefined
  private pendingRuntimeCreation: PendingRuntimeCreation | undefined
  private returnCommitted = false
  private terminalDisposed = false
  private cleanupPoisoned = false

  constructor(options: SpaceHostControllerOptions) {
    this.initialIntent = cloneLaunchIntent(options.initialIntent)
    this.runtimeFactory = options.runtimeFactory
    this.preflight = options.preflight
    this.runtimeOwnership = options.runtimeOwnership ?? null
    this.runtimeMount = options.runtimeMount ?? null
    this.navigateToOrbit = options.navigateToOrbit
    this.reducedMotion = options.reducedMotion ?? false
    const launchTargetId =
      this.initialIntent.mode === 'targeted'
        ? this.initialIntent.targetId
        : null
    this.snapshot = freezeSnapshot({
      version: SPACE_RUNTIME_SNAPSHOT_VERSION,
      status: 'idle',
      speedMetersPerSecond: 0,
      controlMode:
        this.initialIntent.mode === 'targeted' ? 'autopilot' : 'manual',
      autopilotPhase:
        this.initialIntent.mode === 'targeted' ? 'acquire-target' : null,
      launchTargetId,
      selectedTargetId: launchTargetId,
      entryReady: false,
      message:
        options.runtimeFactory === null
          ? SPACE_RUNTIME_UNCONFIGURED_MESSAGE
          : null,
      adapterKind: 'unconfigured',
      recovery: 'none',
    })
  }

  readonly getSnapshot = (): SpaceHostSnapshot => this.snapshot

  readonly subscribe = (subscriber: () => void): (() => void) => {
    if (this.terminalDisposed) return () => undefined
    this.subscribers.add(subscriber)
    return () => {
      this.subscribers.delete(subscriber)
    }
  }

  start(): Promise<void> {
    if (
      this.terminalDisposed ||
      this.cleanupPoisoned ||
      this.returnCommitted ||
      this.returnOperation
    ) {
      return Promise.resolve()
    }

    if (this.retryOperation) return this.retryOperation
    if (this.startOperation) return this.startOperation
    if (this.activeRuntime) return Promise.resolve()
    if (this.runtimeDisposeOperation) {
      return this.runtimeDisposeOperation.then(
        () => undefined,
        () => undefined
      )
    }
    return this.trackStart(Promise.resolve().then(() => this.startFresh(false)))
  }

  retry(): Promise<void> {
    if (this.retryOperation) return this.retryOperation
    if (
      this.terminalDisposed ||
      this.cleanupPoisoned ||
      this.returnCommitted ||
      this.returnOperation
    ) {
      return Promise.resolve()
    }

    this.quiesceActiveRuntime()
    const runtimeDisposal = this.disposeRuntime()
    const operation = Promise.resolve().then(async () => {
      try {
        await runtimeDisposal
      } catch {
        this.poisonCleanupFailure()
        return
      }
      await this.startFresh(true)
    })
    this.retryOperation = operation
    const clearRetry = () => {
      if (this.retryOperation === operation) this.retryOperation = undefined
    }
    void operation.then(clearRetry, clearRetry)
    return operation
  }

  returnToOrbit(): Promise<void> {
    if (this.terminalDisposed || this.cleanupPoisoned) {
      return Promise.resolve()
    }
    if (this.returnOperation) return this.returnOperation
    if (this.returnCommitted) return Promise.resolve()

    this.quiesceActiveRuntime()
    this.returnCommitted = true
    const runtimeDisposal = this.disposeRuntime()
    this.publish({
      ...this.snapshot,
      status: 'returning',
      speedMetersPerSecond: 0,
      autopilotPhase: null,
      entryReady: false,
      message: 'Returning to Orbit Hub after runtime cleanup.',
      recovery: 'none',
    })

    const operation = Promise.resolve().then(async () => {
      try {
        await runtimeDisposal
      } catch {
        this.poisonCleanupFailure()
        return
      }

      if (this.terminalDisposed || this.cleanupPoisoned) return

      try {
        await this.navigateToOrbit()
      } catch {
        if (this.terminalDisposed || this.cleanupPoisoned) return
        this.returnCommitted = false
        this.publishFailure(NAVIGATION_FAILURE_MESSAGE)
        return
      }
      if (this.terminalDisposed || this.cleanupPoisoned) return
      this.terminalDisposed = true
      this.publish({
        ...this.snapshot,
        status: 'disposed',
        speedMetersPerSecond: 0,
        autopilotPhase: null,
        entryReady: false,
        message: null,
        recovery: 'none',
      })
      this.releaseHostReferences()
    })
    this.returnOperation = operation
    const clearFailedReturn = () => {
      if (
        this.returnOperation === operation &&
        !this.returnCommitted &&
        !this.terminalDisposed
      ) {
        this.returnOperation = undefined
      }
    }
    void operation.then(clearFailedReturn, clearFailedReturn)
    return operation
  }

  dispose(): Promise<void> {
    if (this.hostDisposeOperation) return this.hostDisposeOperation
    if (this.cleanupPoisoned) return Promise.resolve()

    this.terminalDisposed = true
    this.quiesceActiveRuntime()
    const runtimeDisposal = this.disposeRuntime()
    const operation = Promise.resolve().then(async () => {
      try {
        await runtimeDisposal
        if (this.cleanupPoisoned) return
        this.publish({
          ...this.snapshot,
          status: 'disposed',
          speedMetersPerSecond: 0,
          autopilotPhase: null,
          entryReady: false,
          message: null,
          recovery: 'none',
        })
      } catch {
        this.poisonCleanupFailure()
      } finally {
        this.releaseHostReferences()
      }
    })
    this.hostDisposeOperation = operation
    return operation
  }

  setReducedMotion(reducedMotion: boolean): void {
    this.reducedMotion = reducedMotion
  }

  setRuntimeMount(runtimeMount: SpaceRuntimeMount): void {
    if (this.activeRuntime) {
      throw new Error('Cannot replace the mount of an active Space runtime.')
    }
    if (this.terminalDisposed) {
      throw new Error('Cannot attach a mount to a disposed Space host.')
    }
    this.runtimeMount = runtimeMount
  }

  private trackStart(operation: Promise<void>): Promise<void> {
    this.startOperation = operation
    const clearStart = () => {
      if (this.startOperation === operation) this.startOperation = undefined
    }
    void operation.then(clearStart, clearStart)
    return operation
  }

  private async startFresh(ownedByRetry: boolean): Promise<void> {
    if (
      this.terminalDisposed ||
      this.cleanupPoisoned ||
      this.returnCommitted
    ) {
      return
    }
    if (this.runtimeFactory === null) {
      return
    }
    const mount = this.runtimeMount
    if (mount === null) {
      this.publishFailure(MOUNT_FAILURE_MESSAGE)
      return
    }

    let compatibility: RuntimeCompatibilityReport
    try {
      if (this.preflight === null) {
        throw new TypeError(PREFLIGHT_FAILURE_MESSAGE)
      }
      compatibility = cloneCompatibilityReport(this.preflight())
    } catch {
      if (!this.isStartSuperseded(ownedByRetry, mount)) {
        this.publishPreflightFailure()
      }
      return
    }

    if (this.isStartSuperseded(ownedByRetry, mount)) return
    if (compatibility.status === 'incompatible') {
      this.publish({
        ...this.snapshot,
        status: 'incompatible',
        speedMetersPerSecond: 0,
        autopilotPhase: null,
        entryReady: false,
        message: `This device cannot start the Space runtime: ${compatibility.reasons.join(' ')}`,
        adapterKind: 'unconfigured',
        recovery: 'retry-and-return',
      })
      return
    }

    const generation = ++this.generation
    let ownershipLease: RuntimeOwnershipLease | undefined
    if (this.runtimeOwnership !== null) {
      try {
        ownershipLease = this.runtimeOwnership.acquire(
          `space-route-${generation}`
        )
      } catch {
        this.publishFailure(OWNERSHIP_FAILURE_MESSAGE)
        return
      }
    }
    let port: SpaceRuntimePort
    const pendingCreation = this.beginPendingRuntimeCreation()
    try {
      const created = this.runtimeFactory(Object.freeze({
        initialIntent: this.initialIntent,
        reducedMotion:
          this.reducedMotion ||
          compatibility.navigation === 'reduced-motion',
        compatibility,
        mount,
      }))
      assertRuntimePort(created)
      port = created
    } catch {
      try {
        mount.clear()
        if (ownershipLease) {
          this.poisonUnconfirmedRuntime(FACTORY_FAILURE_MESSAGE)
        } else {
          this.publishFailure(FACTORY_FAILURE_MESSAGE)
        }
      } catch {
        this.poisonCleanupFailure()
      } finally {
        this.finishPendingRuntimeCreation(pendingCreation)
      }
      return
    }

    if (
      this.isStartSuperseded(ownedByRetry, mount) ||
      generation !== this.generation
    ) {
      try {
        await this.disposeUnownedRuntime(port, mount, ownershipLease)
      } catch {
        this.poisonCleanupFailure()
      } finally {
        this.finishPendingRuntimeCreation(pendingCreation)
      }
      return
    }

    const active: ActiveRuntime = {
      generation,
      port,
      mount,
      lifecycle: new RuntimeLifecycleCoordinator(port),
      unsubscribe: () => undefined,
      acceptingPublications: true,
      lifecycleStarted: false,
      latestPublication: undefined,
      retirementOperation: undefined,
      ownershipLease,
      subscriptionCleanupConfirmed: false,
    }
    this.activeRuntime = active
    this.finishPendingRuntimeCreation(pendingCreation)
    this.publish({
      ...this.snapshot,
      status: 'loading',
      speedMetersPerSecond: 0,
      autopilotPhase: null,
      entryReady: false,
      message: null,
      adapterKind: port.adapterKind,
      recovery: 'none',
    })

    try {
      const unsubscribe = port.subscribe((publication) => {
        this.acceptPublication(active, publication)
      })
      if (typeof unsubscribe !== 'function') {
        throw new TypeError('Space runtime subscription must return cleanup.')
      }
      active.unsubscribe = unsubscribe
      active.subscriptionCleanupConfirmed = true
      if (this.activeRuntime !== active) {
        await active.retirementOperation
        return
      }
      if (active.acceptingPublications) {
        this.acceptPublication(active, port.getSnapshot())
      }
    } catch {
      active.acceptingPublications = false
      this.publishFailure(INVALID_PUBLICATION_MESSAGE)
      await this.retireTerminalRuntime(active)
      return
    }

    if (this.isInactive(active) || this.isTerminalPublication()) {
      await active.retirementOperation
      return
    }

    try {
      await active.lifecycle.initialize()
      if (this.isInactive(active) || this.isTerminalPublication()) {
        await active.retirementOperation
        return
      }
      await active.lifecycle.start()
      if (this.isInactive(active)) {
        await active.retirementOperation
        return
      }
      active.lifecycleStarted = true
      if (active.latestPublication) {
        this.applyPublication(active, active.latestPublication)
      }
    } catch {
      if (!this.isInactive(active)) {
        active.acceptingPublications = false
        this.publishFailure(LIFECYCLE_FAILURE_MESSAGE)
      }
      await this.retireTerminalRuntime(active)
    }
  }

  private acceptPublication(active: ActiveRuntime, value: unknown): void {
    if (this.isInactive(active) || !active.acceptingPublications) return

    let publication: SpaceRuntimePublishedSnapshot
    try {
      publication = parseSpaceRuntimePublishedSnapshot(value)
    } catch {
      active.acceptingPublications = false
      this.publishFailure(INVALID_PUBLICATION_MESSAGE)
      void this.retireTerminalRuntime(active)
      return
    }

    active.latestPublication = publication
    if (publication.status === 'ready' && !active.lifecycleStarted) return
    this.applyPublication(active, publication)
    if (
      publication.status === 'failed' ||
      publication.status === 'incompatible'
    ) {
      active.acceptingPublications = false
      void this.retireTerminalRuntime(active)
    }
  }

  private applyPublication(
    active: ActiveRuntime,
    publication: SpaceRuntimePublishedSnapshot
  ): void {
    if (this.isInactive(active) || !active.acceptingPublications) return
    this.publish({
      ...this.snapshot,
      status: publication.status,
      speedMetersPerSecond: publication.speedMetersPerSecond,
      controlMode: publication.controlMode,
      autopilotPhase: publication.autopilotPhase,
      selectedTargetId: publication.selectedTargetId,
      entryReady: publication.entryReady,
      message: publication.message,
      adapterKind: active.port.adapterKind,
      recovery:
        publication.status === 'failed' ||
        publication.status === 'incompatible'
          ? 'retry-and-return'
          : 'none',
    })
  }

  private isInactive(active: ActiveRuntime): boolean {
    return (
      this.activeRuntime !== active ||
      active.generation !== this.generation ||
      !active.acceptingPublications
    )
  }

  private isStartSuperseded(
    ownedByRetry: boolean,
    mount: SpaceRuntimeMount
  ): boolean {
    return (
      this.terminalDisposed ||
      this.cleanupPoisoned ||
      this.returnCommitted ||
      (!ownedByRetry && this.retryOperation !== undefined) ||
      this.runtimeMount !== mount
    )
  }

  private isTerminalPublication(): boolean {
    return (
      this.snapshot.status === 'failed' ||
      this.snapshot.status === 'incompatible'
    )
  }

  private retireTerminalRuntime(active: ActiveRuntime): Promise<void> {
    if (active.retirementOperation) return active.retirementOperation
    if (this.activeRuntime !== active) return Promise.resolve()

    void this.disposeRuntime()
    return active.retirementOperation ?? Promise.resolve()
  }

  private disposeUnownedRuntime(
    port: SpaceRuntimePort,
    mount: SpaceRuntimeMount,
    ownershipLease: RuntimeOwnershipLease | undefined
  ): Promise<void> {
    const previousDisposal = this.runtimeDisposeOperation
    const operation = Promise.resolve().then(async () => {
      if (previousDisposal) await previousDisposal

      let disposalError: unknown
      try {
        await port.dispose()
      } catch (error) {
        disposalError = error
      }

      try {
        mount.clear()
      } catch (error) {
        disposalError ??= error
      }

      if (disposalError === undefined) {
        try {
          ownershipLease?.release()
        } catch (error) {
          disposalError = error
        }
      }

      if (disposalError !== undefined) throw disposalError
    })
    return this.trackRuntimeDisposal(operation)
  }

  private disposeRuntime(): Promise<void> {
    if (this.runtimeDisposeOperation) return this.runtimeDisposeOperation
    const active = this.activeRuntime
    if (!active) {
      return (
        this.pendingRuntimeCreation?.retirementOperation ?? Promise.resolve()
      )
    }

    this.activeRuntime = undefined
    this.generation += 1
    active.acceptingPublications = false

    const operation = Promise.resolve().then(async () => {
      let disposalError: unknown = active.subscriptionCleanupConfirmed
        ? undefined
        : new Error('Space runtime subscription cleanup was not confirmed.')
      try {
        await active.unsubscribe()
      } catch (error) {
        disposalError = error
      }

      try {
        await active.lifecycle.dispose()
      } catch (error) {
        disposalError = error
      }

      try {
        active.mount.clear()
      } catch (error) {
        disposalError ??= error
      }

      if (disposalError === undefined) {
        try {
          active.ownershipLease?.release()
        } catch (error) {
          disposalError = error
        }
      }

      if (disposalError !== undefined) throw disposalError
    })
    const trackedDisposal = this.trackRuntimeDisposal(operation)
    active.retirementOperation = trackedDisposal.then(
      () => undefined,
      () => {
        this.poisonCleanupFailure()
      }
    )
    return trackedDisposal
  }

  private trackRuntimeDisposal(operation: Promise<void>): Promise<void> {
    this.runtimeDisposeOperation = operation
    const clearOperation = () => {
      if (this.runtimeDisposeOperation === operation) {
        this.runtimeDisposeOperation = undefined
      }
    }
    void operation.then(clearOperation, clearOperation)
    return operation
  }

  private beginPendingRuntimeCreation(): PendingRuntimeCreation {
    if (this.pendingRuntimeCreation) {
      throw new Error('Space runtime creation is already pending.')
    }
    let resolveRetirement!: () => void
    const retirementOperation = new Promise<void>((resolve) => {
      resolveRetirement = resolve
    })
    let finished = false
    const pending = {
      retirementOperation,
      finish: () => {
        if (finished) return
        finished = true
        resolveRetirement()
      },
    }
    this.pendingRuntimeCreation = pending
    return pending
  }

  private finishPendingRuntimeCreation(pending: PendingRuntimeCreation): void {
    pending.finish()
    if (this.pendingRuntimeCreation === pending) {
      this.pendingRuntimeCreation = undefined
    }
  }

  private poisonCleanupFailure(): void {
    this.cleanupPoisoned = true
    this.terminalDisposed = true
    this.publishFailure(CLEANUP_FAILURE_MESSAGE, 'reload-required')
    this.releaseHostReferences()
  }

  private poisonUnconfirmedRuntime(message: string): void {
    this.cleanupPoisoned = true
    this.terminalDisposed = true
    this.publishFailure(message, 'reload-required')
    this.releaseHostReferences()
  }

  private publishFailure(
    message: string,
    recovery: SpaceHostSnapshot['recovery'] = 'retry-and-return'
  ): void {
    this.publish({
      ...this.snapshot,
      status: 'failed',
      speedMetersPerSecond: 0,
      autopilotPhase: null,
      entryReady: false,
      message,
      recovery,
    })
  }

  private publishPreflightFailure(): void {
    this.publish({
      ...this.snapshot,
      status: 'failed',
      speedMetersPerSecond: 0,
      autopilotPhase: null,
      entryReady: false,
      message: PREFLIGHT_FAILURE_MESSAGE,
      adapterKind: 'unconfigured',
      recovery: 'retry-and-return',
    })
  }

  private quiesceActiveRuntime(): void {
    if (this.activeRuntime) {
      this.activeRuntime.acceptingPublications = false
    }
  }

  private releaseHostReferences(): void {
    this.runtimeMount = null
    this.subscribers.clear()
  }

  private publish(snapshot: SpaceHostSnapshot): void {
    const next = freezeSnapshot(snapshot)
    if (snapshotsEqual(this.snapshot, next)) return
    this.snapshot = next
    for (const subscriber of [...this.subscribers]) {
      try {
        subscriber()
      } catch {
        // A host observer cannot block lifecycle cleanup or other observers.
      }
    }
  }
}

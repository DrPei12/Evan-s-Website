import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import {
  InputSystem,
  type InputSystemOptions,
} from '../src/components/knowledge-space/runtime/input/InputSystem.ts'
import type { FlightInput } from '../src/lib/knowledge-space/inputMapping.ts'

const ZERO_INPUT = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
}) satisfies FlightInput

class TestKeyboardEvent extends Event {
  readonly code: string
  private readonly inputTarget: EventTarget | null
  private readonly inputPath: EventTarget[]

  constructor(
    type: 'keydown' | 'keyup',
    code: string,
    inputTarget: EventTarget | null = null,
    inputPath: EventTarget[] = []
  ) {
    super(type)
    this.code = code
    this.inputTarget = inputTarget
    this.inputPath = inputPath
  }

  override get target(): EventTarget | null {
    return this.inputTarget ?? super.target
  }

  override composedPath(): EventTarget[] {
    return this.inputPath.length > 0 ? [...this.inputPath] : super.composedPath()
  }
}

class TestMouseEvent extends Event {
  readonly movementX: number
  readonly movementY: number

  constructor(movementX: number, movementY: number) {
    super('mousemove')
    this.movementX = movementX
    this.movementY = movementY
  }
}

class TrackedEventTarget extends EventTarget {
  readonly added: string[] = []
  readonly addAttempts: string[] = []
  readonly removed: string[] = []
  onRemove: ((type: string) => void) | undefined
  matchMediaCalls = 0
  failNextAddType: string | undefined
  readonly failRemoveTypes = new Set<string>()

  matchMedia(): MediaQueryList {
    this.matchMediaCalls += 1
    throw new Error('InputSystem must not create a media-query listener.')
  }

  override addEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: AddEventListenerOptions | boolean
  ): void {
    this.addAttempts.push(type)
    if (this.failNextAddType === type) {
      this.failNextAddType = undefined
      throw new Error(`synthetic add failure: ${type}`)
    }
    this.added.push(type)
    super.addEventListener(type, callback, options)
  }

  override removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: EventListenerOptions | boolean
  ): void {
    this.removed.push(type)
    this.onRemove?.(type)
    if (this.failRemoveTypes.has(type)) {
      throw new Error(`synthetic remove failure: ${type}`)
    }
    super.removeEventListener(type, callback, options)
  }
}

class FakeDocument extends TrackedEventTarget {
  hidden = false
  activeElement: Element | null = null
  pointerLockElement: Element | null = null
  exitPointerLockCalls = 0
  throwOnExitPointerLock = false

  exitPointerLock(): Promise<void> {
    this.exitPointerLockCalls += 1
    if (this.throwOnExitPointerLock) {
      throw new Error('synthetic pointer lock release failure')
    }
    this.pointerLockElement = null
    this.dispatchEvent(new Event('pointerlockchange'))
    return Promise.resolve()
  }
}

class FakePointerTarget extends EventTarget {
  requestPointerLockCalls = 0
  requestImplementation: (() => Promise<void>) | undefined
  private readonly documentTarget: FakeDocument

  constructor(documentTarget: FakeDocument) {
    super()
    this.documentTarget = documentTarget
  }

  requestPointerLock(): Promise<void> {
    this.requestPointerLockCalls += 1
    if (this.requestImplementation) return this.requestImplementation()
    this.documentTarget.pointerLockElement = this as unknown as Element
    this.documentTarget.dispatchEvent(new Event('pointerlockchange'))
    return Promise.resolve()
  }
}

class FakeFormControl extends EventTarget {
  readonly tagName: string
  readonly isContentEditable: boolean

  constructor(tagName = 'INPUT', isContentEditable = false) {
    super()
    this.tagName = tagName
    this.isContentEditable = isContentEditable
  }
}

function createSystem(options: Partial<InputSystemOptions> = {}) {
  const windowTarget = new TrackedEventTarget()
  const documentTarget = new FakeDocument()
  const pointerTarget = new FakePointerTarget(documentTarget)
  const system = new InputSystem(pointerTarget as unknown as HTMLElement, {
    ...options,
    windowTarget: windowTarget as unknown as Window,
    documentTarget: documentTarget as unknown as Document,
    pointerSensitivity: options.pointerSensitivity ?? 0.01,
    reducedMotion: options.reducedMotion ?? false,
  })

  return { system, windowTarget, documentTarget, pointerTarget }
}

test('start alone binds the exact route-local keyboard and pointer listeners once', () => {
  const { system, windowTarget, documentTarget } = createSystem()

  assert.deepEqual(windowTarget.added, [])
  assert.deepEqual(documentTarget.added, [])

  system.start()
  system.start()

  assert.deepEqual(windowTarget.added.sort(), [
    'blur',
    'keydown',
    'keyup',
  ])
  assert.deepEqual(documentTarget.added.sort(), [
    'mousemove',
    'pointerlockchange',
    'pointerlockerror',
    'visibilitychange',
  ])
})

test('constructor rejects invalid pointer sensitivity before binding input', () => {
  for (const pointerSensitivity of [
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    -0.01,
  ]) {
    assert.throws(
      () => createSystem({ pointerSensitivity }),
      /pointer sensitivity.*finite.*non-negative/i
    )
  }

  assert.doesNotThrow(() => createSystem({ pointerSensitivity: 0 }))
})

test('start rolls back a partial bind and remains retryable', () => {
  const { system, windowTarget, documentTarget } = createSystem()
  documentTarget.failNextAddType = 'pointerlockchange'

  assert.throws(() => system.start(), /synthetic add failure: pointerlockchange/)
  assert.deepEqual(windowTarget.removed.sort(), windowTarget.added.sort())
  assert.deepEqual(documentTarget.removed.sort(), ['mousemove'])

  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  assert.deepEqual(system.read(), ZERO_INPUT)

  system.start()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  assert.deepEqual(system.read(), { ...ZERO_INPUT, thrust: 1 })
})

test('dispose attempts every cleanup, releases owned lock, and surfaces remove failure', async () => {
  const { system, windowTarget, documentTarget } = createSystem()
  system.start()
  await system.requestPointerLock()
  windowTarget.failRemoveTypes.add('keyup')

  assert.throws(() => system.dispose(), /synthetic remove failure: keyup/)
  assert.deepEqual(windowTarget.removed.sort(), [
    'blur',
    'keydown',
    'keyup',
  ])
  assert.deepEqual(documentTarget.removed.sort(), [
    'mousemove',
    'pointerlockchange',
    'pointerlockerror',
    'visibilitychange',
  ])
  assert.equal(documentTarget.exitPointerLockCalls, 1)
  assert.doesNotThrow(() => system.dispose())
})

test('read maps keyboard state into cached immutable flight samples after start', () => {
  const { system, windowTarget } = createSystem()

  const beforeStart = system.read()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  assert.deepEqual(beforeStart, ZERO_INPUT)
  assert.equal(Object.isFrozen(beforeStart), true)
  assert.equal(system.read(), beforeStart)

  system.start()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyD'))

  const active = system.read()
  assert.deepEqual(active, { ...ZERO_INPUT, thrust: 1, strafeX: 1 })
  assert.equal(Object.isFrozen(active), true)
  assert.equal(system.read(), active)

  windowTarget.dispatchEvent(new TestKeyboardEvent('keyup', 'KeyW'))
  const afterKeyUp = system.read()
  assert.deepEqual(afterKeyUp, { ...ZERO_INPUT, strafeX: 1 })
  assert.notEqual(afterKeyUp, active)
})

test('Shift is a held keyboard boost while Ctrl remains vertical descent', () => {
  const { system, windowTarget } = createSystem()
  system.start()

  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'ShiftLeft'))
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'ControlLeft'))
  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    strafeY: -1,
    boost: 1,
  })

  windowTarget.dispatchEvent(new TestKeyboardEvent('keyup', 'ShiftLeft'))
  assert.deepEqual(system.read(), { ...ZERO_INPUT, strafeY: -1 })
})

test('keyboard events suppress form targets and contenteditable composed paths', () => {
  const { system, windowTarget, documentTarget } = createSystem()
  const formControl = new FakeFormControl()
  const shadowHost = new FakeFormControl('DIV')
  const editable = new FakeFormControl('DIV', true)
  system.start()
  documentTarget.activeElement = null

  windowTarget.dispatchEvent(
    new TestKeyboardEvent('keydown', 'KeyW', formControl)
  )
  assert.deepEqual(system.read(), ZERO_INPUT)

  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyD'))
  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    thrust: 1,
    strafeX: 1,
  })

  windowTarget.dispatchEvent(
    new TestKeyboardEvent('keyup', 'KeyW', shadowHost, [editable, shadowHost])
  )
  assert.deepEqual(system.read(), ZERO_INPUT)
})

test('explicit owned pointer lock accumulates delta for exactly one read', async () => {
  const { system, windowTarget, documentTarget, pointerTarget } = createSystem()
  system.start()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))

  documentTarget.dispatchEvent(new TestMouseEvent(100, -100))
  assert.equal(pointerTarget.requestPointerLockCalls, 0)
  assert.deepEqual(system.read(), { ...ZERO_INPUT, thrust: 1 })

  await system.requestPointerLock()
  assert.equal(pointerTarget.requestPointerLockCalls, 1)
  documentTarget.dispatchEvent(new TestMouseEvent(10, -5))
  documentTarget.dispatchEvent(new TestMouseEvent(5, -5))

  const pointerFrame = system.read()
  assert.deepEqual(pointerFrame, {
    ...ZERO_INPUT,
    thrust: 1,
    pitch: 0.1,
    yaw: 0.15,
  })
  assert.equal(Object.isFrozen(pointerFrame), true)

  const nextFrame = system.read()
  assert.deepEqual(nextFrame, { ...ZERO_INPUT, thrust: 1 })
  assert.notEqual(nextFrame, pointerFrame)
  assert.equal(system.read(), nextFrame)
})

test('concurrent pointer-lock requests coalesce into one operation', async () => {
  const { system, documentTarget, pointerTarget } = createSystem()
  let finishRequest: (() => void) | undefined
  const requestGate = new Promise<void>((resolve) => {
    finishRequest = resolve
  })
  pointerTarget.requestImplementation = () => requestGate
  system.start()

  const first = system.requestPointerLock()
  const second = system.requestPointerLock()
  const sharedPromise = first === second
  documentTarget.pointerLockElement = pointerTarget as unknown as Element
  documentTarget.dispatchEvent(new Event('pointerlockchange'))
  assert.ok(finishRequest)
  finishRequest()
  await Promise.all([first, second])

  assert.equal(sharedPromise, true)
  assert.equal(pointerTarget.requestPointerLockCalls, 1)
})

test('a stale request failure cannot clear confirmed owned pointer lock', async () => {
  const { system, documentTarget, pointerTarget } = createSystem()
  let failRequest: ((error: Error) => void) | undefined
  pointerTarget.requestImplementation = () =>
    new Promise<void>((_resolve, reject) => {
      failRequest = reject
    })
  system.start()

  const request = system.requestPointerLock()
  documentTarget.pointerLockElement = pointerTarget as unknown as Element
  documentTarget.dispatchEvent(new Event('pointerlockchange'))
  assert.ok(failRequest)
  failRequest(new Error('stale pointer request failure'))
  await assert.rejects(request, /stale pointer request failure/)

  documentTarget.dispatchEvent(new TestMouseEvent(10, -5))
  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    pitch: 0.05,
    yaw: 0.1,
  })
})

test('unrelated global pointer-lock error preserves established ownership', async () => {
  const { system, documentTarget } = createSystem()
  system.start()
  await system.requestPointerLock()

  documentTarget.dispatchEvent(new Event('pointerlockerror'))
  documentTarget.dispatchEvent(new TestMouseEvent(10, -5))

  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    pitch: 0.05,
    yaw: 0.1,
  })
})

test('star-map and form focus fail closed without resurrecting held input', async () => {
  const { system, windowTarget, documentTarget } = createSystem()
  system.start()
  await system.requestPointerLock()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  documentTarget.dispatchEvent(new TestMouseEvent(10, -10))

  system.setFocusOwner('star-map')
  assert.deepEqual(system.read(), ZERO_INPUT)
  system.setFocusOwner('none')
  assert.deepEqual(system.read(), ZERO_INPUT)

  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyD'))
  documentTarget.activeElement = new FakeFormControl() as unknown as Element
  assert.deepEqual(system.read(), ZERO_INPUT)
  documentTarget.activeElement = null
  assert.deepEqual(system.read(), ZERO_INPUT)
})

test('blur and hidden invalidate pending pointer-lock grants and release late locks', async () => {
  for (const trigger of ['blur', 'hidden'] as const) {
    const { system, windowTarget, documentTarget, pointerTarget } = createSystem()
    let finishRequest: (() => void) | undefined
    pointerTarget.requestImplementation = () =>
      new Promise<void>((resolve) => {
        finishRequest = resolve
      })
    system.start()

    const request = system.requestPointerLock()
    if (trigger === 'blur') {
      windowTarget.dispatchEvent(new Event('blur'))
    } else {
      documentTarget.hidden = true
      documentTarget.dispatchEvent(new Event('visibilitychange'))
    }

    documentTarget.pointerLockElement = pointerTarget as unknown as Element
    documentTarget.dispatchEvent(new Event('pointerlockchange'))
    assert.ok(finishRequest)
    finishRequest()

    await assert.rejects(request, /pointer lock request.*invalidated/i)
    assert.equal(documentTarget.exitPointerLockCalls, 1)
    assert.equal(documentTarget.pointerLockElement, null)

    documentTarget.dispatchEvent(new TestMouseEvent(10, -5))
    assert.deepEqual(system.read(), ZERO_INPUT)
  }
})

test('blur and hidden state zero input and release only this system owned lock', async () => {
  const owned = createSystem()
  owned.system.start()
  await owned.system.requestPointerLock()
  owned.windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  owned.documentTarget.dispatchEvent(new TestMouseEvent(20, -20))

  owned.windowTarget.dispatchEvent(new Event('blur'))

  assert.deepEqual(owned.system.read(), ZERO_INPUT)
  assert.equal(owned.documentTarget.exitPointerLockCalls, 1)

  const hidden = createSystem()
  hidden.system.start()
  await hidden.system.requestPointerLock()
  hidden.windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyD'))
  hidden.documentTarget.dispatchEvent(new TestMouseEvent(20, -20))
  hidden.documentTarget.hidden = true
  hidden.documentTarget.dispatchEvent(new Event('visibilitychange'))

  assert.deepEqual(hidden.system.read(), ZERO_INPUT)
  assert.equal(hidden.documentTarget.exitPointerLockCalls, 1)

  const external = createSystem()
  external.system.start()
  external.documentTarget.pointerLockElement =
    external.pointerTarget as unknown as Element
  external.documentTarget.dispatchEvent(new Event('pointerlockchange'))
  external.windowTarget.dispatchEvent(new Event('blur'))
  external.documentTarget.hidden = true
  external.documentTarget.dispatchEvent(new Event('visibilitychange'))

  assert.equal(external.documentTarget.exitPointerLockCalls, 0)
  assert.deepEqual(external.system.read(), ZERO_INPUT)
})

test('dispose zeroes first, removes every listener once, and stays terminal on release failure', async () => {
  const { system, windowTarget, documentTarget, pointerTarget } = createSystem()
  system.start()
  await system.requestPointerLock()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  documentTarget.dispatchEvent(new TestMouseEvent(20, -20))
  documentTarget.throwOnExitPointerLock = true

  let removalsObserved = 0
  const assertZeroBeforeRemoval = () => {
    removalsObserved += 1
    assert.deepEqual(system.read(), ZERO_INPUT)
  }
  windowTarget.onRemove = assertZeroBeforeRemoval
  documentTarget.onRemove = assertZeroBeforeRemoval

  system.dispose()
  system.dispose()

  assert.equal(removalsObserved, 7)
  assert.deepEqual(windowTarget.removed.sort(), windowTarget.added.sort())
  assert.deepEqual(documentTarget.removed.sort(), documentTarget.added.sort())
  assert.equal(documentTarget.exitPointerLockCalls, 1)

  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyS'))
  documentTarget.dispatchEvent(new TestMouseEvent(-100, 100))
  documentTarget.dispatchEvent(new Event('pointerlockchange'))
  system.setFocusOwner('none')
  system.start()

  assert.deepEqual(system.read(), ZERO_INPUT)
  assert.equal(pointerTarget.requestPointerLockCalls, 1)
  await assert.rejects(system.requestPointerLock(), /disposed/i)
})

test('reduced motion preserves flight navigation without matchMedia ownership', async () => {
  const { system, windowTarget, documentTarget } = createSystem({
    reducedMotion: true,
  })
  system.start()
  await system.requestPointerLock()
  windowTarget.dispatchEvent(new TestKeyboardEvent('keydown', 'KeyW'))
  documentTarget.dispatchEvent(new TestMouseEvent(10, -5))

  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    thrust: 1,
    pitch: 0.05,
    yaw: 0.1,
  })

  system.setReducedMotion(false)
  documentTarget.dispatchEvent(new TestMouseEvent(10, -5))
  assert.deepEqual(system.read(), {
    ...ZERO_INPUT,
    thrust: 1,
    pitch: 0.05,
    yaw: 0.1,
  })
  assert.equal(windowTarget.matchMediaCalls, 0)
})

test('InputSystem stays renderer-neutral and delegates semantic mapping', async () => {
  const source = await readFile(
    new URL(
      '../src/components/knowledge-space/runtime/input/InputSystem.ts',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(source, /mapFlightInput/)
  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:touch|gamepad|THREE|Spark|Rapier|React|renderer|canvas|matchMedia|createElement)\b/
  )
  assert.doesNotMatch(source, /(?:window|globalThis)\s*\[[^\]]+\]\s*=/)
})

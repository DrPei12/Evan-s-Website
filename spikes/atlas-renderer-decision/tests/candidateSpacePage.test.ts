import assert from 'node:assert/strict'
import test from 'node:test'

import type { CandidateShellController } from '../src/space/candidateShell.ts'
import type {
  CandidateSpaceRuntime,
  CandidateSpaceRuntimeListener,
  CandidateSpaceRuntimeSnapshot,
} from '../src/space/candidateSpaceRuntime.ts'
import { connectCandidateSpacePage } from '../src/space/candidateSpacePage.ts'

class FakeButton extends EventTarget {
  blurCalls = 0

  click(): void {
    this.dispatchEvent(new Event('click'))
  }

  blur(): void {
    this.blurCalls += 1
  }
}

function snapshot(
  status: CandidateSpaceRuntimeSnapshot['status'],
  message = `runtime ${status}`,
): CandidateSpaceRuntimeSnapshot {
  return Object.freeze({
    backend: status === 'created' || status === 'initializing'
      ? 'uninitialized'
      : 'webgpu',
    status,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
    speed: 0,
    flightControlMode: 'arcade-assisted',
    planetRadiusMeters: 6_371_000,
    surfaceAltitudeMeters: 70_081_000,
    speedLimitMetersPerSecond: 500_000,
    collisionAvoidanceActive: false,
    controlMode: 'autopilot',
    phase: 'aligning',
    target: 'ai-research',
    distance: 76_452_000,
    projectedDiameter: 103,
    lod: 'point',
    incomingLod: null,
    weights: Object.freeze({ point: 1, sphere: 0, atmosphere: 0, near: 0 }),
    canvasCount: status === 'created' ? 0 : 1,
    materialSource: 'procedural-candidate',
    appliedInput: Object.freeze({
      thrust: 0,
      strafeX: 0,
      strafeY: 0,
      pitch: 0,
      yaw: 0,
      roll: 0,
      brake: 0,
      boost: 0,
    }),
    vehicleVisual: null,
    viewVisual: null,
    message,
  })
}

function harness(options: Readonly<{ initializeError?: Error }> = {}) {
  const controls = {
    approach: new FakeButton(),
    fullscreen: new FakeButton(),
    manual: new FakeButton(),
    pointerLock: new FakeButton(),
  }
  const shellTransitions: Array<{ status: string; message: string }> = []
  const runtimeTexts: string[] = []
  let shellDestroyed = 0
  const shell = {
    canvasMount: {} as HTMLElement,
    controls,
    getSnapshot: () => ({ status: 'compatibility', message: 'checking' }),
    renderText: () => runtimeTexts.at(-1) ?? '{}',
    setState(transition) {
      shellTransitions.push(transition)
      return Object.freeze({ ...transition })
    },
    setRuntimeText(text) {
      runtimeTexts.push(text)
    },
    destroy() {
      shellDestroyed += 1
    },
  } satisfies CandidateShellController

  let current = snapshot('created')
  const listeners = new Set<CandidateSpaceRuntimeListener>()
  const calls: string[] = []
  const runtime = {
    async initialize() {
      calls.push('initialize')
      if (options.initializeError) throw options.initializeError
      current = snapshot('ready')
      for (const listener of listeners) listener(current)
    },
    start() {
      calls.push('start')
      current = snapshot('running')
      for (const listener of listeners) listener(current)
    },
    advanceTime() {},
    renderText: () => JSON.stringify({ runtime: current }),
    getSnapshot: () => current,
    subscribe(listener) {
      calls.push('subscribe')
      listeners.add(listener)
      listener(current)
      return () => {
        calls.push('unsubscribe')
        listeners.delete(listener)
      }
    },
    async requestPointerLock() {
      calls.push('pointer-lock')
    },
    selectAiResearch() {
      calls.push('select')
    },
    resumeAutopilot() {
      calls.push('autopilot')
    },
    setManual() {
      calls.push('manual')
    },
    dispose() {
      calls.push('dispose')
      current = snapshot('disposed')
    },
  } satisfies CandidateSpaceRuntime

  let fullscreenElement: unknown = null
  const fullscreenCalls: string[] = []
  const fullscreenDocument = {
    get fullscreenElement() {
      return fullscreenElement
    },
    async exitFullscreen() {
      fullscreenCalls.push('exit')
      fullscreenElement = null
    },
  }
  const fullscreenTarget = {
    async requestFullscreen() {
      fullscreenCalls.push('enter')
      fullscreenElement = fullscreenTarget
    },
  }

  return {
    calls,
    controls,
    fullscreenCalls,
    fullscreenDocument,
    fullscreenTarget,
    listeners,
    runtime,
    runtimeTexts,
    shell,
    shellDestroyed: () => shellDestroyed,
    shellTransitions,
  }
}

test('page connection initializes, starts, mirrors runtime state, and wires controls', async () => {
  const subject = harness()
  const page = connectCandidateSpacePage({
    shell: subject.shell,
    runtime: subject.runtime,
    fullscreenDocument: subject.fullscreenDocument,
    fullscreenTarget: subject.fullscreenTarget,
  })

  await page.ready
  subject.controls.approach.click()
  subject.controls.manual.click()
  subject.controls.pointerLock.click()
  subject.controls.fullscreen.click()
  await Promise.resolve()

  assert.deepEqual(subject.calls.slice(0, 3), ['subscribe', 'initialize', 'start'])
  assert.equal(subject.calls.includes('select'), true)
  assert.equal(subject.calls.includes('autopilot'), true)
  assert.equal(subject.calls.includes('manual'), true)
  assert.equal(subject.calls.includes('pointer-lock'), true)
  assert.deepEqual(
    Object.values(subject.controls).map((control) => control.blurCalls),
    [1, 1, 1, 1],
  )
  assert.deepEqual(subject.fullscreenCalls, ['enter'])
  assert.equal(subject.shellTransitions.at(-1)?.status, 'ready')
  assert.match(subject.runtimeTexts.at(-1) ?? '', /"status":"running"/)

  page.dispose()
  page.dispose()
  assert.equal(subject.listeners.size, 0)
  assert.equal(subject.calls.filter((call) => call === 'dispose').length, 1)
  assert.equal(subject.shellDestroyed(), 1)
})

test('page connection reports initialization failure and never starts', async () => {
  const subject = harness({ initializeError: new Error('adapter unavailable') })
  const page = connectCandidateSpacePage({
    shell: subject.shell,
    runtime: subject.runtime,
    fullscreenDocument: subject.fullscreenDocument,
    fullscreenTarget: subject.fullscreenTarget,
  })

  await page.ready

  assert.equal(subject.calls.includes('start'), false)
  assert.deepEqual(subject.shellTransitions.at(-1), {
    status: 'error',
    message: 'adapter unavailable',
  })
  page.dispose()
})

test('fullscreen control toggles through the injected document boundary', async () => {
  const subject = harness()
  const page = connectCandidateSpacePage({
    shell: subject.shell,
    runtime: subject.runtime,
    fullscreenDocument: subject.fullscreenDocument,
    fullscreenTarget: subject.fullscreenTarget,
  })
  await page.ready

  subject.controls.fullscreen.click()
  await Promise.resolve()
  subject.controls.fullscreen.click()
  await Promise.resolve()

  assert.deepEqual(subject.fullscreenCalls, ['enter', 'exit'])
  page.dispose()
})

test('FLIGHT CONTROL always enters manual mouse flight before pointer lock', async () => {
  const subject = harness()
  const page = connectCandidateSpacePage({
    shell: subject.shell,
    runtime: subject.runtime,
    fullscreenDocument: subject.fullscreenDocument,
    fullscreenTarget: subject.fullscreenTarget,
  })
  await page.ready
  const before = subject.calls.length

  subject.controls.pointerLock.click()
  await Promise.resolve()

  assert.deepEqual(subject.calls.slice(before), ['manual', 'pointer-lock'])
  page.dispose()
})

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import type { RuntimeFeatureSnapshot } from '../src/lib/knowledge-space/runtime/compatibility.ts'

type BrowserProbeEnvironment = Readonly<{
  window?: unknown
  document?: unknown
  navigator?: unknown
}>

type CompatibilityProbeModule = Readonly<{
  probeRuntimeFeatures: (
    environment?: BrowserProbeEnvironment
  ) => RuntimeFeatureSnapshot
}>

const loadProbe = () =>
  import('../src/lib/knowledge-space/runtime/compatibilityProbe.ts') as Promise<CompatibilityProbeModule>

const unavailableSnapshot = Object.freeze({
  browser: false,
  keyboard: false,
  mouse: false,
  pointerLock: false,
  canvas: false,
  requestAnimationFrame: false,
  webgpu: false,
  webgl2: false,
  reducedMotion: false,
}) satisfies RuntimeFeatureSnapshot

test('browser probe samples every feature without attaching or retaining resources', async () => {
  const { probeRuntimeFeatures } = await loadProbe()
  const events: string[] = []
  let listenerAttempts = 0
  let attachmentAttempts = 0
  let canvasRemovals = 0
  let contextLosses = 0
  let requestAdapterCalls = 0

  const canvas = {
    getContext(type: string) {
      events.push(`context:${type}`)
      return {
        getExtension(extension: string) {
          events.push(`extension:${extension}`)
          return {
            loseContext() {
              contextLosses += 1
            },
          }
        },
      }
    },
    remove() {
      canvasRemovals += 1
    },
  }
  const ElementConstructor = function ElementConstructor() {}
  ElementConstructor.prototype.requestPointerLock = () => undefined
  const snapshot = probeRuntimeFeatures({
    window: {
      KeyboardEvent: function KeyboardEvent() {},
      MouseEvent: function MouseEvent() {},
      Element: ElementConstructor,
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => undefined,
      matchMedia(query: string) {
        events.push(`media:${query}`)
        return {
          matches: true,
          addEventListener() {
            listenerAttempts += 1
          },
          addListener() {
            listenerAttempts += 1
          },
        }
      },
    },
    document: {
      body: {
        appendChild() {
          attachmentAttempts += 1
        },
      },
      pointerLockElement: null,
      exitPointerLock: () => undefined,
      createElement(tagName: string) {
        events.push(`element:${tagName}`)
        return canvas
      },
    },
    navigator: {
      gpu: {
        requestAdapter() {
          requestAdapterCalls += 1
          throw new Error('capability probe must not request an adapter')
        },
      },
    },
  })

  assert.deepEqual(snapshot, {
    browser: true,
    keyboard: true,
    mouse: true,
    pointerLock: true,
    canvas: true,
    requestAnimationFrame: true,
    webgpu: true,
    webgl2: true,
    reducedMotion: true,
  })
  assert.equal(Object.isFrozen(snapshot), true)
  assert.deepEqual(events, [
    'element:canvas',
    'context:webgl2',
    'extension:WEBGL_lose_context',
    'media:(prefers-reduced-motion: reduce)',
  ])
  assert.equal(contextLosses, 1)
  assert.equal(canvasRemovals, 1)
  assert.equal(attachmentAttempts, 0)
  assert.equal(listenerAttempts, 0)
  assert.equal(requestAdapterCalls, 0)
})

test('WebGPU requires a callable requestAdapter entry point', async () => {
  const { probeRuntimeFeatures } = await loadProbe()
  const snapshot = probeRuntimeFeatures({
    window: {},
    document: {},
    navigator: { gpu: {} },
  })

  assert.equal(snapshot.webgpu, false)
})

test('browser probe is SSR-safe and returns a frozen unavailable snapshot', async () => {
  const { probeRuntimeFeatures } = await loadProbe()
  const injected = probeRuntimeFeatures({})
  const defaultSnapshot = probeRuntimeFeatures()

  assert.deepEqual(injected, unavailableSnapshot)
  assert.deepEqual(defaultSnapshot, unavailableSnapshot)
  assert.equal(Object.isFrozen(injected), true)
  assert.equal(Object.isFrozen(defaultSnapshot), true)
})

test('throwing environment and feature getters fail closed without escaping', async () => {
  const { probeRuntimeFeatures } = await loadProbe()
  const inaccessibleEnvironment = Object.defineProperties(
    {},
    {
      window: {
        get() {
          throw new Error('window getter must not escape')
        },
      },
      document: {
        get() {
          throw new Error('document getter must not escape')
        },
      },
      navigator: {
        get() {
          throw new Error('navigator getter must not escape')
        },
      },
    }
  )
  assert.deepEqual(
    probeRuntimeFeatures(inaccessibleEnvironment),
    unavailableSnapshot
  )

  const throwingWindow = Object.defineProperties(
    {},
    {
      KeyboardEvent: { get: () => { throw new Error('keyboard getter') } },
      MouseEvent: { get: () => { throw new Error('mouse getter') } },
      Element: { get: () => { throw new Error('element getter') } },
      requestAnimationFrame: { get: () => { throw new Error('raf getter') } },
      cancelAnimationFrame: { get: () => { throw new Error('caf getter') } },
      matchMedia: {
        value: () => {
          throw new Error('matchMedia probe')
        },
      },
    }
  )
  const throwingDocument = Object.defineProperties(
    {},
    {
      pointerLockElement: { get: () => { throw new Error('lock getter') } },
      exitPointerLock: { get: () => { throw new Error('exit getter') } },
      createElement: { get: () => { throw new Error('canvas getter') } },
    }
  )
  const throwingNavigator = Object.defineProperty({}, 'gpu', {
    get() {
      throw new Error('gpu getter')
    },
  })
  const snapshot = probeRuntimeFeatures({
    window: throwingWindow,
    document: throwingDocument,
    navigator: throwingNavigator,
  })

  assert.deepEqual(snapshot, {
    ...unavailableSnapshot,
    browser: true,
    reducedMotion: true,
  })
  assert.equal(Object.isFrozen(snapshot), true)
})

test('failed WebGL2 cleanup is unavailable and still never attaches the canvas', async () => {
  const { probeRuntimeFeatures } = await loadProbe()
  let attachmentAttempts = 0
  let removalAttempts = 0
  const snapshot = probeRuntimeFeatures({
    window: {},
    document: {
      body: {
        appendChild() {
          attachmentAttempts += 1
        },
      },
      createElement: () => ({
        getContext: () => ({
          getExtension: () => ({
            loseContext() {
              throw new Error('context loss failed')
            },
          }),
        }),
        remove() {
          removalAttempts += 1
        },
      }),
    },
    navigator: {},
  })

  assert.equal(snapshot.canvas, true)
  assert.equal(snapshot.webgl2, false)
  assert.equal(removalAttempts, 1)
  assert.equal(attachmentAttempts, 0)
})

test('compatibility probe remains renderer-neutral and is exported by the runtime core', async () => {
  const source = await readFile(
    new URL(
      '../src/lib/knowledge-space/runtime/compatibilityProbe.ts',
      import.meta.url
    ),
    'utf8'
  )
  const index = await readFile(
    new URL('../src/lib/knowledge-space/runtime/index.ts', import.meta.url),
    'utf8'
  )

  assert.match(index, /export \* from '\.\/compatibilityProbe\.ts'/)
  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /requestAdapter\s*\(|appendChild|replaceChildren|addEventListener|addListener|createElement\(['"]canvas['"]\)\s*\./
  )
})

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  CANDIDATE_COLOR_PIPELINE,
  CandidateRendererCompatibilityError,
  createStrictCandidateWebGpuRenderer,
} from '../src/space/candidateWebGpuRenderer.ts'

test('candidate renderer uses a filmic display pipeline for authored PBR materials', () => {
  assert.deepEqual(CANDIDATE_COLOR_PIPELINE, {
    toneMapping: 'aces-filmic',
    exposure: 1.08,
    outputColorSpace: 'srgb',
    bloomStrength: 0.065,
    bloomRadius: 0.18,
    bloomThreshold: 1.35,
  })
  assert.equal(Object.isFrozen(CANDIDATE_COLOR_PIPELINE), true)
})

type FakeRenderer = {
  backend: { isWebGPUBackend: boolean }
  domElement: object
  initCalls: number
  disposeCalls: number
  init(): Promise<void>
  dispose(): void
}

test('default strict renderer requests logarithmic depth for planetary scale', () => {
  const source = readFileSync(
    new URL('../src/space/candidateWebGpuRenderer.ts', import.meta.url),
    'utf8',
  )

  assert.match(source, /logarithmicDepthBuffer:\s*true/)
})

function deviceFixture() {
  return {
    destroyCalls: 0,
    destroy() {
      this.destroyCalls += 1
    },
  }
}

function rendererFixture({
  canvas,
  backend = true,
  initError,
}: {
  canvas: object
  backend?: boolean
  initError?: Error
}): FakeRenderer {
  return {
    backend: { isWebGPUBackend: backend },
    domElement: canvas,
    initCalls: 0,
    disposeCalls: 0,
    async init() {
      this.initCalls += 1
      if (initError) throw initError
    },
    dispose() {
      this.disposeCalls += 1
    },
  }
}

async function rejectsWithCode(
  action: () => Promise<unknown>,
  code: CandidateRendererCompatibilityError['code']
): Promise<void> {
  await assert.rejects(action, (error: unknown) => {
    assert.equal(error instanceof CandidateRendererCompatibilityError, true)
    assert.equal((error as CandidateRendererCompatibilityError).code, code)
    return true
  })
}

test('strict renderer rejects a missing WebGPU API before creating a renderer', async () => {
  let factoryCalls = 0
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas: {},
        navigator: {},
        rendererFactory: () => {
          factoryCalls += 1
          return rendererFixture({ canvas: {} })
        },
      }),
    'webgpu-api-missing'
  )
  assert.equal(factoryCalls, 0)
})

test('strict renderer rejects a missing adapter and device acquisition failure', async () => {
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas: {},
        navigator: { gpu: { requestAdapter: async () => null } },
        rendererFactory: () => rendererFixture({ canvas: {} }),
      }),
    'webgpu-adapter-unavailable'
  )

  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas: {},
        navigator: {
          gpu: {
            requestAdapter: async () => ({
              requestDevice: async () => {
                throw new Error('device denied')
              },
            }),
          },
        },
        rendererFactory: () => rendererFixture({ canvas: {} }),
      }),
    'webgpu-device-unavailable'
  )
})

test('strict renderer disposes fallback and initialization failures', async () => {
  const canvas = {}
  const fallbackDevice = deviceFixture()
  const fallback = rendererFixture({ canvas, backend: false })
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas,
        navigator: {
          gpu: {
            requestAdapter: async () => ({ requestDevice: async () => fallbackDevice }),
          },
        },
        rendererFactory: () => fallback,
      }),
    'webgpu-backend-unavailable'
  )
  assert.equal(fallback.initCalls, 1)
  assert.equal(fallback.disposeCalls, 1)
  assert.equal(fallbackDevice.destroyCalls, 1)

  const failedDevice = deviceFixture()
  const failed = rendererFixture({
    canvas,
    initError: new Error('initialization failed'),
  })
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas,
        navigator: {
          gpu: {
            requestAdapter: async () => ({ requestDevice: async () => failedDevice }),
          },
        },
        rendererFactory: () => failed,
      }),
    'renderer-initialization-failed'
  )
  assert.equal(failed.disposeCalls, 1)
  assert.equal(failedDevice.destroyCalls, 1)
})

test('strict renderer enforces the caller-owned canvas and idempotent disposal', async () => {
  const canvas = {}
  const wrongCanvasDevice = deviceFixture()
  const wrongCanvas = rendererFixture({ canvas: {} })
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas,
        navigator: {
          gpu: {
            requestAdapter: async () => ({ requestDevice: async () => wrongCanvasDevice }),
          },
        },
        rendererFactory: () => wrongCanvas,
      }),
    'canvas-ownership-mismatch'
  )
  assert.equal(wrongCanvas.disposeCalls, 1)
  assert.equal(wrongCanvasDevice.destroyCalls, 1)

  const device = deviceFixture()
  const renderer = rendererFixture({ canvas })
  const owned = await createStrictCandidateWebGpuRenderer({
    canvas,
    navigator: {
      gpu: {
        requestAdapter: async () => ({ requestDevice: async () => device }),
      },
    },
    rendererFactory: ({ canvas: receivedCanvas, device: receivedDevice }) => {
      assert.equal(receivedCanvas, canvas)
      assert.equal(receivedDevice, device)
      return renderer
    },
  })

  assert.equal(owned.renderer, renderer)
  assert.equal(owned.backend, 'webgpu')
  owned.dispose()
  owned.dispose()
  assert.equal(renderer.disposeCalls, 1)
  assert.equal(device.destroyCalls, 1)
})

test('strict renderer destroys the device when factory or renderer cleanup fails', async () => {
  const canvas = {}
  const factoryDevice = deviceFixture()
  await rejectsWithCode(
    () =>
      createStrictCandidateWebGpuRenderer({
        canvas,
        navigator: {
          gpu: {
            requestAdapter: async () => ({ requestDevice: async () => factoryDevice }),
          },
        },
        rendererFactory: () => {
          throw new Error('factory failed')
        },
      }),
    'renderer-initialization-failed'
  )
  assert.equal(factoryDevice.destroyCalls, 1)

  const cleanupDevice = deviceFixture()
  const renderer = rendererFixture({ canvas })
  renderer.dispose = () => {
    renderer.disposeCalls += 1
    throw new Error('renderer cleanup failed')
  }
  const owned = await createStrictCandidateWebGpuRenderer({
    canvas,
    navigator: {
      gpu: {
        requestAdapter: async () => ({ requestDevice: async () => cleanupDevice }),
      },
    },
    rendererFactory: () => renderer,
  })

  assert.throws(() => owned.dispose(), /renderer cleanup failed/)
  assert.equal(cleanupDevice.destroyCalls, 1)
  owned.dispose()
  assert.equal(renderer.disposeCalls, 1)
  assert.equal(cleanupDevice.destroyCalls, 1)
})

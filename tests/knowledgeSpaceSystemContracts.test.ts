import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import type {
  FrameLoopCallback,
  RendererFacade,
  RendererLoss,
} from '../src/components/knowledge-space/runtime/renderer/RendererContracts.ts'

type FakeRoot = Readonly<{ id: string }>
type FakeScene = Readonly<{ entities: number }>
type FakeCamera = Readonly<{ fov: number }>
type FakeCanvas = Readonly<{ kind: 'test-surface' }>
type FakeResidency = Readonly<{ kind: 'test-residency' }>

class FakeRenderer
  implements
    RendererFacade<
      FakeRoot,
      FakeScene,
      FakeCamera,
      FakeCanvas,
      FakeResidency
    >
{
  readonly backend = 'test-only-backend'
  readonly canvas = Object.freeze({ kind: 'test-surface' as const })
  readonly scene = Object.freeze({ entities: 0 })
  readonly camera = Object.freeze({ fov: 52 })
  readonly residencyAdapter = Object.freeze({
    kind: 'test-residency' as const,
  })

  private readonly lossHandlers = new Set<(loss: RendererLoss) => void>()
  private frameLoop: FrameLoopCallback | null = null
  private initialized = false
  private compiledRoot: FakeRoot | undefined
  private renderCount = 0
  private disposed = false

  async initialize(): Promise<void> {
    assert.equal(this.disposed, false)
    this.initialized = true
  }

  async compile(root: FakeRoot): Promise<void> {
    assert.equal(this.initialized, true)
    this.compiledRoot = root
  }

  async render(): Promise<void> {
    assert.ok(this.compiledRoot)
    this.renderCount += 1
  }

  onLoss(handler: (loss: RendererLoss) => void): () => void {
    this.lossHandlers.add(handler)
    return () => {
      this.lossHandlers.delete(handler)
    }
  }

  setAnimationLoop(callback: FrameLoopCallback | null): void {
    this.frameLoop = callback
  }

  getResourceCounts(): Readonly<Record<string, number>> {
    return Object.freeze({ renders: this.renderCount })
  }

  dispose(): void {
    this.disposed = true
    this.frameLoop = null
    this.lossHandlers.clear()
  }

  async runFrame(timeMs: number): Promise<void> {
    await this.frameLoop?.(timeMs)
  }

  emitLoss(loss: RendererLoss): void {
    for (const handler of this.lossHandlers) handler(loss)
  }
}

test('renderer-neutral facade supports an injected fake lifecycle and loss channel', async () => {
  const renderer = new FakeRenderer()
  const losses: RendererLoss[] = []
  const frames: number[] = []
  const unsubscribe = renderer.onLoss((loss) => losses.push(loss))

  await renderer.initialize()
  await renderer.compile(Object.freeze({ id: 'root' }))
  renderer.setAnimationLoop((timeMs) => {
    frames.push(timeMs)
  })
  await renderer.runFrame(16)
  await renderer.render()
  renderer.emitLoss(
    Object.freeze({ api: renderer.backend, reason: 'synthetic context loss' })
  )
  unsubscribe()
  renderer.emitLoss(
    Object.freeze({ api: renderer.backend, reason: 'ignored after unsubscribe' })
  )

  assert.deepEqual(frames, [16])
  assert.deepEqual(losses, [
    { api: 'test-only-backend', reason: 'synthetic context loss' },
  ])
  assert.deepEqual(renderer.getResourceCounts(), { renders: 1 })
  assert.equal(Object.isFrozen(renderer.getResourceCounts()), true)

  renderer.dispose()
  await renderer.runFrame(32)
  assert.deepEqual(frames, [16])
})

test('renderer contract contains no production backend, engine, browser GPU, or UI type', async () => {
  const source = await readFile(
    new URL(
      '../src/components/knowledge-space/runtime/renderer/RendererContracts.ts',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(source, /export type RendererBackendId = string/)
  assert.match(source, /export interface RendererFacade/)
  assert.match(source, /onLoss\(/)
  assert.match(source, /setAnimationLoop\(/)
  assert.match(source, /getResourceCounts\(/)
  assert.doesNotMatch(
    source,
    /from\s+['"][^'"]*(?:three|spark|rapier|react)[^'"]*['"]/i
  )
  assert.doesNotMatch(
    source,
    /\b(?:WebGPU|WebGL|GPUDevice|HTMLCanvasElement|document|navigator|createElement)\b/
  )
  assert.doesNotMatch(source, /(?:webgpu|webgl2|split-architecture)/i)
})

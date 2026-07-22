import type * as THREE from 'three'
import type { SparkRenderer, SplatMesh } from '@sparkjsdev/spark'

export type ProbeRuntime = {
  scene: THREE.Scene
  renderer: THREE.WebGLRenderer
  spark: SparkRenderer
  mesh: SplatMesh
  canvas: HTMLCanvasElement
  removeListeners: () => void
  listenerCount: () => number
}

export type DisposalEvidence = {
  before: {
    canvases: number
    listeners: number
    contextLost: boolean
  }
  after: {
    canvases: number
    listeners: number
    contextLost: boolean
  }
  disposedWithoutError: boolean
}

export function countProbeCanvases(): number {
  return document.querySelectorAll('canvas[data-atlas-r0-canvas]').length
}

export async function disposeProbeRuntime(
  runtime: ProbeRuntime,
): Promise<DisposalEvidence> {
  const before = {
    canvases: countProbeCanvases(),
    listeners: runtime.listenerCount(),
    contextLost: runtime.renderer.getContext().isContextLost(),
  }
  let disposedWithoutError = true

  try {
    runtime.scene.remove(runtime.mesh)
    runtime.scene.remove(runtime.spark)
    runtime.mesh.dispose()
    runtime.spark.dispose()
    runtime.removeListeners()
    runtime.renderer.dispose()
    runtime.renderer.forceContextLoss()
    runtime.canvas.remove()
  } catch (error) {
    disposedWithoutError = false
    console.error('atlas-r0-disposal-error', error)
  }

  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

  window.__atlasR0DisposedCanvas = runtime.canvas

  return {
    before,
    after: {
      canvases: countProbeCanvases(),
      listeners: runtime.listenerCount(),
      contextLost: runtime.renderer.getContext().isContextLost(),
    },
    disposedWithoutError,
  }
}

declare global {
  interface Window {
    __atlasR0DisposedCanvas?: HTMLCanvasElement
  }
}

import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { WebGPURenderer } from 'three/webgpu'

export const CANDIDATE_COLOR_PIPELINE = Object.freeze({
  toneMapping: 'aces-filmic' as const,
  exposure: 1.08,
  outputColorSpace: 'srgb' as const,
  bloomStrength: 0.065,
  bloomRadius: 0.18,
  bloomThreshold: 1.35,
})

export type CandidateRendererCompatibilityCode =
  | 'webgpu-api-missing'
  | 'webgpu-adapter-unavailable'
  | 'webgpu-device-unavailable'
  | 'renderer-initialization-failed'
  | 'webgpu-backend-unavailable'
  | 'canvas-ownership-mismatch'

export class CandidateRendererCompatibilityError extends Error {
  readonly code: CandidateRendererCompatibilityCode

  constructor(
    code: CandidateRendererCompatibilityCode,
    message: string,
    options?: ErrorOptions
  ) {
    super(message, options)
    this.name = 'CandidateRendererCompatibilityError'
    this.code = code
  }
}

type CandidateGpuDevice = Readonly<{
  destroy(): void
}>

type CandidateGpuAdapter = Readonly<{
  requestDevice(): Promise<CandidateGpuDevice>
}>

export type CandidateGpuNavigator = Readonly<{
  gpu?: Readonly<{
    requestAdapter(): Promise<CandidateGpuAdapter | null>
  }>
}>

export type CandidateRenderer = {
  readonly backend?: unknown
  readonly domElement: unknown
  init(): Promise<void>
  dispose(): void
}

export type CandidateRendererFactory = (options: Readonly<{
  canvas: object
  device: CandidateGpuDevice
}>) => CandidateRenderer

export type OwnedCandidateWebGpuRenderer = Readonly<{
  backend: 'webgpu'
  renderer: CandidateRenderer
  dispose(): void
}>

function defaultRendererFactory({
  canvas,
  device,
}: Readonly<{
  canvas: object
  device: CandidateGpuDevice
}>): CandidateRenderer {
  const renderer = new WebGPURenderer(
    {
      canvas: canvas as HTMLCanvasElement,
      device,
      antialias: true,
      alpha: false,
      logarithmicDepthBuffer: true,
    } as ConstructorParameters<typeof WebGPURenderer>[0]
  )
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = CANDIDATE_COLOR_PIPELINE.exposure
  renderer.outputColorSpace = SRGBColorSpace
  return renderer as unknown as CandidateRenderer
}

function defaultNavigator(): CandidateGpuNavigator {
  if (typeof navigator === 'undefined') return {}
  return navigator as unknown as CandidateGpuNavigator
}

function disposeOwnedRendererAndDevice(
  renderer: CandidateRenderer | undefined,
  device: CandidateGpuDevice,
): void {
  let firstError: unknown
  try {
    renderer?.dispose()
  } catch (error) {
    firstError = error
  }
  try {
    device.destroy()
  } catch (error) {
    firstError ??= error
  }
  if (firstError !== undefined) throw firstError
}

function safeDisposeOwnedRendererAndDevice(
  renderer: CandidateRenderer | undefined,
  device: CandidateGpuDevice,
): void {
  try {
    disposeOwnedRendererAndDevice(renderer, device)
  } catch {
    // Preserve the primary compatibility failure. Runtime cleanup reports its
    // own disposal failures once ownership has been established.
  }
}

function isWebGpuBackend(backend: unknown): boolean {
  return (
    typeof backend === 'object' &&
    backend !== null &&
    (backend as { readonly isWebGPUBackend?: unknown }).isWebGPUBackend === true
  )
}

export async function createStrictCandidateWebGpuRenderer({
  canvas,
  navigator: candidateNavigator = defaultNavigator(),
  rendererFactory = defaultRendererFactory,
}: Readonly<{
  canvas: object
  navigator?: CandidateGpuNavigator
  rendererFactory?: CandidateRendererFactory
}>): Promise<OwnedCandidateWebGpuRenderer> {
  const gpu = candidateNavigator.gpu
  if (!gpu) {
    throw new CandidateRendererCompatibilityError(
      'webgpu-api-missing',
      'Candidate Space requires a browser with the WebGPU API enabled.'
    )
  }

  let adapter: CandidateGpuAdapter | null
  try {
    adapter = await gpu.requestAdapter()
  } catch (cause) {
    throw new CandidateRendererCompatibilityError(
      'webgpu-adapter-unavailable',
      'Candidate Space could not acquire a WebGPU adapter.',
      { cause }
    )
  }
  if (!adapter) {
    throw new CandidateRendererCompatibilityError(
      'webgpu-adapter-unavailable',
      'Candidate Space could not acquire a WebGPU adapter.'
    )
  }

  let device: CandidateGpuDevice
  try {
    device = await adapter.requestDevice()
  } catch (cause) {
    throw new CandidateRendererCompatibilityError(
      'webgpu-device-unavailable',
      'Candidate Space could not acquire a WebGPU device.',
      { cause }
    )
  }

  let renderer: CandidateRenderer | undefined
  try {
    renderer = rendererFactory({ canvas, device })
    await renderer.init()
  } catch (cause) {
    safeDisposeOwnedRendererAndDevice(renderer, device)
    throw new CandidateRendererCompatibilityError(
      'renderer-initialization-failed',
      'Candidate Space failed while initializing its WebGPU renderer.',
      { cause }
    )
  }

  if (!isWebGpuBackend(renderer.backend)) {
    safeDisposeOwnedRendererAndDevice(renderer, device)
    throw new CandidateRendererCompatibilityError(
      'webgpu-backend-unavailable',
      'Candidate Space refused the WebGL fallback because this proof requires a real WebGPU backend.'
    )
  }
  if (renderer.domElement !== canvas) {
    safeDisposeOwnedRendererAndDevice(renderer, device)
    throw new CandidateRendererCompatibilityError(
      'canvas-ownership-mismatch',
      'Candidate Space renderer did not retain the caller-owned canvas.'
    )
  }

  let disposed = false
  return Object.freeze({
    backend: 'webgpu' as const,
    renderer,
    dispose() {
      if (disposed) return
      disposed = true
      disposeOwnedRendererAndDevice(renderer, device)
    },
  })
}

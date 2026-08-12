import {
  ClampToEdgeWrapping,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
} from 'three/webgpu'

import {
  CANDIDATE_PLANET_TEXTURE_SOURCE,
  type CandidatePlanetTextureSet,
} from './candidatePlanetVisual.ts'

export const CANDIDATE_PLANET_TEXTURE_ASSETS = Object.freeze({
  surfaceAlbedo: Object.freeze({
    url: '/planet/ai-research-surface-albedo-v4.webp',
    bytes: 4_190_350,
    sha256: '03c6470c94aad7ca9cf10494dc25597ccecce2c7db345ff6815ca46d77e9a6f7',
    width: 8_192,
    height: 4_096,
  }),
  cloudCoverage: Object.freeze({
    url: '/planet/ai-research-cloud-coverage-v2.webp',
    bytes: 1_091_974,
    sha256: 'f8cdb6ba9b5172fb1251997f33c2f7a0fb2ff88af62e641a19b66e4b2943201a',
    width: 4_096,
    height: 2_048,
  }),
})

export type CandidatePlanetTextureDependencies = Readonly<{
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>
  createImageBitmap(blob: Blob): Promise<ImageBitmap>
}>

function browserDependencies(): CandidatePlanetTextureDependencies {
  return Object.freeze({
    fetch: globalThis.fetch.bind(globalThis),
    createImageBitmap: globalThis.createImageBitmap.bind(globalThis),
  })
}

async function loadBitmap(
  url: string,
  signal: AbortSignal,
  dependencies: CandidatePlanetTextureDependencies,
): Promise<ImageBitmap> {
  const response = await dependencies.fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Candidate planet texture request failed (${response.status}) for ${url}`)
  }
  const blob = await response.blob()
  if (signal.aborted) throw new DOMException('Candidate planet texture load aborted.', 'AbortError')
  const bitmap = await dependencies.createImageBitmap(blob)
  if (signal.aborted) {
    bitmap.close()
    throw new DOMException('Candidate planet texture load aborted.', 'AbortError')
  }
  return bitmap
}

function createTexture(bitmap: ImageBitmap, colorSpace: typeof SRGBColorSpace | ''): Texture {
  const texture = new Texture(bitmap)
  texture.colorSpace = colorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.anisotropy = 16
  texture.needsUpdate = true
  return texture
}

export async function loadCandidatePlanetTextures({
  signal,
  dependencies = browserDependencies(),
}: Readonly<{
  signal: AbortSignal
  dependencies?: CandidatePlanetTextureDependencies
}>): Promise<CandidatePlanetTextureSet> {
  if (!(signal instanceof AbortSignal)) {
    throw new TypeError('Candidate planet texture loading requires an AbortSignal.')
  }
  const results = await Promise.allSettled([
    loadBitmap(CANDIDATE_PLANET_TEXTURE_ASSETS.surfaceAlbedo.url, signal, dependencies),
    loadBitmap(CANDIDATE_PLANET_TEXTURE_ASSETS.cloudCoverage.url, signal, dependencies),
  ])
  if (results[0].status !== 'fulfilled' || results[1].status !== 'fulfilled') {
    for (const result of results) {
      if (result.status === 'fulfilled') result.value.close()
    }
    const failure = results.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    )
    throw failure!.reason
  }

  const surfaceBitmap = results[0].value
  const cloudBitmap = results[1].value
  const surfaceAlbedo = createTexture(surfaceBitmap, SRGBColorSpace)
  const cloudCoverage = createTexture(cloudBitmap, '')
  let disposed = false

  return Object.freeze({
    surfaceAlbedo,
    cloudCoverage,
    source: CANDIDATE_PLANET_TEXTURE_SOURCE,
    dispose() {
      if (disposed) return
      disposed = true
      surfaceAlbedo.dispose()
      cloudCoverage.dispose()
      surfaceBitmap.close()
      cloudBitmap.close()
    },
  })
}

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
  nightEmission: Object.freeze({
    url: '/planet/ai-research-night-emission-v1.webp',
    bytes: 792_206,
    sha256: 'f8ec74aba3a63d97cdcc35b32586fe2bfc6f660a90e5297600f339038ec32530',
    width: 8_192,
    height: 4_096,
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
    loadBitmap(CANDIDATE_PLANET_TEXTURE_ASSETS.nightEmission.url, signal, dependencies),
  ])
  const [surfaceResult, cloudResult, nightResult] = results
  if (
    surfaceResult.status !== 'fulfilled'
    || cloudResult.status !== 'fulfilled'
    || nightResult.status !== 'fulfilled'
  ) {
    for (const result of results) {
      if (result.status === 'fulfilled') result.value.close()
    }
    const failure = results.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    )
    throw failure!.reason
  }

  const surfaceBitmap = surfaceResult.value
  const cloudBitmap = cloudResult.value
  const nightBitmap = nightResult.value
  const surfaceAlbedo = createTexture(surfaceBitmap, SRGBColorSpace)
  const cloudCoverage = createTexture(cloudBitmap, '')
  const nightEmission = createTexture(nightBitmap, SRGBColorSpace)
  let disposed = false

  return Object.freeze({
    surfaceAlbedo,
    cloudCoverage,
    nightEmission,
    source: CANDIDATE_PLANET_TEXTURE_SOURCE,
    dispose() {
      if (disposed) return
      disposed = true
      surfaceAlbedo.dispose()
      cloudCoverage.dispose()
      nightEmission.dispose()
      surfaceBitmap.close()
      cloudBitmap.close()
      nightBitmap.close()
    },
  })
}

import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import sharp from 'sharp'

import {
  CANDIDATE_PLANET_TEXTURE_ASSETS,
  loadCandidatePlanetTextures,
} from '../src/space/candidatePlanetTextureAsset.ts'
import { CANDIDATE_PLANET_TEXTURE_SOURCE } from '../src/space/candidatePlanetVisual.ts'

async function webpDimensions(bytes: Buffer): Promise<Readonly<{ width: number; height: number }>> {
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF')
  assert.equal(bytes.subarray(8, 12).toString('ascii'), 'WEBP')
  const metadata = await sharp(bytes).metadata()
  assert.equal(metadata.format, 'webp')
  assert.equal(typeof metadata.width, 'number')
  assert.equal(typeof metadata.height, 'number')
  return Object.freeze({ width: metadata.width!, height: metadata.height! })
}

test('binds the 2:1 NASA-derived surface, cloud, and night-emission maps by exact hash and bytes', async () => {
  for (const asset of Object.values(CANDIDATE_PLANET_TEXTURE_ASSETS)) {
    const bytes = await readFile(new URL(`../public${asset.url}`, import.meta.url))
    const dimensions = await webpDimensions(bytes)
    assert.equal(bytes.byteLength, asset.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256)
    assert.deepEqual(dimensions, { width: asset.width, height: asset.height })
    assert.equal(dimensions.width / dimensions.height, 2)
  }
})

test('loads, configures, and disposes the rotating surface, cloud, and night-emission textures once', async () => {
  const requested: string[] = []
  const closed: string[] = []
  const textures = await loadCandidatePlanetTextures({
    signal: new AbortController().signal,
    dependencies: {
      fetch: async (url) => {
        requested.push(String(url))
        return new Response(new Uint8Array([1, 2, 3]), { status: 200 })
      },
      createImageBitmap: async (blob) => ({
        width: blob.size,
        height: 1,
        close() {
          closed.push(`bitmap:${blob.size}`)
        },
      }) as unknown as ImageBitmap,
    },
  })

  assert.deepEqual(requested.sort(), [
    CANDIDATE_PLANET_TEXTURE_ASSETS.cloudCoverage.url,
    CANDIDATE_PLANET_TEXTURE_ASSETS.nightEmission.url,
    CANDIDATE_PLANET_TEXTURE_ASSETS.surfaceAlbedo.url,
  ].sort())
  assert.equal(textures.surfaceAlbedo.isTexture, true)
  assert.equal(textures.cloudCoverage.isTexture, true)
  assert.equal(textures.nightEmission.isTexture, true)
  assert.equal(textures.surfaceAlbedo.wrapS, textures.cloudCoverage.wrapS)
  assert.equal(textures.surfaceAlbedo.wrapS, textures.nightEmission.wrapS)
  assert.equal(textures.surfaceAlbedo.anisotropy, 16)
  assert.equal(textures.cloudCoverage.anisotropy, 16)
  assert.equal(textures.nightEmission.anisotropy, 16)
  assert.equal(textures.source, CANDIDATE_PLANET_TEXTURE_SOURCE)

  textures.dispose()
  textures.dispose()
  assert.deepEqual(closed, ['bitmap:3', 'bitmap:3', 'bitmap:3'])
})

test('fails closed and closes every completed bitmap when any plate cannot load', async () => {
  const closed: string[] = []
  await assert.rejects(
    loadCandidatePlanetTextures({
      signal: new AbortController().signal,
      dependencies: {
        fetch: async (url) => String(url).includes('cloud')
          ? new Response(null, { status: 503 })
          : new Response(new Uint8Array([1]), { status: 200 }),
        createImageBitmap: async () => ({
          close() { closed.push('closed') },
        }) as unknown as ImageBitmap,
      },
    }),
    /503.*cloud/i,
  )
  assert.deepEqual(closed, ['closed', 'closed'])
})

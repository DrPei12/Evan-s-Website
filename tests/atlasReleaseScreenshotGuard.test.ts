import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import test from 'node:test'

import { isSuspiciouslyBlankPng } from '../scripts/atlasScreenshotGuard.mjs'

function pngChunk(type: string, data: Buffer) {
  const chunk = Buffer.alloc(12 + data.length)
  chunk.writeUInt32BE(data.length, 0)
  chunk.write(type, 4, 4, 'ascii')
  data.copy(chunk, 8)
  return chunk
}

function makeRgbPng(width: number, height: number, pixels: number[]) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2

  const scanlines = Buffer.alloc(height * (1 + width * 3))
  for (let row = 0; row < height; row += 1) {
    const rowStart = row * (1 + width * 3)
    scanlines[rowStart] = 0
    Buffer.from(pixels.slice(row * width * 3, (row + 1) * width * 3)).copy(scanlines, rowStart + 1)
  }

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(scanlines)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

test('release screenshot guard rejects a uniformly blank browser frame', () => {
  const white = makeRgbPng(8, 8, Array.from({ length: 8 * 8 * 3 }, () => 255))
  assert.equal(isSuspiciouslyBlankPng(white), true)
})

test('release screenshot guard accepts a painted frame with meaningful contrast', () => {
  const pixels = Array.from({ length: 8 * 8 }, (_, index) => (
    index < 32 ? [7, 24, 35] : [124, 228, 229]
  )).flat()
  const painted = makeRgbPng(8, 8, pixels)
  assert.equal(isSuspiciouslyBlankPng(painted), false)
})

test('Universe release capture waits for a rendered scene and verifies full-resolution assets', () => {
  const releaseRunner = readFileSync(new URL('../scripts/verify-atlas-experience.mjs', import.meta.url), 'utf8')
  assert.match(releaseRunner, /#stage\[data-scene-ready="true"\] canvas/)
  assert.match(releaseRunner, /await canvas\.waitFor\(\{ state: 'visible'/)
  assert.match(releaseRunner, /await textureResponse\.finished\(\)/)
  assert.match(releaseRunner, /Mars surface center looks flat/)
  assert.match(releaseRunner, /Sun photosphere continued moving while paused/)
})

test('release runner resolves Next through Node module resolution', () => {
  const releaseRunner = readFileSync(new URL('../scripts/verify-atlas-experience.mjs', import.meta.url), 'utf8')
  assert.doesNotMatch(releaseRunner, /node_modules\/next\/dist\/bin\/next/)
  assert.match(releaseRunner, /createRequire/)
  assert.match(releaseRunner, /resolve\('next\/dist\/bin\/next'\)/)
})

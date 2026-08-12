import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

const SOURCE_SHA256 = 'cf8624a20779435f70d32372f0ab0c43f2c781e527c1f902c6b3c894d2e0455c'
const SOURCE_WIDTH = 2_048
const SOURCE_HEIGHT = 1_024
const OUTPUT_WIDTH = 4_096
const OUTPUT_HEIGHT = 2_048

const sourcePath = process.argv[2]
const outputPath = process.argv[3]

if (!sourcePath || !outputPath) {
  throw new Error(
    'usage: node build-candidate-planet-clouds.mjs <nasa-cloud-source.tif> <output.webp>',
  )
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

const sourceBytes = await readFile(sourcePath)
if (sha256(sourceBytes) !== SOURCE_SHA256) {
  throw new Error('NASA Blue Marble cloud source SHA-256 does not match the pinned input')
}
const metadata = await sharp(sourceBytes).metadata()
if (
  metadata.width !== SOURCE_WIDTH
  || metadata.height !== SOURCE_HEIGHT
  || metadata.format !== 'tiff'
) {
  throw new Error('NASA Blue Marble cloud source dimensions or format do not match')
}

const encoded = await sharp(sourceBytes)
  .greyscale()
  .resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, { kernel: sharp.kernel.lanczos3 })
  .blur(0.45)
  .linear(0.84, -12)
  .webp({ quality: 91, effort: 6, smartSubsample: true })
  .toBuffer()

await mkdir(path.dirname(path.resolve(outputPath)), { recursive: true })
await writeFile(outputPath, encoded)
console.log(JSON.stringify({
  sourceSha256: SOURCE_SHA256,
  outputSha256: sha256(encoded),
  outputBytes: encoded.byteLength,
  width: OUTPUT_WIDTH,
  height: OUTPUT_HEIGHT,
}, null, 2))

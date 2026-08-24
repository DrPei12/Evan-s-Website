import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

const SOURCE_SHA256 = '230aac448ae68c358be433dd518888cccb3a85ccf66f7b44326441c324ad6725'
const SOURCE_WIDTH = 13_500
const SOURCE_HEIGHT = 6_750
const OUTPUT_WIDTH = 8_192
const OUTPUT_HEIGHT = 4_096

const sourcePath = process.argv[2]
const outputPath = process.argv[3]

if (!sourcePath || !outputPath) {
  throw new Error(
    'usage: node build-candidate-planet-night-emission.mjs <nasa-black-marble.jpg> <output.webp>',
  )
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

const sourceBytes = await readFile(sourcePath)
if (sha256(sourceBytes) !== SOURCE_SHA256) {
  throw new Error('NASA Black Marble source SHA-256 does not match the pinned input')
}
const metadata = await sharp(sourceBytes).metadata()
if (
  metadata.width !== SOURCE_WIDTH
  || metadata.height !== SOURCE_HEIGHT
  || metadata.format !== 'jpeg'
) {
  throw new Error('NASA Black Marble source dimensions or format do not match')
}

const { data: source, info } = await sharp(sourceBytes)
  .resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, { kernel: sharp.kernel.lanczos3 })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

if (info.channels !== 3) throw new Error('NASA Black Marble source must decode to RGB')
const output = Buffer.allocUnsafe(source.length)
for (let offset = 0; offset < source.length; offset += 3) {
  const red = source[offset]
  const green = source[offset + 1]
  const blue = source[offset + 2]
  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722
  const warmDominance = (red + green) * 0.5 - blue * 0.78
  const lightSignal = clamp01((luminance - 22) / 118)
    * clamp01((warmDominance - 3) / 42)
  const shaped = Math.pow(lightSignal, 1.32)

  output[offset] = clampByte(shaped * 255)
  output[offset + 1] = clampByte(shaped * 196)
  output[offset + 2] = clampByte(shaped * 96)
}

const encoded = await sharp(output, {
  raw: { width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, channels: 3 },
})
  .sharpen({ sigma: 0.55, m1: 0.5, m2: 1.1 })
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

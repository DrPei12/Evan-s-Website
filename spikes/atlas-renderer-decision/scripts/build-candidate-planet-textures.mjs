import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

const SOURCE_SHA256 = '05d984f723776f3d44fc473cc3d9eb67a48c425e82a56d7133e3761b2e231e86'
const SOURCE_WIDTH = 21_600
const SOURCE_HEIGHT = 10_800
const OUTPUT_WIDTH = 8_192
const OUTPUT_HEIGHT = 4_096

const sourcePath = process.argv[2]
const outputPath = process.argv[3]

if (!sourcePath || !outputPath) {
  throw new Error(
    'usage: node build-candidate-planet-textures.mjs <nasa-source.jpg> <output.webp>',
  )
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

const sourceBytes = await readFile(sourcePath)
if (sha256(sourceBytes) !== SOURCE_SHA256) {
  throw new Error('NASA Blue Marble source SHA-256 does not match the pinned input')
}
const sourceMetadata = await sharp(sourceBytes).metadata()
if (sourceMetadata.width !== SOURCE_WIDTH || sourceMetadata.height !== SOURCE_HEIGHT) {
  throw new Error('NASA Blue Marble source dimensions do not match the pinned input')
}

const { data: source, info } = await sharp(sourceBytes)
    .resize(OUTPUT_WIDTH, OUTPUT_HEIGHT, { kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

if (info.channels !== 3) throw new Error('NASA planet source must decode to RGB')
const output = Buffer.allocUnsafe(source.length)
for (let offset = 0; offset < source.length; offset += 3) {
  const red = source[offset]
  const green = source[offset + 1]
  const blue = source[offset + 2]
  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722
  const ocean = clamp01((blue - red - 7) / 34) * clamp01((blue - green + 14) / 38)

  const landRed = luminance + (red - luminance) * 0.72
  const landGreen = luminance + (green - luminance) * 0.78
  const landBlue = luminance + (blue - luminance) * 0.7
  const oceanDetail = clamp01((luminance - 22) / 145)
  const oceanRed = 5 + oceanDetail * 11
  const oceanGreen = 18 + oceanDetail * 35
  const oceanBlue = 31 + oceanDetail * 62

  output[offset] = clampByte((landRed * 0.91) * (1 - ocean) + oceanRed * ocean)
  output[offset + 1] = clampByte((landGreen * 0.92) * (1 - ocean) + oceanGreen * ocean)
  output[offset + 2] = clampByte((landBlue * 0.94) * (1 - ocean) + oceanBlue * ocean)
}

const encoded = await sharp(output, {
  raw: { width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, channels: 3 },
})
  .sharpen({ sigma: 0.85, m1: 0.7, m2: 1.5 })
  .webp({ quality: 92, effort: 6, smartSubsample: true })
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

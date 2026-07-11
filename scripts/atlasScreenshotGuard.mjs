import { writeFile } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const CHANNELS_BY_COLOR_TYPE = new Map([
  [0, 1],
  [2, 3],
  [4, 2],
  [6, 4],
])

function paethPredictor(left, up, upperLeft) {
  const estimate = left + up - upperLeft
  const leftDistance = Math.abs(estimate - left)
  const upDistance = Math.abs(estimate - up)
  const upperLeftDistance = Math.abs(estimate - upperLeft)
  if (leftDistance <= upDistance && leftDistance <= upperLeftDistance) return left
  if (upDistance <= upperLeftDistance) return up
  return upperLeft
}

function readPng(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 33 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return undefined

  let width
  let height
  let bitDepth
  let colorType
  let interlace
  const imageData = []
  for (let offset = 8; offset + 12 <= buffer.length;) {
    const length = buffer.readUInt32BE(offset)
    const end = offset + 12 + length
    if (end > buffer.length) return undefined
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR' && length === 13) {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      interlace = data[12]
    } else if (type === 'IDAT') {
      imageData.push(data)
    } else if (type === 'IEND') {
      break
    }
    offset = end
  }

  const channels = CHANNELS_BY_COLOR_TYPE.get(colorType)
  if (!width || !height || bitDepth !== 8 || !channels || interlace !== 0 || imageData.length === 0) return undefined
  return { width, height, channels, colorType, compressed: Buffer.concat(imageData) }
}

export function isSuspiciouslyBlankPng(buffer, minimumChannelRange = 12) {
  const png = readPng(buffer)
  if (!png) return true

  let inflated
  try {
    inflated = inflateSync(png.compressed)
  } catch {
    return true
  }

  const stride = png.width * png.channels
  if (inflated.length < (stride + 1) * png.height) return true
  let previous = Buffer.alloc(stride)
  let minimum = 255
  let maximum = 0
  let sourceOffset = 0

  for (let row = 0; row < png.height; row += 1) {
    const filter = inflated[sourceOffset]
    sourceOffset += 1
    if (filter > 4) return true
    const current = Buffer.allocUnsafe(stride)
    for (let column = 0; column < stride; column += 1) {
      const encoded = inflated[sourceOffset + column]
      const left = column >= png.channels ? current[column - png.channels] : 0
      const up = previous[column]
      const upperLeft = column >= png.channels ? previous[column - png.channels] : 0
      const predictor = filter === 0
        ? 0
        : filter === 1
          ? left
          : filter === 2
            ? up
            : filter === 3
              ? Math.floor((left + up) / 2)
              : paethPredictor(left, up, upperLeft)
      const value = (encoded + predictor) & 255
      current[column] = value

      const channel = column % png.channels
      const isColorChannel = png.colorType === 0 || png.colorType === 4 ? channel === 0 : channel < 3
      if (isColorChannel) {
        minimum = Math.min(minimum, value)
        maximum = Math.max(maximum, value)
        if (maximum - minimum >= minimumChannelRange) return false
      }
    }
    sourceOffset += stride
    previous = current
  }

  return true
}

export async function capturePaintedScreenshot(page, screenshotPath, label, maximumAttempts = 3) {
  for (let attempt = 1; attempt <= maximumAttempts; attempt += 1) {
    if (attempt > 1) await page.waitForTimeout(attempt * 150)
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const screenshot = await page.screenshot({ type: 'png' })
    if (!isSuspiciouslyBlankPng(screenshot)) {
      await writeFile(screenshotPath, screenshot)
      return
    }
    if (attempt < maximumAttempts) console.warn(`RETRY ${label}: Chromium returned a blank composited frame (${attempt}/${maximumAttempts})`)
  }
  throw new Error(`${label} remained blank after ${maximumAttempts} screenshot attempts`)
}

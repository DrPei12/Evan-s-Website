import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { chromium } from 'playwright'

const url = process.argv[2] ?? 'http://127.0.0.1:5174/deep-space/'
const outputDirectory = path.resolve(
  process.argv[3] ?? 'output/web-game/planet-redesign-20260812/chrome',
)
const chromeExecutable = process.env.ATLAS_CHROME_EXECUTABLE
  ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

await mkdir(outputDirectory, { recursive: true })

const browser = await chromium.launch({
  executablePath: chromeExecutable,
  headless: false,
  args: [
    '--enable-unsafe-webgpu',
    '--enable-features=WebGPUDeveloperFeatures',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--force-device-scale-factor=1',
  ],
})

const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
})
const errors = []
page.on('console', (message) => {
  if (message.type() === 'error') {
    errors.push({ type: 'console.error', text: message.text() })
  }
})
page.on('pageerror', (error) => {
  errors.push({ type: 'pageerror', text: String(error) })
})

const runtimeSnapshot = () => page.evaluate(() => JSON.parse(window.render_game_to_text()).runtime)
const advance = (milliseconds) => page.evaluate((value) => window.advanceTime(value), milliseconds)
const capture = async (name) => {
  const snapshot = await runtimeSnapshot()
  await writeFile(
    path.join(outputDirectory, `${name}.json`),
    `${JSON.stringify(snapshot, null, 2)}\n`,
  )
  await page.screenshot({
    path: path.join(outputDirectory, `${name}.png`),
    fullPage: true,
  })
  return snapshot
}

const waitForRuntime = async () => {
  await page.waitForFunction(() => {
    if (typeof window.render_game_to_text !== 'function') return false
    const snapshot = JSON.parse(window.render_game_to_text()).runtime
    return snapshot.status === 'running' || snapshot.status === 'error'
  }, null, { timeout: 45_000 })
  const snapshot = await runtimeSnapshot()
  if (snapshot.status !== 'running' || snapshot.backend !== 'webgpu') {
    throw new Error(`real Chrome WebGPU runtime unavailable: ${JSON.stringify(snapshot)}`)
  }
}

const reachSettledBand = async (band, maximumSteps, stepMilliseconds) => {
  for (let index = 0; index < maximumSteps; index += 1) {
    const snapshot = await runtimeSnapshot()
    if (snapshot.lod === band && snapshot.incomingLod === null) return snapshot
    await advance(stepMilliseconds)
  }
  throw new Error(`did not reach settled ${band}: ${JSON.stringify(await runtimeSnapshot())}`)
}

try {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await waitForRuntime()
  await capture('00-initial')

  await reachSettledBand('atmosphere', 480, 2_000)
  await capture('01-full-globe-atmosphere')

  await reachSettledBand('near', 240, 5_000)
  let nearSnapshot = await runtimeSnapshot()
  for (let index = 0; index < 300; index += 1) {
    if (nearSnapshot.phase === 'near-orbit-hold' && nearSnapshot.speed < 100) break
    await advance(5_000)
    nearSnapshot = await runtimeSnapshot()
  }
  if (nearSnapshot.phase !== 'near-orbit-hold' || nearSnapshot.speed >= 100) {
    throw new Error(`did not settle into orbital hold: ${JSON.stringify(nearSnapshot)}`)
  }
  const horizonA = await capture('02-orbital-horizon-a')
  await advance(12_000)
  const horizonB = await capture('03-orbital-horizon-b')

  const canvasCount = await page.locator('canvas').count()
  const summary = {
    url,
    chromeExecutable,
    backend: horizonB.backend,
    finalStatus: horizonB.status,
    finalPhase: horizonB.phase,
    finalSurfaceAltitudeMeters: horizonB.surfaceAltitudeMeters,
    finalSpeedMetersPerSecond: horizonB.speed,
    finalProjectedDiameterPx: horizonB.projectedDiameter,
    canvasCount,
    errors,
    orbitalMotionEvidence: {
      deltaSeconds: 12,
      firstPosition: horizonA.position,
      secondPosition: horizonB.position,
    },
  }
  await writeFile(
    path.join(outputDirectory, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`,
  )
  if (canvasCount !== 1) throw new Error(`expected one canvas, observed ${canvasCount}`)
  if (errors.length > 0) throw new Error(`browser errors: ${JSON.stringify(errors)}`)
  console.log(JSON.stringify(summary, null, 2))
} finally {
  await browser.close()
}

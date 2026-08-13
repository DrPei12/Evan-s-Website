import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { chromium } from 'playwright'

const url = process.argv[2] ?? 'http://127.0.0.1:5174/deep-space/'
const outputDirectory = path.resolve(
  process.argv[3] ?? 'output/web-game/candidate-vehicle-controls',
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

const snapshot = () => page.evaluate(
  () => JSON.parse(window.render_game_to_text()).runtime,
)
const advance = (milliseconds) => page.evaluate(
  (value) => window.advanceTime(value),
  milliseconds,
)
const steerAndAdvance = (movementX, milliseconds) => page.evaluate(
  ({ deltaX, duration }) => {
    document.dispatchEvent(new MouseEvent('mousemove', {
      movementX: deltaX,
      movementY: 0,
    }))
    window.advanceTime(duration)
  },
  { deltaX: movementX, duration: milliseconds },
)
const capture = async (name) => {
  const state = await snapshot()
  await writeFile(
    path.join(outputDirectory, `${name}.json`),
    `${JSON.stringify(state, null, 2)}\n`,
  )
  await page.screenshot({
    path: path.join(outputDirectory, `${name}.png`),
    fullPage: true,
  })
  return state
}

function requireCondition(condition, message) {
  if (!condition) throw new Error(message)
}

try {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => {
    if (typeof window.render_game_to_text !== 'function') return false
    const state = JSON.parse(window.render_game_to_text()).runtime
    return state.status === 'running' || state.status === 'error'
  }, null, { timeout: 45_000 })
  const initial = await snapshot()
  requireCondition(
    initial.status === 'running' && initial.backend === 'webgpu',
    `real Chrome WebGPU runtime unavailable: ${JSON.stringify(initial)}`,
  )

  await page.locator('[data-candidate-action="pointer-lock"]').click()
  await page.waitForFunction(
    () => document.pointerLockElement instanceof HTMLCanvasElement,
    null,
    { timeout: 5_000 },
  )
  const idle = await capture('00-manual-pointer-lock')
  requireCondition(idle.controlMode === 'manual', 'pointer lock must enter manual flight')

  await page.keyboard.down('KeyW')
  await advance(700)
  const thrust = await capture('01-w-thrust')
  await page.keyboard.up('KeyW')
  requireCondition(thrust.appliedInput.thrust === 1, 'W must apply positive thrust')
  requireCondition(
    thrust.vehicleVisual?.plumeLength > 0,
    'W must expose visible rear propulsion',
  )

  await page.keyboard.down('KeyW')
  await page.keyboard.down('ShiftLeft')
  await advance(700)
  const boost = await capture('02-shift-boost')
  await page.keyboard.up('ShiftLeft')
  await page.keyboard.up('KeyW')
  requireCondition(boost.appliedInput.boost === 1, 'Shift must apply boost')
  requireCondition(
    boost.vehicleVisual?.boostPlumeLength > boost.vehicleVisual?.plumeLength,
    'Shift must open the larger central rear engine plume',
  )

  await page.keyboard.down('ControlLeft')
  await advance(360)
  const descend = await capture('03-ctrl-descend')
  await page.keyboard.up('ControlLeft')
  requireCondition(
    descend.appliedInput.strafeY < 0,
    `Ctrl must command descent after flight-assist damping, got ${descend.appliedInput.strafeY}`,
  )

  await page.keyboard.down('KeyX')
  await advance(700)
  const brake = await capture('04-x-airbrake')
  await page.keyboard.up('KeyX')
  requireCondition(brake.appliedInput.brake === 1, 'X must apply braking')
  requireCondition(
    brake.vehicleVisual?.airbrakeDeployment > 0.5,
    'braking must deploy the visible airbrake sequence',
  )
  requireCondition(
    brake.vehicleVisual?.plumeLength === 0,
    'braking must close forward thrust plumes',
  )

  // Dispatch and consume the locked-pointer delta in one browser task. A live
  // RAF may otherwise consume Playwright's movement before deterministic
  // advanceTime observes it, which tests automation scheduling rather than the
  // candidate's signed steering contract.
  await steerAndAdvance(-180, 120)
  const left = await capture('05-mouse-left')
  requireCondition(
    left.appliedInput.yaw > 0,
    `mouse-left must command left yaw, got ${left.appliedInput.yaw}`,
  )

  const mouseReversalMilliseconds = 120
  await steerAndAdvance(360, mouseReversalMilliseconds)
  const right = await capture('06-mouse-right')
  requireCondition(
    right.appliedInput.yaw < 0,
    `mouse-right must command right yaw, got ${right.appliedInput.yaw}`,
  )
  requireCondition(
    mouseReversalMilliseconds <= 600,
    `mouse direction reversal exceeded 600 ms: ${mouseReversalMilliseconds}`,
  )

  const canvasCount = await page.locator('canvas').count()
  const summary = {
    url,
    chromeExecutable,
    backend: right.backend,
    canvasCount,
    errors,
    checks: {
      manualPointerLock: idle.controlMode,
      wThrust: thrust.appliedInput.thrust,
      rearPlumeLength: thrust.vehicleVisual.plumeLength,
      shiftBoost: boost.appliedInput.boost,
      boostPlumeLength: boost.vehicleVisual.boostPlumeLength,
      ctrlDescent: descend.appliedInput.strafeY,
      brake: brake.appliedInput.brake,
      airbrakeDeployment: brake.vehicleVisual.airbrakeDeployment,
      mouseLeftYaw: left.appliedInput.yaw,
      mouseRightYaw: right.appliedInput.yaw,
      mouseReversalMilliseconds,
    },
  }
  await writeFile(
    path.join(outputDirectory, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`,
  )
  requireCondition(canvasCount === 1, `expected one canvas, observed ${canvasCount}`)
  requireCondition(errors.length === 0, `browser errors: ${JSON.stringify(errors)}`)
  console.log(JSON.stringify(summary, null, 2))
} finally {
  await browser.close()
}

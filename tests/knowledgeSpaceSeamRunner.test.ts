import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('Atlas space seam runner covers the complete Phase A browser matrix', () => {
  const packageJson = JSON.parse(read('../package.json'))
  const runner = read('../scripts/verify-atlas-space-seam.mjs')

  assert.equal(
    packageJson.scripts['verify:atlas-space-seam'],
    'node scripts/verify-atlas-space-seam.mjs'
  )
  for (const marker of [
    'data-enter-galaxy',
    'data-launch-transition="charging"',
    '__atlasHandoffSeen === true',
    'data-knowledge-space',
    'targetId: \'ai-research\'',
    'targetId: \'rag\'',
    'v=1&mode=targeted&target=missing',
    'Return to Orbit Hub',
    'page.reload',
    'cycles.length, 3',
    "reducedMotion: 'reduce'",
    'data-launch-streaks',
    'capturePaintedScreenshot',
    'browser-logs.json',
    'failure-desktop-diagnostics.json',
  ]) {
    assert.match(runner, new RegExp(marker.replaceAll('/', '\\/')))
  }
})

test('seam runner measures canvas, listener, timer, and cleanup invariants', () => {
  const runner = read('../scripts/verify-atlas-space-seam.mjs')
  for (const marker of [
    'connectedCanvasListeners',
    'disconnectedCanvasListeners',
    'visibilitychange',
    'resize',
    'activeTimeouts',
    'activeIntervals',
    'activeAnimationFrames',
    'atlasTransitionTimeouts',
    'allowFrameworkTimeoutInitialization',
    'assertNoGrowth',
    'waitForTimerBaseline',
    'within 2000ms',
    'canvasCount: document.querySelectorAll(\'canvas\').length',
    'browser.close',
    'stopServer',
    'finally',
    'signalCode',
  ]) {
    assert.ok(runner.includes(marker), `missing lifecycle marker: ${marker}`)
  }
  assert.match(runner, /page\.on\('console'/)
  assert.match(runner, /page\.on\('pageerror'/)
  assert.match(runner, /page\.on\('response'/)
  assert.match(runner, /message\.location\(\)/)
  assert.match(runner, /\[resolveNextBin\(\), 'start'/)
  assert.match(runner, /Orbit first frame timed out/)
})

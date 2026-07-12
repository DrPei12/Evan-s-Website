import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { chromium } from 'playwright'

import { capturePaintedScreenshot } from './atlasScreenshotGuard.mjs'

const port = 3001
const suppliedBaseUrl = process.env.ATLAS_VERIFY_BASE_URL?.replace(/\/$/, '')
const baseUrl = suppliedBaseUrl ?? `http://127.0.0.1:${port}`
const outputDirectory = path.join(process.cwd(), 'output', 'playwright', 'atlas-six-worlds')
const worlds = [
  { slug: 'ai-research', path: '/knowledge/ai-research?deck=model-telescope&signal=thin-wrapper-to-workflow-products', detail: '#frontier-signal-detail-title', invalid: '/knowledge/ai-research?deck=missing&signal=missing' },
  { slug: 'ai-agents', path: '/knowledge/ai-agents?lab=field-operations&trace=errorpare-debug-loop', detail: '#agent-trace-detail-title', invalid: '/knowledge/ai-agents?lab=missing&trace=missing' },
  { slug: 'rag', path: '/knowledge/rag?stop=memory-dome&node=creative-output-loop', detail: '#library-node-detail-title', invalid: '/knowledge/rag?stop=missing&node=missing' },
  { slug: 'developer-tools', path: '/knowledge/developer-tools?zone=diagnostic-conservatory&tool=errorpare-debug-loop', detail: '#greenhouse-tool-title', invalid: '/knowledge/developer-tools?zone=missing&tool=missing' },
  { slug: 'product-judgment', path: '/knowledge/product-judgment?gallery=case-gallery&exhibit=thin-wrapper-to-workflow-products', detail: '#museum-exhibit-title', invalid: '/knowledge/product-judgment?gallery=missing&exhibit=missing' },
  { slug: 'personal-systems', path: '/knowledge/personal-systems?depth=memory-vault&memory=creative-output-loop', detail: '#personal-memory-title', invalid: '/knowledge/personal-systems?depth=missing&memory=missing' },
]
const stableWorldPaths = worlds.map((world) => `/knowledge/${world.slug}`)
const resolveModule = createRequire(import.meta.url)

function resolveNextBin() {
  return resolveModule.resolve('next/dist/bin/next')
}

function url(relative) {
  return new URL(relative, `${baseUrl}/`).toString()
}

function monitorErrors(page) {
  const errors = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  return errors
}

async function installMobileVitals(context) {
  await context.addInitScript(() => {
    window.__atlasVitals = { lcp: null, cls: 0, lcpSupported: false, clsSupported: false }
    const supported = PerformanceObserver.supportedEntryTypes ?? []
    if (supported.includes('largest-contentful-paint')) {
      window.__atlasVitals.lcpSupported = true
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const latest = entries.at(-1)
        if (latest) window.__atlasVitals.lcp = latest.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    }
    if (supported.includes('layout-shift')) {
      window.__atlasVitals.clsSupported = true
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__atlasVitals.cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    }
  })
}

async function installNoWebGL(context) {
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
      return original.call(this, type, ...args)
    }
  })
}

async function waitForWorld(page, world) {
  const response = await page.goto(url(world.path), { waitUntil: 'domcontentloaded' })
  assert.ok(response?.ok(), `${world.slug} returned ${response?.status()}`)
  const marker = page.locator(`main[data-atlas-world="${world.slug}"]`).last()
  await marker.waitFor({ state: 'visible' })
  await page.locator(world.detail).last().waitFor({ state: 'visible' })
  await marker.locator('h1').first().waitFor({ state: 'visible' })
  assert.ok(await marker.locator('a[href="/knowledge"]').count(), `${world.slug} has no Orbit link`)
  assert.ok(await marker.locator('a[href^="/knowledge/judgments"]').count(), `${world.slug} has no Judgment Map link`)
}

async function readAndAssertVitals(page, label) {
  await page.waitForTimeout(250)
  const vitals = await page.evaluate(() => {
    const value = window.__atlasVitals
    const bufferedLcp = performance.getEntriesByType('largest-contentful-paint').at(-1)?.startTime
    return { ...value, lcp: value?.lcp ?? bufferedLcp ?? null }
  })
  assert.equal(vitals?.lcpSupported, true, `${label} LCP is unsupported`)
  assert.equal(vitals?.clsSupported, true, `${label} CLS is unsupported`)
  assert.ok(Number.isFinite(vitals.lcp), `${label} has no finite LCP`)
  assert.ok(Number.isFinite(vitals.cls), `${label} has no finite CLS`)
  assert.ok(vitals.lcp <= 2500, `${label} LCP ${vitals.lcp.toFixed(1)}ms exceeds 2500ms`)
  assert.ok(vitals.cls < 0.1, `${label} CLS ${vitals.cls.toFixed(4)} exceeds 0.1`)
  return vitals
}

async function runVisualScenario(browser, world, scenario) {
  const mobile = scenario.mobile
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1,
    reducedMotion: scenario.reduced ? 'reduce' : 'no-preference',
  })
  if (mobile) await installMobileVitals(context)
  if (scenario.noWebgl) await installNoWebGL(context)
  if (mobile) {
    const warmupPage = await context.newPage()
    const warmupErrors = monitorErrors(warmupPage)
    await waitForWorld(warmupPage, world)
    assert.deepEqual(warmupErrors, [], `${world.slug} ${scenario.name} warmup emitted errors:\n${warmupErrors.join('\n')}`)
    await warmupPage.close()
  }
  const page = await context.newPage()
  const errors = monitorErrors(page)
  try {
    await waitForWorld(page, world)
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, `${world.slug}-${scenario.fileSuffix}.png`),
      `${world.slug} ${scenario.name}`
    )
    const vitals = mobile ? await readAndAssertVitals(page, `${world.slug} ${scenario.name}`) : null
    assert.deepEqual(errors, [], `${world.slug} ${scenario.name} emitted errors:\n${errors.join('\n')}`)
    console.log(`PASS ${world.slug} ${scenario.name}${vitals ? ` LCP=${vitals.lcp.toFixed(1)}ms CLS=${vitals.cls.toFixed(4)}` : ''}`)
  } finally {
    await context.close()
  }
}

async function runInvalidScenario(browser, world) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = monitorErrors(page)
  try {
    const response = await page.goto(url(world.invalid), { waitUntil: 'domcontentloaded' })
    assert.ok(response?.ok(), `${world.slug} invalid route returned ${response?.status()}`)
    const marker = page.locator(`main[data-atlas-world="${world.slug}"]`).last()
    await marker.waitFor({ state: 'visible' })
    await marker.locator('h1').first().waitFor({ state: 'visible' })
    await marker.locator('[role="status"]').first().waitFor({ state: 'visible' })
    await page.waitForURL((current) => !current.search.includes('missing'))
    assert.doesNotMatch(page.url(), /missing/)
    assert.deepEqual(errors, [], `${world.slug} invalid route emitted errors:\n${errors.join('\n')}`)
    console.log(`PASS ${world.slug} invalid-state recovery`)
  } finally {
    await context.close()
  }
}

async function runReentryScenario(browser, world) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = monitorErrors(page)
  try {
    await waitForWorld(page, world)
    await page.goto(url('/knowledge'), { waitUntil: 'domcontentloaded' })
    await page.locator('[data-atlas-orbit]').last().waitFor({ state: 'visible' })
    await waitForWorld(page, world)
    assert.equal(await page.locator(`main[data-atlas-world="${world.slug}"]`).count(), 1)
    assert.ok((await page.locator('canvas').count()) <= 1, `${world.slug} accumulated canvases`)
    assert.deepEqual(errors, [], `${world.slug} re-entry emitted errors:\n${errors.join('\n')}`)
    console.log(`PASS ${world.slug} Orbit exit and revisit`)
  } finally {
    await context.close()
  }
}

async function waitForOrbitFirstFrame(page) {
  await page.waitForFunction((expectedCount) => {
    const hotspots = [...document.querySelectorAll('[data-planet-hotspot]')]
    return hotspots.length === expectedCount && hotspots.every((hotspot) => (
      Number.parseFloat(getComputedStyle(hotspot).opacity) > 0 &&
      hotspot.getAttribute('data-projected-x') !== '0' &&
      hotspot.getAttribute('data-projected-y') !== '0'
    ))
  }, worlds.length)
}

async function runOrbitAndLegacy(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const errors = monitorErrors(page)
  try {
    await page.goto(url('/knowledge'), { waitUntil: 'domcontentloaded' })
    const orbit = page.locator('[data-atlas-orbit]').last()
    await orbit.waitFor({ state: 'visible' })
    await waitForOrbitFirstFrame(page)
    const linkedPaths = new Set(await orbit.locator('a').evaluateAll((anchors) => anchors.map((anchor) => new URL(anchor.href).pathname)))
    assert.ok(stableWorldPaths.every((worldPath) => linkedPaths.has(worldPath)), 'Orbit does not expose all six stable world links')
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'orbit.png'), 'Atlas Orbit')

    await page.goto(url('/knowledge/judgments?planet=rag'), { waitUntil: 'domcontentloaded' })
    const judgments = page.locator('[data-atlas-judgments]').last()
    await judgments.waitFor({ state: 'visible' })
    await judgments.locator('h1').first().waitFor({ state: 'visible' })
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'judgments.png'), 'Judgment Map')

    await page.goto(url('/knowledge?planet=rag&continent=local-first-wiki-workflow&entry=local-first-wiki-second-brain'), { waitUntil: 'domcontentloaded' })
    await page.waitForURL((current) => current.pathname === '/knowledge/rag' && current.searchParams.get('node') === 'local-first-wiki-second-brain')

    await page.goto(url('/knowledge?planet=rag&claim=claim-rag-knowledge-compilation'), { waitUntil: 'domcontentloaded' })
    await page.waitForURL((current) => current.pathname === '/knowledge/judgments' && current.searchParams.get('claim') === 'claim-rag-knowledge-compilation')

    await page.goto(url('/knowledge?planet=missing&entry=missing'), { waitUntil: 'domcontentloaded' })
    await page.locator('[data-atlas-orbit]').last().waitFor({ state: 'visible' })
    await page.locator('[role="status"]').first().waitFor({ state: 'visible' })
    assert.equal(new URL(page.url()).pathname, '/knowledge')
    assert.deepEqual(errors, [], `Orbit/legacy scenarios emitted errors:\n${errors.join('\n')}`)
    console.log('PASS Orbit, Judgment Map, and legacy redirects')
  } finally {
    await context.close()
  }
}

async function pollServer(child, serverOutput) {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child?.exitCode != null) throw new Error(`Next server exited early (${child.exitCode})\n${serverOutput()}`)
    try {
      const response = await fetch(url('/knowledge'), { redirect: 'manual' })
      if (response.status < 500) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`Next server did not become ready within 30 seconds\n${serverOutput()}`)
}

async function main() {
  await mkdir(outputDirectory, { recursive: true })
  let server
  let output = ''
  if (!suppliedBaseUrl) {
    server = spawn(process.execPath, [resolveNextBin(), 'start', '-p', String(port)], {
      cwd: process.cwd(),
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const append = (chunk) => { output = `${output}${chunk}`.slice(-12_000) }
    server.stdout.on('data', append)
    server.stderr.on('data', append)
  }

  let browser
  try {
    await pollServer(server, () => output)
    browser = await chromium.launch({ headless: true })
    const scenarios = [
      { name: 'desktop', fileSuffix: 'desktop', mobile: false },
      { name: 'mobile', fileSuffix: 'mobile', mobile: true },
      { name: 'desktop reduced-motion', fileSuffix: 'desktop-reduced-motion', mobile: false, reduced: true },
      { name: 'mobile reduced-motion', fileSuffix: 'mobile-reduced-motion', mobile: true, reduced: true },
      { name: 'desktop no-WebGL', fileSuffix: 'desktop-no-webgl', mobile: false, noWebgl: true },
      { name: 'mobile no-WebGL', fileSuffix: 'mobile-no-webgl', mobile: true, noWebgl: true },
    ]
    for (const world of worlds) {
      for (const scenario of scenarios) await runVisualScenario(browser, world, scenario)
      await runInvalidScenario(browser, world)
      await runReentryScenario(browser, world)
    }
    await runOrbitAndLegacy(browser)
    console.log(`PASS Atlas release verification (${worlds.length * 8 + 1} scenarios)`)
  } finally {
    if (browser) await browser.close()
    if (server && server.exitCode == null) {
      server.kill('SIGTERM')
      await Promise.race([
        new Promise((resolve) => server.once('exit', resolve)),
        new Promise((resolve) => setTimeout(resolve, 5_000)),
      ])
      if (server.exitCode == null) server.kill('SIGKILL')
    }
  }
}

main().catch((error) => {
  console.error(error.stack ?? error)
  process.exitCode = 1
})

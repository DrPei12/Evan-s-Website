import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { chromium } from 'playwright'
import sharp from 'sharp'

import { capturePaintedScreenshot } from './atlasScreenshotGuard.mjs'

// Keep the verification server isolated from the repository's normal 3001
// development port so an existing checkout cannot be mistaken for this build.
const port = Number.parseInt(process.env.ATLAS_VERIFY_PORT ?? '3101', 10)
const suppliedBaseUrl = process.env.ATLAS_VERIFY_BASE_URL?.replace(/\/$/, '')
const baseUrl = suppliedBaseUrl ?? `http://127.0.0.1:${port}`
const outputDirectory = path.join(
  process.cwd(),
  'output',
  'playwright',
  'atlas-experience'
)
const planetIds = [
  'ai-research',
  'ai-agents',
  'rag',
  'developer-tools',
  'product-judgment',
  'personal-systems',
]
const retiredPaths = planetIds.map((planetId) => `/knowledge/${planetId}`)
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
    const renderError = /GL_INVALID_OPERATION|texSubImage2D:|Texture kept in fallback/.test(message.text())
    if (message.type() === 'error' || renderError) {
      const sourceUrl = message.location().url
      if (
        sourceUrl === `${baseUrl}/_vercel/insights/script.js` &&
        message.text().includes('404')
      ) {
        return
      }
      errors.push(
        `console: ${message.text()}${sourceUrl ? ` (${sourceUrl})` : ''}`
      )
    }
  })
  return errors
}

async function verifyCurrentSurfaces(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'no-preference',
  })
  const page = await context.newPage()
  const errors = monitorErrors(page)

  try {
    let response = await page.goto(url('/?lang=zh'), { waitUntil: 'domcontentloaded' })
    assert.ok(response?.ok(), `Homepage returned ${response?.status()}`)
    const entry = page.locator('main a[href="/Universe"]')
    await entry.click()
    await page.waitForURL(url('/Universe'))
    await page.waitForFunction(() => /^Universe \|/.test(document.title))
    const nav = page.locator('nav a[href="/Universe"]').first()
    assert.equal((await nav.textContent())?.trim(), 'Universe')

    const sceneFrame = page.frameLocator('iframe[src^="/universe-player/index.html"]')
    const panoramaCredit = sceneFrame.locator('#imageAttribution a[href*="svs.gsfc.nasa.gov/4851"]')
    await sceneFrame.locator('#stage[data-scene-ready="true"] canvas').waitFor({
      state: 'visible',
      timeout: 60_000,
    })
    assert.equal(await sceneFrame.locator('#brandHome, a[href$="/credits.html"], a[href="credits.html"]').count(), 0)
    assert.equal(await page.locator('footer a[href="/topics"]').count(), 1)
    assert.equal(await page.locator('footer a[href="/archive"]').count(), 1)
    assert.equal(await panoramaCredit.count(), 0, 'Panorama attribution belongs in the notices, not on the canvas')
    const notices = await context.request.get(url('/third-party-notices?lang=en'))
    assert.ok(notices.ok())
    assert.match(await notices.text(), /Ernie Wright; Gaia DR2 data: ESA\/Gaia\/DPAC/)
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'universe.png'), 'Universe')
    // The player must bootstrap and honor a deep link without waiting for Next hydration.
    const firstRequest = await context.request.get(url('/Universe?lang=zh'))
    assert.match(await firstRequest.text(), /<iframe[^>]*src="\/universe-player\/index\.html"/)
    const early = await context.newPage()
    try {
      await early.route(/\/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort())
      await early.goto(url('/Universe?lang=zh#sol/%E7%81%AB%E6%98%9F'), { waitUntil: 'domcontentloaded' })
      const frame = early.frameLocator('iframe[data-universe-host="true"]')
      await frame.locator('#stage[data-scene-ready="true"]').waitFor({ timeout: 45_000 })
      assert.equal(await frame.locator('canvas').evaluate(() => location.hash), '#sol/%E7%81%AB%E6%98%9F')
    } finally {
      await early.close()
    }


    async function focusedBody(body, asset, query) {
      const highTexture = page.waitForResponse(
        (r) => new URL(r.url()).pathname.match(new RegExp('/' + asset + '\\.[a-f0-9]{16}\\.webp$')) && r.ok(),
        { timeout: 25_000 },
      )
      const target = url('/Universe?' + query + '#sol/' + encodeURIComponent(body))
      const bodyResponse = await page.goto(target, { waitUntil: 'domcontentloaded' })
      assert.ok(bodyResponse?.ok(), `Body deep link returned ${bodyResponse?.status()} for ${asset}`)
      const frame = page.frameLocator('iframe[src^="/universe-player/index.html"]')
      const canvas = frame.locator('#stage[data-scene-ready="true"] canvas')
      await canvas.waitFor({ state: 'visible', timeout: 60_000 })
      const textureResponse = await highTexture
      await textureResponse.finished()
      await frame.locator('#assetStatus').waitFor({ state: 'hidden', timeout: 15_000 })
      return { canvas, pause: frame.locator('#pause') }
    }

    async function centerPixels(canvas) {
      const png = await canvas.screenshot({ animations: 'allow' })
      const meta = await sharp(png).metadata()
      const size = Math.floor(Math.min(meta.width, meta.height) * 0.24)
      return sharp(png).extract({
        left: Math.floor((meta.width - size) / 2),
        top: Math.floor((meta.height - size) / 2),
        width: size, height: size,
      }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    }

    function roughness({ data, info }) {
      const n = info.width, c = info.channels, stride = n * c
      let total = 0, count = 0
      for (let y = 1; y < info.height - 1; y++) {
        for (let x = 1; x < n - 1; x++) {
          const i = y * stride + x * c
          total += Math.abs(4 * data[i] - data[i - c] - data[i + c] - data[i - stride] - data[i + stride])
          count++
        }
      }
      return total / count
    }

    function difference(a, b) {
      assert.equal(a.data.length, b.data.length)
      let sum = 0, changed = 0
      for (let i = 0; i < a.data.length; i++) {
        const d = Math.abs(a.data[i] - b.data[i])
        sum += d
        if (d >= 3) changed++
      }
      return { mean: sum / a.data.length, fraction: changed / a.data.length }
    }

    const mars = await focusedBody('\u706b\u661f', 'mars', 'lang=zh')
    await mars.pause.focus()
    await mars.pause.press('Space')
    assert.equal(await mars.pause.getAttribute('aria-pressed'), 'true')
    const marsRoughness = roughness(await centerPixels(mars.canvas))
    console.log('Mars center high-frequency texture:', marsRoughness.toFixed(3))
    assert.ok(marsRoughness > 0.45, `Mars surface center looks flat (${marsRoughness})`)
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'universe-mars.png'), 'Textured Mars')

    const sun = await focusedBody('\u592a\u9633', 'sun', 'lang=en')
    assert.equal(await sun.pause.getAttribute('aria-pressed'), 'false')
    const sunLiveA = await centerPixels(sun.canvas)
    await page.waitForTimeout(650)
    const sunLiveB = await centerPixels(sun.canvas)
    const live = difference(sunLiveA, sunLiveB)
    await sun.pause.focus()
    await sun.pause.press('Space')
    assert.equal(await sun.pause.getAttribute('aria-pressed'), 'true')
    await page.waitForTimeout(150)
    const sunStillA = await centerPixels(sun.canvas)
    await page.waitForTimeout(650)
    const sunStillB = await centerPixels(sun.canvas)
    const still = difference(sunStillA, sunStillB)
    console.log('Sun center motion (play/pause):', JSON.stringify({ live, still }))
    assert.ok(live.mean > 0.15 && live.fraction > 0.01, 'Sun photosphere was barely moving during play')
    assert.ok(still.mean < 0.05, 'Sun photosphere continued moving while paused')
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'universe-sun.png'), 'Dynamic Sun')

    for (const shortcut of ['/knowledge', '/universe', '/UNIVERSE']) {
      const target = shortcut + '?lang=zh&source=bookmark#sol/%E7%81%AB%E6%98%9F'
      const redirected = await context.request.get(url(target), { maxRedirects: 0 })
      assert.equal(redirected.status(), 308, shortcut)
      const location = new URL(redirected.headers().location, baseUrl)
      assert.equal(location.pathname, '/Universe')
      assert.equal(location.searchParams.get('lang'), 'zh')
      assert.equal(location.searchParams.get('source'), 'bookmark')
      const settled = await page.goto(url(target), { waitUntil: 'domcontentloaded' })
      assert.ok(settled?.ok(), shortcut)
      assert.equal(new URL(page.url()).pathname, '/Universe')
      assert.equal(new URL(page.url()).hash, '#sol/%E7%81%AB%E6%98%9F')
    }

    for (const language of ['zh', 'en']) {
      const localized = await page.goto(url('/Universe?lang=' + language), { waitUntil: 'domcontentloaded' })
      assert.ok(localized?.ok(), language)
      assert.match(localized.headers().link, /<\/third-party-notices>; rel="describedby"/)
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href')
      assert.equal(new URL(canonical).pathname, '/Universe')
      assert.equal(new URL(canonical).searchParams.get('lang'), language)
      for (const [hreflang, localizedLanguage] of [['zh-CN', 'zh'], ['en', 'en']]) {
        const href = await page.locator('link[hreflang="' + hreflang + '"]').getAttribute('href')
        assert.equal(new URL(href).pathname, '/Universe')
        assert.equal(new URL(href).searchParams.get('lang'), localizedLanguage)
      }
    }

    const sitemap = await context.request.get(url('/sitemap.xml'))
    assert.ok(sitemap.ok())
    const sitemapText = await sitemap.text()
    assert.match(sitemapText, /<loc>[^<]+\/Universe\?lang=en<\/loc>/)
    assert.match(sitemapText, /<loc>[^<]+\/Universe\?lang=zh<\/loc>/)
    assert.doesNotMatch(sitemapText, /<loc>[^<]+\/knowledge(?:\?[^<]*)?<\/loc>/)
    const llms = await context.request.get(url('/llms.txt'))
    assert.ok(llms.ok())
    assert.match(await llms.text(), /Interactive Universe: https?:\/\/[^\s]+\/Universe\s/)

    const legacyClaim = await context.request.get(
      url('/knowledge?planet=rag&claim=claim-rag-knowledge-compilation&lang=zh'),
      { maxRedirects: 0 },
    )
    assert.equal(legacyClaim.status(), 308)
    const claimLocation = new URL(legacyClaim.headers().location, baseUrl)
    assert.equal(claimLocation.pathname, '/knowledge/judgments')
    assert.equal(claimLocation.searchParams.get('claim'), 'claim-rag-knowledge-compilation')
    assert.equal(claimLocation.searchParams.get('lang'), 'zh')

    const oldRagRoute = '/knowledge/space?v=2&mode=targeted&target=rag'
    const oldRedirect = await context.request.get(url(oldRagRoute), { maxRedirects: 0 })
    assert.equal(oldRedirect.status(), 307)
    assert.equal(new URL(oldRedirect.headers().location, baseUrl).pathname, '/topics/rag-knowledge-systems')
    const invalidRedirect = await context.request.get(
      url('/knowledge/space?v=2&mode=targeted&target=missing'),
      { maxRedirects: 0 }
    )
    assert.equal(invalidRedirect.status(), 307)
    assert.equal(new URL(invalidRedirect.headers().location, baseUrl).pathname, '/Universe')

    response = await page.goto(url('/knowledge/judgments?planet=rag'), { waitUntil: 'domcontentloaded' })
    assert.ok(response?.ok(), `Judgment Map returned ${response?.status()}`)
    await page.locator('[data-atlas-judgments]').waitFor({ state: 'visible' })
    await capturePaintedScreenshot(page, path.join(outputDirectory, 'judgments.png'), 'Atlas Judgment Map')

    for (const retiredPath of retiredPaths) {
      response = await context.request.get(url(retiredPath))
      assert.equal(response.status(), 404, `${retiredPath} should not serve a themed page`)
    }
    assert.deepEqual(errors, [], `Universe or Judgment Map emitted errors:\n${errors.join('\n')}`)
  } finally {
    await context.close()
  }
}

async function pollServer(child, serverOutput) {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child?.exitCode != null) {
      throw new Error(`Next server exited early (${child.exitCode})\n${serverOutput()}`)
    }
    try {
      const response = await fetch(url('/Universe'), { redirect: 'manual' })
      if (response.status < 500) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`Next server did not become ready within 30 seconds\n${serverOutput()}`)
}

async function launchVerificationBrowser() {
  try {
    return await chromium.launch({ headless: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (process.platform !== 'win32' || !message.includes("Executable doesn't exist")) {
      throw error
    }

    return chromium.launch({ channel: 'msedge', headless: true })
  }
}

async function verifyLocalizedIdentity(browser) {
  for (const identity of [
    { language: 'zh', displayName: '裴云丞' },
    { language: 'en', displayName: 'Evan Payne' },
  ]) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
    })
    await context.addCookies([
      {
        name: 'evan-site-language',
        value: identity.language,
        url: baseUrl,
      },
      {
        name: 'evan-site-language-source',
        value: 'manual',
        url: baseUrl,
      },
    ])
    const page = await context.newPage()
    const errors = monitorErrors(page)

    try {
      let response = await page.goto(url('/'), { waitUntil: 'domcontentloaded' })
      assert.ok(response?.ok(), `Homepage returned ${response?.status()}`)
      await page.getByRole('heading', { name: identity.displayName }).waitFor()
      assert.match(await page.locator('footer').innerText(), new RegExp(identity.displayName))
      assert.match(
        (await page.locator('meta[name="description"]').getAttribute('content')) ?? '',
        new RegExp(identity.displayName)
      )
      assert.match(
        (await page.locator('meta[property="og:title"]').getAttribute('content')) ?? '',
        new RegExp(identity.displayName)
      )

      response = await page.goto(url('/Universe'), {
        waitUntil: 'domcontentloaded',
      })
      assert.ok(response?.ok(), `Universe returned ${response?.status()}`)
      assert.match(await page.title(), /^Universe \|/)
      assert.deepEqual(
        errors,
        [],
        `${identity.language} identity flow emitted errors:\n${errors.join('\n')}`
      )
    } finally {
      await context.close()
    }
  }

  const iconContext = await browser.newContext()
  try {
    const iconResponse = await iconContext.request.get(url('/icon.png'))
    const appleIconResponse = await iconContext.request.get(url('/apple-icon.png'))
    assert.ok(iconResponse.ok(), `/icon.png returned ${iconResponse.status()}`)
    assert.ok(
      appleIconResponse.ok(),
      `/apple-icon.png returned ${appleIconResponse.status()}`
    )
  } finally {
    await iconContext.close()
  }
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
    const append = (chunk) => {
      output = `${output}${chunk}`.slice(-12_000)
    }
    server.stdout.on('data', append)
    server.stderr.on('data', append)
  }

  let browser
  try {
    await pollServer(server, () => output)
    browser = await launchVerificationBrowser()
    await verifyCurrentSurfaces(browser)
    await verifyLocalizedIdentity(browser)
    console.log(
      'PASS Atlas surfaces, retired routes, localized identity, icons, and re-entry'
    )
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

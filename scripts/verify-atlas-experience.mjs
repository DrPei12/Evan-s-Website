import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { chromium } from 'playwright'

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
    if (message.type() === 'error') {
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

async function waitForOrbitFirstFrame(page) {
  const state = await page.waitForFunction((expectedCount) => {
    const compatibilityError = document.querySelector(
      '[data-orbit-compatibility-error]'
    )
    if (compatibilityError) {
      return `compatibility-error: ${compatibilityError.textContent?.trim()}`
    }

    const hotspots = [...document.querySelectorAll('[data-planet-hotspot]')]
    const ready = hotspots.length === expectedCount && hotspots.every((hotspot) => (
      Number.parseFloat(getComputedStyle(hotspot).opacity) > 0 &&
      hotspot.getAttribute('data-projected-x') !== '0' &&
      hotspot.getAttribute('data-projected-y') !== '0'
    ))
    return ready ? 'ready' : null
  }, planetIds.length, { timeout: 60_000 })

  assert.equal(await state.jsonValue(), 'ready')
}

async function waitForImage(page, selector) {
  await page.locator(selector).first().waitFor({ state: 'visible' })
  await page.waitForFunction((imageSelector) => {
    const image = document.querySelector(imageSelector)
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0
  }, selector)
}

async function verifyCurrentSurfaces(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'no-preference',
  })
  const page = await context.newPage()
  const errors = monitorErrors(page)

  try {
    let response = await page.goto(url('/knowledge'), {
      waitUntil: 'domcontentloaded',
    })
    assert.ok(response?.ok(), `Orbit returned ${response?.status()}`)
    await page.locator('[data-atlas-orbit]').waitFor({ state: 'visible' })
    await waitForOrbitFirstFrame(page)

    const orbitLinks = await page.locator('a').evaluateAll((anchors) =>
      anchors.map((anchor) => new URL(anchor.href).pathname)
    )
    assert.ok(
      retiredPaths.every((retiredPath) => !orbitLinks.includes(retiredPath)),
      'Orbit still links to a retired themed planet page'
    )
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'orbit.png'),
      'Atlas Orbit'
    )

    response = await page.goto(
      url('/knowledge/space?v=2&mode=targeted&target=rag'),
      { waitUntil: 'domcontentloaded' }
    )
    assert.ok(response?.ok(), `Targeted arrival returned ${response?.status()}`)
    const targeted = page.locator(
      'main[data-knowledge-space][data-space-mode="targeted"][data-launch-target="rag"]'
    )
    await targeted.waitFor({ state: 'visible' })
    await waitForImage(page, 'main[data-launch-target="rag"] img')
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'arrival-rag.png'),
      'Atlas targeted arrival'
    )

    response = await page.goto(url('/knowledge/space'), {
      waitUntil: 'domcontentloaded',
    })
    assert.ok(response?.ok(), `Arrival gallery returned ${response?.status()}`)
    await page
      .locator('main[data-knowledge-space][data-space-mode="explore"]')
      .waitFor({ state: 'visible' })
    assert.equal(
      await page.locator('a[href*="mode=targeted"][href*="target="]').count(),
      planetIds.length
    )

    response = await page.goto(
      url('/knowledge/space?v=2&mode=targeted&target=missing'),
      { waitUntil: 'domcontentloaded' }
    )
    assert.ok(response?.ok(), `Invalid arrival returned ${response?.status()}`)
    await page.locator('[role="status"]').waitFor({ state: 'visible' })
    await page
      .locator('main[data-knowledge-space][data-space-mode="explore"]')
      .waitFor({ state: 'visible' })

    response = await page.goto(url('/knowledge/judgments?planet=rag'), {
      waitUntil: 'domcontentloaded',
    })
    assert.ok(response?.ok(), `Judgment Map returned ${response?.status()}`)
    await page.locator('[data-atlas-judgments]').waitFor({ state: 'visible' })
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'judgments.png'),
      'Atlas Judgment Map'
    )

    assert.deepEqual(
      errors,
      [],
      `Current Atlas surfaces emitted errors:\n${errors.join('\n')}`
    )

    const retiredPage = await context.newPage()
    for (const retiredPath of retiredPaths) {
      response = await retiredPage.goto(url(retiredPath), {
        waitUntil: 'domcontentloaded',
      })
      assert.equal(
        response?.status(),
        404,
        `${retiredPath} should be removed instead of serving a themed page`
      )
    }
    await retiredPage.close()

    response = await page.goto(url('/knowledge'), {
      waitUntil: 'domcontentloaded',
    })
    assert.ok(response?.ok())
    await page.locator('[data-atlas-orbit]').waitFor({ state: 'visible' })
    await waitForOrbitFirstFrame(page)
    assert.ok((await page.locator('canvas').count()) <= 1)
    assert.deepEqual(errors, [], `Atlas emitted errors:\n${errors.join('\n')}`)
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
      const response = await fetch(url('/knowledge'), { redirect: 'manual' })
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
    { language: 'zh', displayName: '裴云丞', atlasTitle: '知识星图' },
    { language: 'en', displayName: 'Evan Payne', atlasTitle: 'Knowledge Atlas' },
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

      response = await page.goto(url('/knowledge'), {
        waitUntil: 'domcontentloaded',
      })
      assert.ok(response?.ok(), `Orbit returned ${response?.status()}`)
      assert.match(await page.title(), new RegExp(identity.atlasTitle))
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

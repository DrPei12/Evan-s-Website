import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { chromium } from 'playwright'

import { capturePaintedScreenshot } from './atlasScreenshotGuard.mjs'

const port = Number(process.env.ATLAS_SPACE_SEAM_PORT ?? 3417)
const suppliedBaseUrl = process.env.ATLAS_VERIFY_BASE_URL?.replace(/\/$/, '')
const baseUrl = suppliedBaseUrl ?? `http://127.0.0.1:${port}`
const outputDirectory = path.join(
  process.cwd(),
  'output',
  'playwright',
  'atlas-space-seam'
)
const forceFailure = process.env.ATLAS_SEAM_FORCE_FAILURE === 'after-browser'
const resolveModule = createRequire(import.meta.url)

function resolveNextBin() {
  return resolveModule.resolve('next/dist/bin/next')
}

function url(relative) {
  return new URL(relative, `${baseUrl}/`).toString()
}

function monitorBrowser(page, label) {
  const entries = []
  const errors = []
  page.on('pageerror', (error) => {
    const entry = { source: 'pageerror', level: 'error', text: error.message }
    entries.push(entry)
    errors.push(entry)
  })
  page.on('console', (message) => {
    const location = message.location()
    const entry = {
      source: 'console',
      level: message.type(),
      text: message.text(),
      url: location.url,
      lineNumber: location.lineNumber,
    }
    entries.push(entry)
    if (message.type() === 'error') errors.push(entry)
  })
  page.on('response', (response) => {
    if (response.status() < 400) return
    const entry = {
      source: 'response',
      level: 'error',
      text: `${response.status()} ${response.url()}`,
    }
    entries.push(entry)
    errors.push(entry)
  })
  return { label, entries, errors }
}

async function installLifecycleLedger(context) {
  await context.addInitScript(() => {
    window.__atlasTransitionPhases = []
    window.__atlasTransitionSnapshots = []
    window.__atlasHandoffSeen = false

    const recordTransitionPhase = () => {
      const transition = document.querySelector('[data-launch-transition]')
      const phase = transition?.getAttribute('data-launch-transition')
      if (
        (phase === 'charging' || phase === 'handoff') &&
        window.__atlasTransitionPhases.at(-1) !== phase
      ) {
        window.__atlasTransitionPhases.push(phase)
        window.__atlasTransitionSnapshots.push({
          phase,
          canvasCount: document.querySelectorAll('canvas').length,
          orbitRuntimeActive:
            document
              .querySelector('[data-atlas-orbit]')
              ?.getAttribute('data-orbit-runtime-active') ?? null,
        })
      }
      if (phase === 'handoff') window.__atlasHandoffSeen = true
    }
    const transitionObserver = new MutationObserver(recordTransitionPhase)
    const startTransitionObserver = () => {
      transitionObserver.observe(document.documentElement, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['data-launch-transition'],
      })
      recordTransitionPhase()
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startTransitionObserver, {
        once: true,
      })
    } else {
      startTransitionObserver()
    }

    const targetIds = new WeakMap()
    const listenerIds = new WeakMap()
    const activeListeners = new Map()
    let nextTargetId = 1
    let nextListenerId = 1
    const originalAdd = EventTarget.prototype.addEventListener
    const originalRemove = EventTarget.prototype.removeEventListener
    const getTargetId = (target) => {
      if (!targetIds.has(target)) targetIds.set(target, nextTargetId++)
      return targetIds.get(target)
    }
    const getListenerId = (listener) => {
      if (
        (typeof listener === 'function' ||
          (listener && typeof listener === 'object')) &&
        !listenerIds.has(listener)
      ) {
        listenerIds.set(listener, nextListenerId++)
      }
      return listenerIds.get(listener) ?? 0
    }
    const getCapture = (options) =>
      typeof options === 'boolean' ? options : Boolean(options?.capture)
    const getKey = (target, type, listener, options) =>
      `${getTargetId(target)}:${type}:${getListenerId(listener)}:${getCapture(options)}`

    EventTarget.prototype.addEventListener = function addEventListener(
      type,
      listener,
      options
    ) {
      originalAdd.call(this, type, listener, options)
      if (!listener) return
      activeListeners.set(getKey(this, type, listener, options), {
        target: this,
        type,
      })
    }
    EventTarget.prototype.removeEventListener = function removeEventListener(
      type,
      listener,
      options
    ) {
      originalRemove.call(this, type, listener, options)
      if (!listener) return
      activeListeners.delete(getKey(this, type, listener, options))
    }

    const nativeSetTimeout = window.setTimeout.bind(window)
    const nativeClearTimeout = window.clearTimeout.bind(window)
    const nativeSetInterval = window.setInterval.bind(window)
    const nativeClearInterval = window.clearInterval.bind(window)
    const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window)
    const nativeCancelAnimationFrame = window.cancelAnimationFrame.bind(window)
    const activeTimeouts = new Map()
    const activeIntervals = new Map()
    const activeAnimationFrames = new Map()
    const describeCallback = (callback, extra = {}) => ({
      name: typeof callback === 'function' ? callback.name : 'string-handler',
      source: String(callback).replaceAll(/\s+/g, ' ').slice(0, 180),
      ...extra,
    })

    window.setTimeout = (callback, delay, ...args) => {
      let id
      const wrapped =
        typeof callback === 'function'
          ? (...callbackArgs) => {
              activeTimeouts.delete(id)
              return callback(...callbackArgs)
            }
          : callback
      id = nativeSetTimeout(wrapped, delay, ...args)
      activeTimeouts.set(id, describeCallback(callback, { delay }))
      return id
    }
    window.clearTimeout = (id) => {
      activeTimeouts.delete(id)
      return nativeClearTimeout(id)
    }
    window.setInterval = (callback, delay, ...args) => {
      const id = nativeSetInterval(callback, delay, ...args)
      activeIntervals.set(id, describeCallback(callback, { delay }))
      return id
    }
    window.clearInterval = (id) => {
      activeIntervals.delete(id)
      return nativeClearInterval(id)
    }
    window.requestAnimationFrame = (callback) => {
      let id
      id = nativeRequestAnimationFrame((time) => {
        activeAnimationFrames.delete(id)
        callback(time)
      })
      activeAnimationFrames.set(id, describeCallback(callback))
      return id
    }
    window.cancelAnimationFrame = (id) => {
      activeAnimationFrames.delete(id)
      return nativeCancelAnimationFrame(id)
    }

    window.__atlasLifecycleLedger = {
      snapshot() {
        let connectedCanvasListeners = 0
        let disconnectedCanvasListeners = 0
        const windowListeners = {}
        const documentListeners = {}
        for (const { target, type } of activeListeners.values()) {
          if (target instanceof HTMLCanvasElement) {
            if (target.isConnected) connectedCanvasListeners += 1
            else disconnectedCanvasListeners += 1
          } else if (target === window) {
            windowListeners[type] = (windowListeners[type] ?? 0) + 1
          } else if (target === document) {
            documentListeners[type] = (documentListeners[type] ?? 0) + 1
          }
        }
        return {
          listeners: {
            connectedCanvasListeners,
            disconnectedCanvasListeners,
            windowListeners,
            documentListeners,
          },
          timers: {
            timeouts: activeTimeouts.size,
            intervals: activeIntervals.size,
            animationFrames: activeAnimationFrames.size,
            atlasTransitionTimeouts: [...activeTimeouts.values()].filter(
              ({ delay }) => delay === 420 || delay === 260
            ).length,
            timeoutDetails: [...activeTimeouts.values()],
            intervalDetails: [...activeIntervals.values()],
            animationFrameDetails: [...activeAnimationFrames.values()],
          },
        }
      },
    }
  })
}

async function readLifecycle(page) {
  return page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    ...window.__atlasLifecycleLedger.snapshot(),
  }))
}

async function waitForOrbitFirstFrame(page) {
  await page.locator('[data-atlas-orbit]').last().waitFor({ state: 'visible' })
  try {
    await page.waitForFunction(() => {
      const hotspots = [...document.querySelectorAll('[data-planet-hotspot]')]
      return (
        document.querySelectorAll('canvas').length === 1 &&
        hotspots.length === 6 &&
        hotspots.every(
          (hotspot) =>
            Number.parseFloat(getComputedStyle(hotspot).opacity) > 0 &&
            hotspot.getAttribute('data-projected-x') !== '0' &&
            hotspot.getAttribute('data-projected-y') !== '0'
        )
      )
    })
  } catch (error) {
    const diagnostics = await page.evaluate(() => ({
      compatibilityError: document.querySelector('[role="alert"]')?.textContent,
      canvasCount: document.querySelectorAll('canvas').length,
      hotspots: [...document.querySelectorAll('[data-planet-hotspot]')].map(
        (hotspot) => ({
          slug: hotspot.getAttribute('data-planet-hotspot'),
          opacity: getComputedStyle(hotspot).opacity,
          projectedX: hotspot.getAttribute('data-projected-x'),
          projectedY: hotspot.getAttribute('data-projected-y'),
        })
      ),
    }))
    throw new Error(`Orbit first frame timed out: ${JSON.stringify(diagnostics)}`, {
      cause: error,
    })
  }
}

async function waitForSpace(page) {
  await page.locator('[data-knowledge-space]').last().waitFor({ state: 'visible' })
}

async function resetTransitionEvidence(page) {
  await page.evaluate(() => {
    window.__atlasTransitionPhases = []
    window.__atlasTransitionSnapshots = []
    window.__atlasHandoffSeen = false
  })
}

async function assertTransitionEvidence(page, label) {
  const evidence = await page.evaluate(() => ({
    phases: window.__atlasTransitionPhases,
    snapshots: window.__atlasTransitionSnapshots,
    handoffSeen: window.__atlasHandoffSeen,
  }))
  assert.deepEqual(evidence.phases, ['charging', 'handoff'], `${label} phases`)
  assert.equal(evidence.handoffSeen, true, `${label} did not show handoff`)
  assert.ok(
    evidence.snapshots.every(
      (snapshot) =>
        snapshot.canvasCount === 0 && snapshot.orbitRuntimeActive === 'false'
    ),
    `${label} transition overlapped the Orbit canvas: ${JSON.stringify(evidence.snapshots)}`
  )
  return evidence
}

function assertNoGrowth(
  actual,
  baseline,
  label,
  { allowFrameworkTimeoutInitialization = false } = {}
) {
  assert.equal(actual.canvases, baseline.canvases, `${label} canvas count changed`)
  assert.equal(
    actual.listeners.connectedCanvasListeners,
    baseline.listeners.connectedCanvasListeners,
    `${label} connected canvas listeners changed`
  )
  assert.equal(
    actual.listeners.disconnectedCanvasListeners,
    0,
    `${label} retained listeners on a disconnected canvas`
  )
  for (const type of ['resize']) {
    assert.ok(
      (actual.listeners.windowListeners[type] ?? 0) <=
        (baseline.listeners.windowListeners[type] ?? 0),
      `${label} accumulated window ${type} listeners`
    )
  }
  for (const type of ['visibilitychange']) {
    assert.ok(
      (actual.listeners.documentListeners[type] ?? 0) <=
        (baseline.listeners.documentListeners[type] ?? 0),
      `${label} accumulated document ${type} listeners`
    )
  }
  assert.equal(
    actual.timers.atlasTransitionTimeouts,
    0,
    `${label} retained an Atlas transition timer`
  )
  const timerTypes = allowFrameworkTimeoutInitialization
    ? ['intervals', 'animationFrames']
    : ['timeouts', 'intervals', 'animationFrames']
  for (const timerType of timerTypes) {
    assert.ok(
      actual.timers[timerType] <= baseline.timers[timerType],
      `${label} accumulated ${timerType}: ${actual.timers[timerType]} > ${baseline.timers[timerType]}`
    )
  }
}

async function waitForTimerBaseline(
  page,
  baseline,
  label,
  { allowFrameworkTimeoutInitialization = false } = {}
) {
  const deadline = Date.now() + 2_000
  let actual = await readLifecycle(page)
  while (Date.now() < deadline) {
    if (
      actual.timers.atlasTransitionTimeouts === 0 &&
      (allowFrameworkTimeoutInitialization ||
        actual.timers.timeouts <= baseline.timers.timeouts) &&
      actual.timers.intervals <= baseline.timers.intervals &&
      actual.timers.animationFrames <= baseline.timers.animationFrames
    ) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 50))
    actual = await readLifecycle(page)
  }
  throw new Error(
    `${label} timers did not return to baseline within 2000ms: ${JSON.stringify({
      actual: actual.timers,
      baseline: baseline.timers,
    })}`
  )
}

async function launchFromOrbit(page, request) {
  await resetTransitionEvidence(page)
  if (request.mode === 'targeted') {
    await page
      .locator(`[data-planet-hotspot="${request.targetId}"]`)
      .click({ force: true })
    await page
      .locator(`[data-launch-target="${request.targetId}"]`)
      .waitFor({ state: 'visible' })
    await page.locator(`[data-launch-target="${request.targetId}"]`).click()
  } else {
    await page.locator('[data-enter-galaxy]').click()
  }

  await page
    .locator('[data-launch-transition="charging"]')
    .waitFor({ state: 'visible' })
  await page.waitForFunction(
    () =>
      document.querySelectorAll('canvas').length === 0 &&
      document
        .querySelector('[data-atlas-orbit]')
        ?.getAttribute('data-orbit-runtime-active') === 'false'
  )
  const chargingLifecycle = await readLifecycle(page)
  await page.waitForFunction(() => window.__atlasHandoffSeen === true)
  const handoffLifecycle = await readLifecycle(page)
  await waitForSpace(page)

  const transition = await assertTransitionEvidence(page, request.label)
  const currentUrl = new URL(page.url())
  assert.equal(currentUrl.pathname, '/knowledge/space')
  assert.equal(currentUrl.searchParams.get('v'), '1')
  assert.equal(currentUrl.searchParams.get('mode'), request.mode)
  assert.equal(
    currentUrl.searchParams.get('target'),
    request.mode === 'targeted' ? request.targetId : null
  )
  assert.equal(
    await page.locator('[data-knowledge-space]').getAttribute('data-launch-mode'),
    request.mode
  )
  const spaceLifecycle = await readLifecycle(page)
  assert.equal(spaceLifecycle.canvases, 0, `${request.label} retained a canvas`)
  assert.equal(
    spaceLifecycle.listeners.connectedCanvasListeners,
    0,
    `${request.label} retained connected canvas listeners`
  )
  assert.equal(
    spaceLifecycle.listeners.disconnectedCanvasListeners,
    0,
    `${request.label} retained detached canvas listeners`
  )
  assert.equal(
    spaceLifecycle.timers.animationFrames,
    0,
    `${request.label} retained an Orbit animation frame`
  )

  return {
    chargingLifecycle,
    handoffLifecycle,
    transition,
    spaceLifecycle,
    url: currentUrl.toString(),
  }
}

async function returnToOrbit(
  page,
  baseline,
  label,
  { allowFrameworkTimeoutInitialization = false } = {}
) {
  await page.getByRole('link', { name: 'Return to Orbit Hub' }).click()
  await waitForOrbitFirstFrame(page)
  assert.equal(new URL(page.url()).pathname, '/knowledge')
  await waitForTimerBaseline(page, baseline, `${label} return`, {
    allowFrameworkTimeoutInitialization,
  })
  const lifecycle = await readLifecycle(page)
  assertNoGrowth(lifecycle, baseline, `${label} return`, {
    allowFrameworkTimeoutInitialization,
  })
  return lifecycle
}

async function runDesktopAcceptance(browser, browserLogs) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'no-preference',
  })
  await installLifecycleLedger(context)
  const page = await context.newPage()
  const log = monitorBrowser(page, 'desktop-primary')
  browserLogs.push(log)
  await page.route('**/_vercel/insights/script.js', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'window.va = window.va || function () {};',
    })
  )

  try {
    const response = await page.goto(url('/knowledge'), {
      waitUntil: 'domcontentloaded',
    })
    assert.ok(response?.ok(), `/knowledge returned ${response?.status()}`)
    await waitForOrbitFirstFrame(page)
    const orbitBaseline = await readLifecycle(page)
    assert.equal(orbitBaseline.canvases, 1)
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'orbit-initial.png'),
      'Atlas Orbit Hub initial scene'
    )

    const cycles = []

    const explore = await launchFromOrbit(page, {
      mode: 'explore',
      label: 'Enter Galaxy',
    })
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'space-explore.png'),
      'Atlas explore Space shell'
    )
    const spaceBaseline = explore.spaceLifecycle
    const exploreReturnLifecycle = await returnToOrbit(
      page,
      orbitBaseline,
      'Enter Galaxy',
      { allowFrameworkTimeoutInitialization: true }
    )
    const orbitSteadyBaseline = exploreReturnLifecycle
    cycles.push({
      scenario: 'Enter Galaxy',
      ...explore,
      returnLifecycle: exploreReturnLifecycle,
    })

    const aiResearch = await launchFromOrbit(page, {
      mode: 'targeted',
      targetId: 'ai-research',
      label: 'AI Research targeted launch',
    })
    assertNoGrowth(
      aiResearch.spaceLifecycle,
      spaceBaseline,
      'AI Research Space route exit'
    )
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'space-ai-research.png'),
      'Atlas AI Research targeted Space shell'
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    await waitForSpace(page)
    assert.equal(
      await page.locator('[data-knowledge-space]').getAttribute('data-launch-target'),
      'ai-research'
    )
    assert.equal(
      await page.locator('[data-knowledge-space]').getAttribute('data-launch-autopilot'),
      'true'
    )
    const refreshedLifecycle = await readLifecycle(page)
    assert.equal(refreshedLifecycle.canvases, 0)
    cycles.push({
      scenario: 'AI Research targeted launch',
      ...aiResearch,
      refreshedLifecycle,
      returnLifecycle: await returnToOrbit(
        page,
        orbitSteadyBaseline,
        'AI Research targeted launch'
      ),
    })

    const rag = await launchFromOrbit(page, {
      mode: 'targeted',
      targetId: 'rag',
      label: 'RAG targeted launch',
    })
    assertNoGrowth(rag.spaceLifecycle, spaceBaseline, 'RAG Space route exit')
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'space-rag.png'),
      'Atlas RAG targeted Space shell'
    )
    cycles.push({
      scenario: 'RAG targeted launch',
      ...rag,
      returnLifecycle: await returnToOrbit(
        page,
        orbitSteadyBaseline,
        'RAG launch'
      ),
    })
    assert.equal(cycles.length, 3, 'Expected three complete Orbit/Space cycles')

    await page.goto(
      url('/knowledge/space?v=1&mode=targeted&target=missing'),
      { waitUntil: 'domcontentloaded' }
    )
    await waitForSpace(page)
    assert.equal(
      await page.locator('[data-knowledge-space]').getAttribute('data-launch-mode'),
      'explore'
    )
    assert.equal(
      await page.locator('[data-knowledge-space]').getAttribute('data-launch-target'),
      null
    )
    const invalidNotice = page.locator('[role="status"]').last()
    await invalidNotice.waitFor({ state: 'visible' })
    assert.match((await invalidNotice.textContent()) ?? '', /missing/)
    const invalidLifecycle = await readLifecycle(page)
    assertNoGrowth(invalidLifecycle, spaceBaseline, 'invalid-target recovery')
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'space-invalid-target.png'),
      'Atlas invalid-target recovery'
    )
    const invalidReturnLifecycle = await returnToOrbit(
      page,
      orbitSteadyBaseline,
      'invalid-target recovery'
    )

    assert.deepEqual(log.errors, [], `Desktop browser errors: ${JSON.stringify(log.errors)}`)
    return {
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'no-preference',
      orbitBaseline,
      spaceBaseline,
      cycles,
      invalidTarget: { lifecycle: invalidLifecycle, invalidReturnLifecycle },
      consoleErrorCount: log.errors.length,
    }
  } catch (error) {
    await page
      .screenshot({ path: path.join(outputDirectory, 'failure-desktop.png') })
      .catch(() => {})
    const diagnostics = await page
      .evaluate(() => ({
        url: location.href,
        canvasCount: document.querySelectorAll('canvas').length,
        text: document.body.innerText.slice(0, 4000),
        lifecycle: window.__atlasLifecycleLedger?.snapshot(),
      }))
      .catch(() => ({ unavailable: true }))
    await writeFile(
      path.join(outputDirectory, 'failure-desktop-diagnostics.json'),
      `${JSON.stringify({ diagnostics, errors: log.errors }, null, 2)}\n`,
      'utf8'
    )
    throw error
  } finally {
    await context.close()
  }
}

async function runReducedMotionAcceptance(browser, browserLogs) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  await installLifecycleLedger(context)
  const page = await context.newPage()
  const log = monitorBrowser(page, 'desktop-reduced-motion')
  browserLogs.push(log)
  await page.route('**/_vercel/insights/script.js', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: 'window.va = window.va || function () {};',
    })
  )

  try {
    await page.goto(url('/knowledge'), { waitUntil: 'domcontentloaded' })
    await waitForOrbitFirstFrame(page)
    assert.equal(
      await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
      true
    )
    const orbitLifecycle = await readLifecycle(page)
    assert.equal(orbitLifecycle.canvases, 1, 'Reduced motion replaced the 3D scene')
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'orbit-reduced-motion.png'),
      'Atlas Orbit Hub reduced motion'
    )

    await resetTransitionEvidence(page)
    await page.locator('[data-enter-galaxy]').click()
    const charging = page.locator('[data-launch-transition="charging"]')
    await charging.waitFor({ state: 'visible' })
    await page.waitForFunction(() => document.querySelectorAll('canvas').length === 0)
    const streakBackground = await page
      .locator('[data-launch-streaks]')
      .evaluate((element) => getComputedStyle(element).backgroundImage)
    assert.equal(streakBackground, 'none')
    await page.waitForFunction(() => window.__atlasHandoffSeen === true)
    await waitForSpace(page)
    const transition = await assertTransitionEvidence(page, 'Reduced-motion launch')
    const spaceLifecycle = await readLifecycle(page)
    assert.equal(spaceLifecycle.canvases, 0)
    assert.equal(spaceLifecycle.timers.animationFrames, 0)
    await capturePaintedScreenshot(
      page,
      path.join(outputDirectory, 'space-reduced-motion.png'),
      'Atlas Space shell reduced motion'
    )
    assert.deepEqual(log.errors, [], `Reduced-motion browser errors: ${JSON.stringify(log.errors)}`)
    return {
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'reduce',
      orbitLifecycle,
      transition,
      streakBackground,
      spaceLifecycle,
      consoleErrorCount: log.errors.length,
    }
  } finally {
    await context.close()
  }
}

async function pollServer(child, serverOutput) {
  const deadline = Date.now() + 45_000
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
  throw new Error(`Next server did not become ready within 45 seconds\n${serverOutput()}`)
}

async function stopServer(server) {
  if (!server || server.exitCode != null || server.signalCode != null) return true
  server.kill('SIGTERM')
  await Promise.race([
    new Promise((resolve) => server.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 5_000)),
  ])
  if (server.exitCode == null && server.signalCode == null) {
    server.kill('SIGKILL')
    await Promise.race([
      new Promise((resolve) => server.once('exit', resolve)),
      new Promise((resolve) => setTimeout(resolve, 2_000)),
    ])
  }
  return server.exitCode != null || server.signalCode != null
}

async function main() {
  await mkdir(outputDirectory, { recursive: true })
  let server
  let serverOutput = ''
  let browser
  let scenarioEvidence
  let browserClosed = false
  let serverStopped = false
  let status = 'passed'
  let failure
  const browserLogs = []

  if (!suppliedBaseUrl) {
    server = spawn(process.execPath, [resolveNextBin(), 'start', '-p', String(port)], {
      cwd: process.cwd(),
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const append = (chunk) => {
      serverOutput = `${serverOutput}${chunk}`.slice(-24_000)
    }
    server.stdout.on('data', append)
    server.stderr.on('data', append)
  }

  try {
    await pollServer(server, () => serverOutput)
    browser = await chromium.launch({
      headless: true,
      args: ['--use-angle=swiftshader'],
    })
    if (forceFailure) throw new Error('Forced Atlas seam failure after browser launch')
    scenarioEvidence = {
      browserName: 'Chromium',
      browserVersion: browser.version(),
      platform: process.platform,
      desktop: await runDesktopAcceptance(browser, browserLogs),
      reducedMotion: await runReducedMotionAcceptance(browser, browserLogs),
      localAnalyticsEndpointStubbed: true,
    }
    console.log('PASS Atlas Orbit-to-Space route seam: 3 cycles + reduced motion')
  } catch (error) {
    status = 'failed'
    failure = error
    throw error
  } finally {
    await writeFile(
      path.join(outputDirectory, 'browser-logs.json'),
      `${JSON.stringify(browserLogs, null, 2)}\n`,
      'utf8'
    )
    if (browser) {
      await browser.close()
      browserClosed = true
    }
    serverStopped = suppliedBaseUrl ? true : await stopServer(server)
    const evidence = {
      version: 2,
      status,
      baseUrl,
      forcedFailure: forceFailure,
      scenarioEvidence,
      cleanup: {
        browserClosed,
        serverOwned: !suppliedBaseUrl,
        serverStopped,
      },
      failure: failure instanceof Error ? failure.message : undefined,
      serverOutput,
    }
    const evidenceName = forceFailure
      ? 'failure-cleanup-evidence.json'
      : 'atlas-space-seam-evidence.json'
    await writeFile(
      path.join(outputDirectory, evidenceName),
      `${JSON.stringify(evidence, null, 2)}\n`,
      'utf8'
    )
    if (!browserClosed || !serverStopped) {
      throw new Error(
        `Atlas seam cleanup failed: browserClosed=${browserClosed} serverStopped=${serverStopped}`
      )
    }
    console.log(`PASS cleanup browserClosed=${browserClosed} serverStopped=${serverStopped}`)
  }
}

main().catch((error) => {
  console.error(error.stack ?? error)
  process.exitCode = 1
})

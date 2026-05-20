import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

import { chromium } from 'playwright'

const DEFAULT_PORT = Number(process.env.PORT || 3000)
const LANGUAGE_COOKIE = 'evan-site-language'

function parseArgs(argv) {
  const options = {
    baseUrl: process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${DEFAULT_PORT}`,
    outDir: process.env.PLAYWRIGHT_OUTPUT_DIR || 'output/playwright',
    lang: process.env.PLAYWRIGHT_LANG || 'zh',
    port: DEFAULT_PORT,
    startServer: true,
  }

  const positional = []

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }

    const [rawName, inlineValue] = arg.slice(2).split('=', 2)
    const nextValue = inlineValue ?? argv[index + 1]

    if (inlineValue === undefined && nextValue && !nextValue.startsWith('--')) {
      index += 1
    }

    switch (rawName) {
      case 'base-url':
        options.baseUrl = nextValue
        break
      case 'out-dir':
        options.outDir = nextValue
        break
      case 'lang':
        options.lang = nextValue
        break
      case 'path':
        options.pagePath = nextValue
        break
      case 'slug':
        options.pagePath = `/blog/${nextValue}`
        break
      case 'port':
        options.port = Number(nextValue)
        options.baseUrl = `http://127.0.0.1:${options.port}`
        break
      case 'no-server':
        options.startServer = false
        index -= inlineValue === undefined && nextValue && !nextValue.startsWith('--') ? 1 : 0
        break
      default:
        throw new Error(`Unknown argument: --${rawName}`)
    }
  }

  options.pagePath = options.pagePath || positional[0] || '/blog'

  return options
}

function buildTargetUrl(baseUrl, pagePath) {
  if (/^https?:\/\//i.test(pagePath)) {
    return pagePath
  }

  const base = new URL(baseUrl)
  return new URL(pagePath.startsWith('/') ? pagePath : `/${pagePath}`, base).toString()
}

function targetName(targetUrl) {
  const url = new URL(targetUrl)
  const base = url.pathname.replace(/^\/+|\/+$/g, '') || 'home'
  const suffix = url.searchParams.toString()
    ? `-${url.searchParams.toString().replace(/[^a-z0-9]+/gi, '-')}`
    : ''

  return `${base}${suffix}`.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()
}

async function isReachable(url) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 1200)

  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
    })

    return response.ok || response.status < 500
  } catch {
    return false
  } finally {
    clearTimeout(timeout)
  }
}

async function waitForServer(baseUrl, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    if (await isReachable(baseUrl)) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  throw new Error(`Timed out waiting for ${baseUrl}`)
}

function startNextServer(port) {
  const nextCli = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next')
  const child = spawn(process.execPath, [nextCli, 'dev', '-p', String(port)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(port),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })

  child.stdout.on('data', (data) => {
    process.stdout.write(`[next] ${data}`)
  })
  child.stderr.on('data', (data) => {
    process.stderr.write(`[next] ${data}`)
  })

  return child
}

async function evaluatePage(page) {
  await page.waitForFunction(
    () => Array.from(document.images).every((image) => image.complete),
    null,
    { timeout: 20_000 }
  ).catch(() => undefined)

  return page.evaluate(() => {
    const images = Array.from(document.images).map((image) => {
      const rect = image.getBoundingClientRect()

      return {
        src: image.currentSrc || image.src,
        alt: image.getAttribute('alt') || '',
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
        width: rect.width,
        height: rect.height,
        visible: rect.width > 0 && rect.height > 0,
      }
    })
    const cover = document.querySelector('.blog-cover-image')
    const coverRect = cover?.getBoundingClientRect()
    const naturalAspect =
      cover?.naturalWidth && cover?.naturalHeight
        ? cover.naturalWidth / cover.naturalHeight
        : null
    const renderedAspect =
      coverRect?.width && coverRect?.height ? coverRect.width / coverRect.height : null
    const coverAspectDelta =
      naturalAspect && renderedAspect
        ? Math.abs(renderedAspect / naturalAspect - 1)
        : null

    return {
      title: document.title,
      h1Count: document.querySelectorAll('h1').length,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      images,
      cover: cover
        ? {
            src: cover.currentSrc || cover.src,
            naturalWidth: cover.naturalWidth,
            naturalHeight: cover.naturalHeight,
            width: coverRect?.width || 0,
            height: coverRect?.height || 0,
            aspectDelta: coverAspectDelta,
          }
        : null,
    }
  })
}

function validatePage(report) {
  const errors = []
  const warnings = []

  if (report.h1Count !== 1) {
    errors.push(`Expected exactly one H1, found ${report.h1Count}.`)
  }

  const missingAlt = report.images.filter((image) => !image.alt.trim())
  if (missingAlt.length > 0) {
    errors.push(`${missingAlt.length} image(s) are missing alt text.`)
  }

  const brokenImages = report.images.filter(
    (image) => image.visible && (!image.naturalWidth || !image.naturalHeight)
  )
  if (brokenImages.length > 0) {
    errors.push(`${brokenImages.length} visible image(s) failed to load.`)
  }

  if (report.scrollWidth > report.clientWidth + 2) {
    errors.push(`Page has horizontal overflow: ${report.scrollWidth}px > ${report.clientWidth}px.`)
  }

  if (report.cover) {
    if (!report.cover.naturalWidth || !report.cover.naturalHeight) {
      errors.push('Cover image failed to load.')
    }

    if (!report.cover.width || !report.cover.height) {
      errors.push('Cover image is not visible on the page.')
    }

    if (report.cover.aspectDelta !== null && report.cover.aspectDelta > 0.02) {
      errors.push(
        `Cover image rendered aspect ratio differs from source by ${Math.round(
          report.cover.aspectDelta * 100
        )}%; it may be cropped or stretched.`
      )
    }
  } else {
    warnings.push('No .blog-cover-image element was found.')
  }

  return { passed: errors.length === 0, errors, warnings }
}

async function captureViewport(browser, targetUrl, outDir, name, viewport, lang) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: lang === 'zh' ? 'zh-CN' : 'en-US',
  })

  await context.addCookies([
    {
      name: LANGUAGE_COOKIE,
      value: lang,
      url: new URL(targetUrl).origin,
    },
  ])

  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []

  page.on('console', (message) => {
    if (message.type() === 'error') {
      const text = message.text()

      if (!text.includes('/_next/webpack-hmr')) {
        consoleErrors.push(text)
      }
    }
  })
  page.on('pageerror', (error) => {
    pageErrors.push(error.message)
  })

  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45_000 })
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined)

  const report = await evaluatePage(page)
  const screenshotPath = path.join(outDir, `${name}-${viewport.name}.png`)

  await page.screenshot({ path: screenshotPath, fullPage: true })
  await context.close()

  return {
    viewport: viewport.name,
    screenshotPath,
    consoleErrors,
    pageErrors,
    ...report,
    validation: validatePage(report),
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const targetUrl = buildTargetUrl(options.baseUrl, options.pagePath)
  const name = targetName(targetUrl)
  const outDir = path.resolve(process.cwd(), options.outDir, name)
  const serverWasRunning = await isReachable(options.baseUrl)
  let server = null

  fs.mkdirSync(outDir, { recursive: true })

  if (!serverWasRunning) {
    if (!options.startServer) {
      throw new Error(`${options.baseUrl} is not reachable and --no-server was supplied.`)
    }

    server = startNextServer(options.port)
    await waitForServer(options.baseUrl)
  }

  const browser = await chromium.launch({ headless: true })

  try {
    const viewports = [
      { name: 'desktop', width: 1440, height: 1100 },
      { name: 'mobile', width: 390, height: 844 },
    ]
    const reports = []

    for (const viewport of viewports) {
      reports.push(await captureViewport(browser, targetUrl, outDir, name, viewport, options.lang))
    }

    const report = {
      targetUrl,
      language: options.lang,
      capturedAt: new Date().toISOString(),
      reports,
    }
    const reportPath = path.join(outDir, `${name}-report.json`)

    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`)

    const errors = reports.flatMap((item) => [
      ...item.validation.errors.map((message) => `${item.viewport}: ${message}`),
      ...item.pageErrors.map((message) => `${item.viewport}: page error: ${message}`),
    ])
    const warnings = reports.flatMap((item) => [
      ...item.validation.warnings.map((message) => `${item.viewport}: ${message}`),
      ...item.consoleErrors.map((message) => `${item.viewport}: console error: ${message}`),
    ])

    console.log(JSON.stringify({ targetUrl, outDir, reportPath, errors, warnings }, null, 2))

    if (errors.length > 0) {
      process.exitCode = 1
    }
  } finally {
    await browser.close()

    if (server && !server.killed) {
      server.kill()
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

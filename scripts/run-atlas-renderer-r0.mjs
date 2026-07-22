import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from 'node:fs/promises'
import { createServer } from 'node:net'
import path from 'node:path'
import process from 'node:process'
import { parseArgs } from 'node:util'

import { chromium } from 'playwright'

import {
  allCapabilitiesConfirmed,
  createEmptyR0Report,
} from '../spikes/atlas-renderer-decision/src/r0/capabilityTypes.ts'

const { values } = parseArgs({
  options: {
    port: { type: 'string', default: '4317' },
    'inject-failure': { type: 'string' },
  },
})

const port = Number.parseInt(values.port, 10)
if (!Number.isSafeInteger(port) || port < 1 || port > 65_535) {
  throw new Error('atlas-r0-port-invalid')
}

const injectedFailure = values['inject-failure'] ?? ''
const root = process.cwd()
const spikeRoot = path.join(root, 'spikes', 'atlas-renderer-decision')
const outputRoot = path.join(
  root,
  'docs',
  'atlas-deep-space',
  'evidence',
  'renderer-decision',
  'raw',
  'gate-r0',
)
const docsRoot = path.join(
  root,
  'docs',
  'atlas-deep-space',
  'evidence',
  'renderer-decision',
)
const reportPath = path.join(docsRoot, 'gate-r0-capabilities.json')
const schemaPath = path.join(
  docsRoot,
  'gate-r0-capabilities.schema.json',
)
const browserEvidencePath = path.join(outputRoot, 'browser-evidence.json')
const requestLedgerPath = path.join(outputRoot, 'request-ledger.json')
const publicApiEvidencePath = path.join(outputRoot, 'public-api-evidence.json')
const manifestPath = path.join(outputRoot, 'evidence-manifest.json')
const reportHashPath = path.join(outputRoot, 'gate-r0-capabilities.sha256')
const baseUrl = `http://127.0.0.1:${port}`
const expectedSparkSourceAggregate =
  '81aebc790ecb4d52ac7b2ac45a1e0112059c4576762737e448253b6106dad330'
const expectedCargoLockSha256 =
  '2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9'
const requiredScenarios = [
  'camera-rotation',
  'target-selection',
  'velocity-corridor',
  'retarget',
  'cancel-and-reinitialize',
]

const json = (value) => `${JSON.stringify(value, null, 2)}\n`
const sha256 = (value) =>
  createHash('sha256').update(value).digest('hex')

async function sha256File(filePath) {
  return sha256(await readFile(filePath))
}

async function writeJson(filePath, value) {
  const body = json(value)
  await writeFile(filePath, body, 'utf8')
  return sha256(body)
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name)
      return entry.isDirectory() ? listFiles(entryPath) : [entryPath]
    }),
  )
  return nested.flat()
}

async function sparkSourceAggregate() {
  const sourceRoot = path.join(spikeRoot, '.spark-build')
  const targetRoot = `${path.join(sourceRoot, 'rust', 'target')}${path.sep}`
  const firstRepeatAsset = path.join(
    sourceRoot,
    'probe-source-lod-first.rad',
  )
  const files = (await listFiles(sourceRoot))
    .filter(
      (filePath) =>
        !filePath.startsWith(targetRoot) && filePath !== firstRepeatAsset,
    )
    .sort()

  const records = []
  for (const filePath of files) {
    const info = await stat(filePath)
    const relative = filePath
      .slice(sourceRoot.length)
      .split(path.sep)
      .join('/')
    records.push(
      `${relative}|${info.size}|${await sha256File(filePath)}`,
    )
  }
  return {
    fileCount: records.length,
    sha256: sha256(records.join('\n')),
  }
}

async function auditPublicApi() {
  const packageRoot = path.join(
    spikeRoot,
    'node_modules',
    '@sparkjsdev',
    'spark',
  )
  const files = {
    package: path.join(packageRoot, 'package.json'),
    index: path.join(packageRoot, 'dist', 'types', 'index.d.ts'),
    renderer: path.join(
      packageRoot,
      'dist',
      'types',
      'SparkRenderer.d.ts',
    ),
    mesh: path.join(packageRoot, 'dist', 'types', 'SplatMesh.d.ts'),
    pager: path.join(packageRoot, 'dist', 'types', 'SplatPager.d.ts'),
    rendererDocs: path.join(
      spikeRoot,
      '.spark-build',
      'docs',
      'docs',
      'spark-renderer.md',
    ),
    lodDocs: path.join(
      spikeRoot,
      '.spark-build',
      'docs',
      'docs',
      'lod-getting-started.md',
    ),
    probeSource: path.join(
      spikeRoot,
      'src',
      'r0',
      'SparkCapabilityProbe.ts',
    ),
  }
  const contents = Object.fromEntries(
    await Promise.all(
      Object.entries(files).map(async ([name, filePath]) => [
        name,
        await readFile(filePath, 'utf8'),
      ]),
    ),
  )
  const packageJson = JSON.parse(contents.package)
  const publicSurface = [
    contents.index,
    contents.renderer,
    contents.mesh,
    contents.pager,
  ].join('\n')
  const documentedSurface = [
    contents.rendererDocs,
    contents.lodDocs,
  ].join('\n')
  const forbiddenPatterns = [
    { id: 'underscore-field', pattern: /\._/ },
    {
      id: 'computed-field',
      pattern: /(?:\w|\))\[['"][^'"]+['"]\]/,
    },
    { id: 'prototype-patch', pattern: /prototype\[/ },
    { id: 'monkey-patch', pattern: /monkeyPatch/ },
    {
      id: 'property-reflection',
      pattern: /Object\.getOwnProperty/,
    },
  ]
  const forbiddenMatches = forbiddenPatterns
    .filter(({ pattern }) => pattern.test(contents.probeSource))
    .map(({ id }) => id)
  const sourceAggregate = await sparkSourceAggregate()
  const cargoLockPath = path.join(
    spikeRoot,
    '.spark-build',
    'rust',
    'Cargo.lock',
  )
  const cargoLockSha256 = await sha256File(cargoLockPath)

  return {
    version: 1,
    spark: {
      packageVersion: packageJson.version,
      officialTag: 'v2.1.0',
      officialCommit: 'f22236f95fdd8078f0c12e3aab479523d401daf6',
      cargoLockSha256,
      sourceAggregate,
      sourceAggregateExpected: expectedSparkSourceAggregate,
    },
    files: Object.fromEntries(
      await Promise.all(
        Object.entries(files).map(async ([name, filePath]) => [
          name,
          {
            path: path.relative(root, filePath).split(path.sep).join('/'),
            sha256: await sha256File(filePath),
          },
        ]),
      ),
    ),
    exports: {
      SparkRenderer:
        /export \{ SparkRenderer/.test(contents.index),
      SplatMesh: /export \{ SplatMesh/.test(contents.index),
      SplatPager:
        /export \* from '\.\/SplatPager'/.test(contents.index),
    },
    documentedControls: {
      foveation:
        /coneFov0/.test(documentedSurface) &&
        /coneFoveate/.test(documentedSurface),
      globalBudget: /maxPagedSplats/.test(documentedSurface),
      pagedRad:
        /paged:\s*true/.test(documentedSurface) &&
        /\.rad/.test(documentedSurface),
    },
    formalMethods: {
      rendererUpdate:
        /update\(\{ scene, camera/.test(contents.renderer),
      rendererDispose: /dispose\(\): void/.test(contents.renderer),
      meshDispose: /dispose\(\): void/.test(contents.mesh),
      pagerDispose: /dispose\(\): void/.test(contents.pager),
    },
    atlasDirectedApis: {
      targetHeaderPrefetch:
        /\btargetHeaderPrefetch\b/.test(publicSurface),
      targetRootPrefetch:
        /\btargetRootPrefetch\b/.test(publicSurface),
      velocityCorridorPrefetch:
        /\bvelocityCorridorPrefetch\b/.test(publicSurface),
      requestReprioritization:
        /\breprioritize(Request|Page|Chunk)\b/.test(publicSurface),
      requestCancellation:
        /\bcancel(Request|Page|Chunk)\b/.test(publicSurface),
      exactPageTelemetry:
        /\b(get|on)(Requested|Decoded|Resident|Evicted)Pages?\b/.test(
          publicSurface,
        ),
    },
    forbiddenMatches,
    publicApiOnly:
      forbiddenMatches.length === 0 &&
      packageJson.version === '2.1.0',
    sparkSourceUnmodified:
      sourceAggregate.sha256 === expectedSparkSourceAggregate &&
      cargoLockSha256 === expectedCargoLockSha256,
  }
}

function monitorErrors(page) {
  const pageErrors = []
  const consoleErrors = []
  const responseErrors = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text())
    }
  })
  page.on('response', (response) => {
    if (response.status() >= 400) {
      responseErrors.push(`${response.status()} ${response.url()}`)
    }
  })
  return { pageErrors, consoleErrors, responseErrors }
}

async function cdpListenerCount(session, expression) {
  const evaluated = await session.send('Runtime.evaluate', {
    expression,
    objectGroup: 'atlas-r0-listeners',
    returnByValue: false,
  })
  if (!evaluated.result.objectId) return 0
  const listeners = await session.send('DOMDebugger.getEventListeners', {
    objectId: evaluated.result.objectId,
  })
  return listeners.listeners.length
}

async function lifecycleSnapshot(page, session, label) {
  const dom = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    probeCanvases: document.querySelectorAll(
      'canvas[data-atlas-r0-canvas]',
    ).length,
  }))
  return {
    label,
    ...dom,
    workers: page.workers().length,
    windowListeners: await cdpListenerCount(session, 'window'),
    documentListeners: await cdpListenerCount(session, 'document'),
  }
}

async function disconnectedCanvasListenerCount(session) {
  return cdpListenerCount(session, 'window.__atlasR0DisposedCanvas')
}

async function openHarness(page) {
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(
    () =>
      Boolean(
        window.__atlasR0Probe &&
          document.querySelector('[data-atlas-r0-harness="ready"]'),
      ),
    undefined,
    { timeout: 30_000 },
  )
}

async function runBrowserProbe(browser) {
  const context = await browser.newContext({
    viewport: { width: 800, height: 500 },
  })
  const page = await context.newPage()
  const errors = monitorErrors(page)
  const session = await context.newCDPSession(page)
  const lifecycle = []

  lifecycle.push(
    await lifecycleSnapshot(page, session, 'browser-baseline'),
  )
  await fetch(`${baseUrl}/__atlas-spike/r0/reset`, {
    method: 'POST',
  })

  await openHarness(page)
  const initial = await page.evaluate(() =>
    window.__atlasR0Probe.runInitial(),
  )
  const initialDisposedCanvasListeners =
    await disconnectedCanvasListenerCount(session)
  lifecycle.push(
    await lifecycleSnapshot(page, session, 'initial-after-dispose'),
  )
  await page.evaluate(() => {
    window.__atlasR0DisposedCanvas = undefined
  })

  await page.goto('about:blank')
  await page.waitForTimeout(500)
  lifecycle.push(
    await lifecycleSnapshot(page, session, 'initial-route-exit'),
  )

  await openHarness(page)
  const reinitialization = await page.evaluate(() =>
    window.__atlasR0Probe.runReinitialization(),
  )
  const reinitializedDisposedCanvasListeners =
    await disconnectedCanvasListenerCount(session)
  lifecycle.push(
    await lifecycleSnapshot(
      page,
      session,
      'reinitialization-after-dispose',
    ),
  )
  await page.evaluate(() => {
    window.__atlasR0DisposedCanvas = undefined
  })

  await page.goto('about:blank')
  await page.waitForTimeout(500)
  lifecycle.push(
    await lifecycleSnapshot(page, session, 'final-route-exit'),
  )

  await session.send('Runtime.releaseObjectGroup', {
    objectGroup: 'atlas-r0-listeners',
  })
  await context.close()

  return {
    version: 1,
    baseUrl,
    requiredScenarios,
    initial,
    reinitialization,
    lifecycle,
    disconnectedCanvasListeners: {
      initial: initialDisposedCanvasListeners,
      reinitialization: reinitializedDisposedCanvasListeners,
    },
    errors,
  }
}

function startServer() {
  const viteBin = path.join(
    spikeRoot,
    'node_modules',
    'vite',
    'bin',
    'vite.js',
  )
  const child = spawn(
    process.execPath,
    [
      viteBin,
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '--strictPort',
    ],
    {
      cwd: spikeRoot,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  let output = ''
  const append = (chunk) => {
    output = `${output}${chunk}`.slice(-24_000)
  }
  child.stdout.on('data', append)
  child.stderr.on('data', append)
  return { child, output: () => output }
}

async function waitForServer(server) {
  for (let attempt = 0; attempt < 180; attempt += 1) {
    if (server.child.exitCode !== null) {
      throw new Error(
        `atlas-r0-server-exited-${server.child.exitCode}\n${server.output()}`,
      )
    }
    try {
      const response = await fetch(`${baseUrl}/__atlas-spike/health`, {
        cache: 'no-store',
      })
      if (response.ok) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`atlas-r0-server-timeout\n${server.output()}`)
}

async function stopServer(server) {
  if (
    !server?.child ||
    server.child.exitCode !== null ||
    server.child.signalCode !== null
  ) {
    return true
  }
  server.child.kill('SIGTERM')
  await Promise.race([
    new Promise((resolve) => server.child.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 5_000)),
  ])
  if (
    server.child.exitCode === null &&
    server.child.signalCode === null
  ) {
    server.child.kill('SIGKILL')
    await Promise.race([
      new Promise((resolve) => server.child.once('exit', resolve)),
      new Promise((resolve) => setTimeout(resolve, 2_000)),
    ])
  }
  return (
    server.child.exitCode !== null || server.child.signalCode !== null
  )
}

async function isPortReleased() {
  return new Promise((resolve) => {
    const probe = createServer()
    probe.once('error', () => resolve(false))
    probe.listen(port, '127.0.0.1', () => {
      probe.close(() => resolve(true))
    })
  })
}

const unsupported = (reason, evidenceRefs) => ({
  status: 'unsupported',
  reason,
  evidenceRefs,
  basis: ['public-api'],
})

function setStaticCapabilityEvidence(report) {
  const noAtlasTargetInvocation =
    'Spark 2.1.0 exposes automatic camera-driven LoD, but no documented or formally exported Atlas target invocation.'
  report.capabilities.targetHeaderPrefetch = unsupported(
    `${noAtlasTargetInvocation} Header prefetch cannot be requested by semantic target ID.`,
    [
      'public-api-evidence:atlasDirectedApis.targetHeaderPrefetch',
      'scenario:target-selection',
    ],
  )
  report.capabilities.targetRootPrefetch = unsupported(
    `${noAtlasTargetInvocation} Root-page prefetch cannot be requested by semantic target ID.`,
    [
      'public-api-evidence:atlasDirectedApis.targetRootPrefetch',
      'scenario:target-selection',
    ],
  )
  report.capabilities.velocityCorridorPrefetch = unsupported(
    'No documented or formally exported API accepts velocity, direction, and ETA as a prefetch corridor.',
    [
      'public-api-evidence:atlasDirectedApis.velocityCorridorPrefetch',
      'scenario:velocity-corridor',
    ],
  )
  report.capabilities.requestReprioritization = unsupported(
    'No documented or formally exported method reprioritizes queued page requests from an Atlas retarget event.',
    [
      'public-api-evidence:atlasDirectedApis.requestReprioritization',
      'scenario:retarget',
    ],
  )
  report.capabilities.requestCancellation = unsupported(
    'No documented or formally exported method cancels stale Spark page requests under the Atlas 500 ms and 1 MiB contract.',
    [
      'public-api-evidence:atlasDirectedApis.requestCancellation',
      'scenario:cancel-and-reinitialize',
    ],
  )

  const telemetryReason =
    'Spark 2.1.0 has no documented exact page telemetry method or event. Mutable queues are not treated as a telemetry contract, and byte totals are not used as estimates.'
  report.capabilities.requestedPageTelemetry = unsupported(
    telemetryReason,
    [
      'public-api-evidence:atlasDirectedApis.exactPageTelemetry',
      'request-ledger:observable-network-only',
    ],
  )
  report.capabilities.decodedPageTelemetry = unsupported(
    telemetryReason,
    ['public-api-evidence:atlasDirectedApis.exactPageTelemetry'],
  )
  report.capabilities.residentPageTelemetry = unsupported(
    telemetryReason,
    ['public-api-evidence:atlasDirectedApis.exactPageTelemetry'],
  )
  report.capabilities.evictedPageTelemetry = unsupported(
    telemetryReason,
    ['public-api-evidence:atlasDirectedApis.exactPageTelemetry'],
  )
}

async function main() {
  await mkdir(outputRoot, { recursive: true })
  await mkdir(docsRoot, { recursive: true })

  const report = createEmptyR0Report()
  const publicApiEvidence = await auditPublicApi()
  const publicApiEvidenceSha256 = await writeJson(
    publicApiEvidencePath,
    publicApiEvidence,
  )
  let browser
  let server
  let browserEvidence
  let requestLedger = { version: 1, requests: [] }
  let browserClosed = false
  let serverStopped = false
  let portReleased = false
  let failure

  try {
    server = startServer()
    await waitForServer(server)
    browser = await chromium.launch({
      headless: true,
      args: ['--use-angle=swiftshader'],
    })
    if (injectedFailure === 'after-browser') {
      throw new Error('atlas-r0-injected-failure-after-browser')
    }
    browserEvidence = await runBrowserProbe(browser)
    const ledgerResponse = await fetch(
      `${baseUrl}/__atlas-spike/r0/requests`,
      { cache: 'no-store' },
    )
    if (!ledgerResponse.ok) {
      throw new Error(`atlas-r0-ledger-read-${ledgerResponse.status}`)
    }
    requestLedger = {
      version: 1,
      requests: (await ledgerResponse.json()).requests,
    }
  } catch (error) {
    failure = error
  } finally {
    if (browser) {
      await browser.close()
      browserClosed = true
    }
    serverStopped = await stopServer(server)
    portReleased = await isPortReleased()
  }

  const finalLifecycle = browserEvidence?.lifecycle?.at(-1)
  const failedBeforePageCreation =
    injectedFailure === 'after-browser' && !browserEvidence
  const requestsAtBaseline = requestLedger.requests.every(
    (request) => request.closedAt !== null,
  )
  const workersAtBaseline =
    finalLifecycle?.workers === 0 || failedBeforePageCreation
  const canvasesAtBaseline =
    failedBeforePageCreation ||
    (finalLifecycle?.canvases === 0 &&
      finalLifecycle?.probeCanvases === 0 &&
      browserEvidence?.disconnectedCanvasListeners?.initial === 0 &&
      browserEvidence?.disconnectedCanvasListeners?.reinitialization === 0)

  browserEvidence = {
    ...(browserEvidence ?? {
      version: 1,
      baseUrl,
      requiredScenarios,
      lifecycle: [],
      errors: {
        pageErrors: [],
        consoleErrors: [],
        responseErrors: [],
      },
    }),
    injectedFailure,
    cleanup: {
      browserClosed,
      serverStopped,
      workersAtBaseline,
      requestsAtBaseline,
      canvasesAtBaseline,
      portReleased,
    },
    failure: failure instanceof Error ? failure.message : null,
  }

  const requestLedgerSha256 = await writeJson(
    requestLedgerPath,
    requestLedger,
  )
  const browserEvidenceSha256 = await writeJson(
    browserEvidencePath,
    browserEvidence,
  )

  report.requestLedgerSha256 = requestLedgerSha256
  report.browserEvidenceSha256 = browserEvidenceSha256
  report.integrity.publicApiOnly = publicApiEvidence.publicApiOnly
  report.integrity.sparkSourceUnmodified =
    publicApiEvidence.sparkSourceUnmodified
  report.cleanup = {
    browserClosed,
    serverStopped,
    workersAtBaseline,
    requestsAtBaseline,
    canvasesAtBaseline,
    portReleased,
  }
  setStaticCapabilityEvidence(report)

  if (browserEvidence.initial?.capabilities) {
    Object.assign(
      report.capabilities,
      browserEvidence.initial.capabilities,
    )
  }
  if (browserEvidence.reinitialization?.capability) {
    report.capabilities.reinitialization =
      browserEvidence.reinitialization.capability
  }

  const scenariosComplete = requiredScenarios.every((scenario) =>
    browserEvidence.initial?.scenarios?.includes(scenario),
  )
  const errors = browserEvidence.errors ?? {}
  const browserClean =
    (errors.pageErrors?.length ?? 0) === 0 &&
    (errors.consoleErrors?.length ?? 0) === 0 &&
    (errors.responseErrors?.length ?? 0) === 0
  const cleanupComplete = Object.values(report.cleanup).every(Boolean)
  const integrityComplete =
    report.integrity.publicApiOnly &&
    report.integrity.sparkSourceUnmodified &&
    report.integrity.inferredTelemetryUsed === false

  report.allRequiredCapabilitiesConfirmed = allCapabilitiesConfirmed(
    report.capabilities,
  )
  report.status =
    !failure &&
    scenariosComplete &&
    browserClean &&
    cleanupComplete &&
    integrityComplete
      ? 'evaluated'
      : 'blocked'

  const reportSha256 = await writeJson(reportPath, report)
  await writeFile(reportHashPath, `${reportSha256}\n`, 'utf8')
  const schemaSha256 = await sha256File(schemaPath)
  const manifest = {
    version: 1,
    status: report.status,
    paths: {
      report: path.relative(root, reportPath).split(path.sep).join('/'),
      schema: path.relative(root, schemaPath).split(path.sep).join('/'),
      requestLedger: path
        .relative(root, requestLedgerPath)
        .split(path.sep)
        .join('/'),
      browserEvidence: path
        .relative(root, browserEvidencePath)
        .split(path.sep)
        .join('/'),
      publicApiEvidence: path
        .relative(root, publicApiEvidencePath)
        .split(path.sep)
        .join('/'),
    },
    hashes: {
      reportSha256,
      schemaSha256,
      requestLedgerSha256,
      browserEvidenceSha256,
      publicApiEvidenceSha256,
    },
    cleanup: report.cleanup,
  }
  await writeJson(manifestPath, manifest)

  console.log(
    json({
      status: report.status,
      reportPath,
      reportSha256,
      requestLedgerPath,
      browserEvidencePath,
      publicApiEvidencePath,
      capabilityStatuses: Object.fromEntries(
        Object.entries(report.capabilities).map(([name, evidence]) => [
          name,
          evidence.status,
        ]),
      ),
      cleanup: report.cleanup,
      failure: failure instanceof Error ? failure.message : null,
    }),
  )

  if (report.status !== 'evaluated') {
    process.exitCode = 1
  }
}

await main()

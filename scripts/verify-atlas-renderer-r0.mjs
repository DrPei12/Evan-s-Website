import { createHash } from 'node:crypto'
import {
  readFile,
  readdir,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

import {
  REQUIRED_R0_CAPABILITIES,
  allCapabilitiesConfirmed,
} from '../spikes/atlas-renderer-decision/src/r0/capabilityTypes.ts'
import {
  requiresPredecisionIsolationForGateR0,
} from '../spikes/atlas-renderer-decision/src/contracts/productionIsolation.ts'
import { validateSurfaceProductScope } from '../spikes/atlas-renderer-decision/src/contracts/surfaceProductScope.ts'

const root = process.cwd()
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
const manifestPath = path.join(outputRoot, 'evidence-manifest.json')
const reportHashPath = path.join(outputRoot, 'gate-r0-capabilities.sha256')
const shaPattern = /^[a-f0-9]{64}$/
const supportedCandidates = new Set([
  'unified-webgl2-spark',
  'split-webgpu-space-webgl2-spark-surface',
])
const requiredScenarios = [
  'camera-rotation',
  'target-selection',
  'velocity-corridor',
  'retarget',
  'cancel-and-reinitialize',
]

const sha256 = (value) =>
  createHash('sha256').update(value).digest('hex')
const json = (value) => `${JSON.stringify(value, null, 2)}\n`

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'))
}

async function sha256File(filePath) {
  return sha256(await readFile(filePath))
}

function resolveSchemaRef(rootSchema, reference) {
  if (!reference.startsWith('#/')) {
    throw new Error(`schema-reference-unsupported:${reference}`)
  }
  return reference
    .slice(2)
    .split('/')
    .reduce((value, key) => value[key], rootSchema)
}

function valueType(value) {
  if (Array.isArray(value)) return 'array'
  if (value === null) return 'null'
  if (Number.isInteger(value)) return 'integer'
  return typeof value
}

function validateSchema(value, schema, rootSchema, location = '$') {
  if (schema.$ref) {
    return validateSchema(
      value,
      resolveSchemaRef(rootSchema, schema.$ref),
      rootSchema,
      location,
    )
  }
  if ('const' in schema && JSON.stringify(value) !== JSON.stringify(schema.const)) {
    throw new Error(`${location}:const`)
  }
  if (
    schema.enum &&
    !schema.enum.some(
      (candidate) => JSON.stringify(candidate) === JSON.stringify(value),
    )
  ) {
    throw new Error(`${location}:enum`)
  }
  if (schema.type) {
    const actual = valueType(value)
    const matches =
      schema.type === actual ||
      (schema.type === 'number' &&
        (actual === 'number' || actual === 'integer'))
    if (!matches) throw new Error(`${location}:type-${actual}`)
  }
  if (typeof value === 'string') {
    if (schema.minLength && value.length < schema.minLength) {
      throw new Error(`${location}:minLength`)
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      throw new Error(`${location}:pattern`)
    }
  }
  if (Array.isArray(value)) {
    if (schema.minItems && value.length < schema.minItems) {
      throw new Error(`${location}:minItems`)
    }
    if (
      schema.uniqueItems &&
      new Set(value.map((item) => JSON.stringify(item))).size !==
        value.length
    ) {
      throw new Error(`${location}:uniqueItems`)
    }
    if (schema.items) {
      value.forEach((item, index) =>
        validateSchema(
          item,
          schema.items,
          rootSchema,
          `${location}[${index}]`,
        ),
      )
    }
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const required of schema.required ?? []) {
      if (!(required in value)) {
        throw new Error(`${location}:missing-${required}`)
      }
    }
    const properties = schema.properties ?? {}
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!(key in properties)) {
          throw new Error(`${location}:additional-${key}`)
        }
      }
    }
    for (const [key, childSchema] of Object.entries(properties)) {
      if (key in value) {
        validateSchema(
          value[key],
          childSchema,
          rootSchema,
          `${location}.${key}`,
        )
      }
    }
  }
  return true
}

async function listSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const results = []
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      results.push(...(await listSourceFiles(entryPath)))
    } else if (/\.(?:js|jsx|ts|tsx|mjs|cjs)$/.test(entry.name)) {
      results.push(entryPath)
    }
  }
  return results
}

async function verifyProductionIsolation() {
  const rootPackage = await readJson(path.join(root, 'package.json'))
  const dependencyMaps = [
    rootPackage.dependencies ?? {},
    rootPackage.devDependencies ?? {},
    rootPackage.optionalDependencies ?? {},
  ]
  if (
    dependencyMaps.some((dependencies) =>
      Object.hasOwn(dependencies, '@sparkjsdev/spark'),
    )
  ) {
    throw new Error('root-spark-dependency')
  }

  const sourceRoots = ['src', 'app'].map((name) =>
    path.join(root, name),
  )
  const imports = []
  for (const sourceRoot of sourceRoots) {
    try {
      for (const filePath of await listSourceFiles(sourceRoot)) {
        const source = await readFile(filePath, 'utf8')
        if (source.includes('@sparkjsdev/spark')) {
          imports.push(path.relative(root, filePath))
        }
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  if (imports.length > 0) {
    throw new Error(`production-spark-import:${imports.join(',')}`)
  }
}

function verifyLedger(ledger) {
  if (ledger.version !== 1 || !Array.isArray(ledger.requests)) {
    throw new Error('request-ledger-shape')
  }
  if (ledger.requests.length === 0) {
    throw new Error('request-ledger-empty')
  }
  const sequences = ledger.requests.map((request) => request.sequence)
  if (
    sequences.some((sequence, index) => sequence !== index + 1) ||
    new Set(sequences).size !== sequences.length
  ) {
    throw new Error('request-ledger-sequence')
  }
  for (const request of ledger.requests) {
    for (const field of [
      'range',
      'sequence',
      'bytesWritten',
      'clientAborted',
      'closedAt',
    ]) {
      if (!(field in request)) {
        throw new Error(`request-ledger-field-${field}`)
      }
    }
    if (request.closedAt === null) {
      throw new Error('request-ledger-open-request')
    }
  }
  const rangeRequests = ledger.requests.filter(
    (request) =>
      request.range !== null &&
      request.statusCode === 206 &&
      Array.isArray(request.requestedInterval),
  )
  if (rangeRequests.length === 0) {
    throw new Error('request-ledger-no-range-evidence')
  }
}

function verifyBrowserEvidence(browserEvidence) {
  if (browserEvidence.version !== 1) {
    throw new Error('browser-evidence-version')
  }
  if (
    !requiredScenarios.every((scenario) =>
      browserEvidence.initial?.scenarios?.includes(scenario),
    )
  ) {
    throw new Error('browser-evidence-scenario-incomplete')
  }
  for (const group of [
    'pageErrors',
    'consoleErrors',
    'responseErrors',
  ]) {
    if ((browserEvidence.errors?.[group]?.length ?? 0) > 0) {
      throw new Error(`browser-evidence-${group}`)
    }
  }
  if (!browserEvidence.reinitialization?.loaded) {
    throw new Error('browser-evidence-reinitialization-load')
  }
  if (browserEvidence.disconnectedCanvasListeners?.initial !== 0) {
    throw new Error('browser-evidence-initial-canvas-listeners')
  }
  if (
    browserEvidence.disconnectedCanvasListeners?.reinitialization !== 0
  ) {
    throw new Error('browser-evidence-reinit-canvas-listeners')
  }
  if (!Object.values(browserEvidence.cleanup ?? {}).every(Boolean)) {
    throw new Error('browser-evidence-cleanup')
  }
}

function verifyPublicApiEvidence(publicApiEvidence) {
  if (publicApiEvidence.spark?.packageVersion !== '2.1.0') {
    throw new Error('public-api-spark-version')
  }
  if (
    !Object.values(publicApiEvidence.exports ?? {}).every(Boolean) ||
    !Object.values(
      publicApiEvidence.documentedControls ?? {},
    ).every(Boolean) ||
    !Object.values(publicApiEvidence.formalMethods ?? {}).every(Boolean)
  ) {
    throw new Error('public-api-evidence-incomplete')
  }
  if ((publicApiEvidence.forbiddenMatches ?? []).length > 0) {
    throw new Error('public-api-forbidden-access')
  }
  if (
    !publicApiEvidence.publicApiOnly ||
    !publicApiEvidence.sparkSourceUnmodified
  ) {
    throw new Error('public-api-integrity')
  }
  if (
    Object.values(publicApiEvidence.atlasDirectedApis ?? {}).some(Boolean)
  ) {
    throw new Error('public-api-audit-unexpected-support')
  }
}

function parseMode(argv) {
  const modeIndex = argv.indexOf('--mode')
  if (modeIndex === -1) return { mode: 'evidence', candidate: undefined }
  const mode = argv[modeIndex + 1]
  if (mode === 'evidence') return { mode, candidate: undefined }
  if (mode === 'candidate') {
    const candidate = argv[modeIndex + 2]
    if (!supportedCandidates.has(candidate)) {
      throw new Error(`gate-r0-candidate-unknown:${candidate ?? ''}`)
    }
    return { mode, candidate }
  }
  throw new Error(`gate-r0-mode-unknown:${mode ?? ''}`)
}

async function verifyCandidate(mode, report) {
  if (mode.mode !== 'candidate') return
  if (mode.candidate === 'unified-webgl2-spark') {
    const unsupported = REQUIRED_R0_CAPABILITIES.filter(
      (capability) => report.capabilities[capability].status !== 'confirmed',
    )
    if (unsupported.length > 0) {
      throw new Error(
        `candidate-ineligible:unified-webgl2-spark:${unsupported.join(',')}`,
      )
    }
    return
  }

  const assets = await readJson(
    path.join(docsRoot, 'asset-readiness.json'),
  )
  if (
    assets.architectureTarget !==
    'split-webgpu-space-webgl2-spark-surface'
  ) {
    throw new Error('candidate-split-architecture-mismatch')
  }
  if (assets.space?.backend !== 'webgpu-mesh') {
    throw new Error('candidate-split-space-backend')
  }
  if (validateSurfaceProductScope(assets.surfaceProductScope).length > 0) {
    throw new Error('candidate-blocked:surface-product-scope')
  }
}

function reportFailure(error) {
  console.error(
    error instanceof Error ? error.stack ?? error.message : String(error),
  )
  process.exitCode = 1
}

async function main() {
  try {
    const mode = parseMode(process.argv.slice(2))
    const schema = await readJson(schemaPath)
    const report = await readJson(reportPath)
    const manifest = await readJson(manifestPath)
    const requestLedger = await readJson(
      path.resolve(root, manifest.paths.requestLedger),
    )
    const browserEvidence = await readJson(
      path.resolve(root, manifest.paths.browserEvidence),
    )
    const publicApiEvidence = await readJson(
      path.resolve(root, manifest.paths.publicApiEvidence),
    )

    validateSchema(report, schema, schema)
    if (report.status !== 'evaluated') {
      throw new Error('gate-r0-report-not-evaluated')
    }
    if (!shaPattern.test(manifest.hashes.reportSha256)) {
      throw new Error('gate-r0-report-hash-shape')
    }

    const actualHashes = {
      reportSha256: await sha256File(reportPath),
      schemaSha256: await sha256File(schemaPath),
      requestLedgerSha256: await sha256File(
        path.resolve(root, manifest.paths.requestLedger),
      ),
      browserEvidenceSha256: await sha256File(
        path.resolve(root, manifest.paths.browserEvidence),
      ),
      publicApiEvidenceSha256: await sha256File(
        path.resolve(root, manifest.paths.publicApiEvidence),
      ),
    }
    for (const [name, actual] of Object.entries(actualHashes)) {
      if (manifest.hashes[name] !== actual) {
        throw new Error(`gate-r0-hash-${name}`)
      }
    }
    if (
      report.requestLedgerSha256 !==
        actualHashes.requestLedgerSha256 ||
      report.browserEvidenceSha256 !==
        actualHashes.browserEvidenceSha256
    ) {
      throw new Error('gate-r0-report-evidence-hash')
    }

    verifyLedger(requestLedger)
    verifyBrowserEvidence(browserEvidence)
    verifyPublicApiEvidence(publicApiEvidence)
    if (requiresPredecisionIsolationForGateR0(mode.mode)) {
      await verifyProductionIsolation()
    }

    for (const capability of REQUIRED_R0_CAPABILITIES) {
      const evidence = report.capabilities[capability]
      if (
        !evidence ||
        !['confirmed', 'unsupported', 'failed'].includes(evidence.status) ||
        evidence.evidenceRefs.length === 0 ||
        evidence.basis.length === 0
      ) {
        throw new Error(`gate-r0-capability-${capability}`)
      }
    }
    if (
      report.allRequiredCapabilitiesConfirmed !==
      allCapabilitiesConfirmed(report.capabilities)
    ) {
      throw new Error('gate-r0-all-required-derivation')
    }
    if (
      !report.integrity.publicApiOnly ||
      !report.integrity.sparkSourceUnmodified ||
      report.integrity.inferredTelemetryUsed !== false
    ) {
      throw new Error('gate-r0-integrity')
    }
    if (!Object.values(report.cleanup).every(Boolean)) {
      throw new Error('gate-r0-cleanup')
    }

    await verifyCandidate(mode, report)
    await writeFile(
      reportHashPath,
      `${actualHashes.reportSha256}\n`,
      'utf8',
    )
    console.log(
      json({
        mode,
        status: report.status,
        reportSha256: actualHashes.reportSha256,
        allRequiredCapabilitiesConfirmed:
          report.allRequiredCapabilitiesConfirmed,
        capabilityStatuses: Object.fromEntries(
          REQUIRED_R0_CAPABILITIES.map((capability) => [
            capability,
            report.capabilities[capability].status,
          ]),
        ),
        cleanup: report.cleanup,
      }),
    )
  } catch (error) {
    reportFailure(error)
  }
}

await main()

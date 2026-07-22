import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  verifyAtlasRendererAssets,
} from './verify-atlas-renderer-assets.mjs'
import { verifyAtlasRendererR1 } from './verify-atlas-renderer-r1.mjs'
import {
  evaluateRepositoryProductionIsolation,
} from '../spikes/atlas-renderer-decision/src/contracts/productionIsolation.ts'
import { evaluateRendererDecision } from '../spikes/atlas-renderer-decision/src/contracts/decisionRules.ts'
import { isValidIso8601 } from '../spikes/atlas-renderer-decision/src/contracts/strictIso8601.ts'

const repositoryRoot = resolve(
  fileURLToPath(new URL('..', import.meta.url)),
)
const spikeRoot = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision',
)
const spikeRequire = createRequire(resolve(spikeRoot, 'package.json'))
const Ajv2020Module = spikeRequire('ajv/dist/2020')
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module
const SPLIT = 'split-webgpu-space-webgl2-spark-surface'

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const sha256File = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')
const unique = (values) => [...new Set(values)]

function validateSchema(ajv, schemaPath, value, failure) {
  try {
    return ajv.compile(readJson(schemaPath))(value) ? [] : [failure]
  } catch {
    return [failure]
  }
}

function decisionPaths(docsRoot) {
  return {
    artifact: resolve(docsRoot, 'renderer-decision.json'),
    artifactSchema: resolve(docsRoot, 'renderer-decision.schema.json'),
    r0: resolve(docsRoot, 'gate-r0-capabilities.json'),
    r0Schema: resolve(docsRoot, 'gate-r0-capabilities.schema.json'),
    assets: resolve(docsRoot, 'asset-readiness.json'),
    assetsSchema: resolve(docsRoot, 'asset-readiness.schema.json'),
    r1: resolve(docsRoot, 'gate-r1-summary.json'),
    r1Schema: resolve(docsRoot, 'gate-r1-summary.schema.json'),
    timingContract: resolve(
      spikeRoot,
      'src/contracts/r1TimingContract.ts',
    ),
  }
}

export async function verifyAtlasRendererDecision(options = {}) {
  const defaultDocsRoot = resolve(
    repositoryRoot,
    'docs/atlas-deep-space/evidence/renderer-decision',
  )
  const docsRoot = options.docsRoot ?? defaultDocsRoot
  const evidenceRoot = options.evidenceRoot ?? repositoryRoot
  const paths = decisionPaths(docsRoot)
  if (!existsSync(paths.artifact)) {
    return { ok: false, failures: ['renderer-decision-missing'] }
  }
  const missing = Object.entries(paths)
    .filter(([name, path]) => name !== 'timingContract' && !existsSync(path))
    .map(([, path]) => `renderer-decision-evidence-missing:${path}`)
  if (!existsSync(paths.timingContract)) {
    missing.push(`renderer-decision-evidence-missing:${paths.timingContract}`)
  }
  if (missing.length > 0) return { ok: false, failures: missing }

  let artifact
  let r0
  let assets
  let r1
  try {
    artifact = readJson(paths.artifact)
    r0 = readJson(paths.r0)
    assets = readJson(paths.assets)
    r1 = readJson(paths.r1)
  } catch {
    return { ok: false, failures: ['renderer-decision-json'] }
  }

  const failures = []
  const ajv = new Ajv2020({ allErrors: true, strict: true })
  ajv.addFormat('date-time', {
    type: 'string',
    validate: isValidIso8601,
  })
  failures.push(
    ...validateSchema(ajv, paths.artifactSchema, artifact, 'renderer-decision-schema'),
    ...validateSchema(ajv, paths.r0Schema, r0, 'gate-r0-schema'),
    ...validateSchema(ajv, paths.assetsSchema, assets, 'asset-readiness-schema'),
    ...validateSchema(ajv, paths.r1Schema, r1, 'gate-r1-schema'),
  )

  const hashes = {
    gateR0ReportSha256: sha256File(paths.r0),
    assetReadinessDocumentSha256: sha256File(paths.assets),
    gateR1SummarySha256: sha256File(paths.r1),
  }

  const testOverrideAllowed =
    process.env.NODE_TEST_CONTEXT !== undefined &&
    docsRoot !== defaultDocsRoot
  let assetVerification
  if (
    options.testOnlyAssetVerification !== undefined &&
    testOverrideAllowed
  ) {
    assetVerification = options.testOnlyAssetVerification
  } else {
    if (options.testOnlyAssetVerification !== undefined) {
      failures.push('test-only-asset-verification-forbidden')
    }
    try {
      assetVerification = await verifyAtlasRendererAssets({
        mode: 'gate',
        writeReport: false,
        verifyPredecisionProductionIsolation: false,
      })
    } catch {
      failures.push('combined-asset-readiness')
    }
  }
  if (
    !assetVerification?.combinedReady ||
    (assetVerification.blockers?.length ?? 0) > 0
  ) {
    failures.push('combined-asset-readiness')
  }

  const r1Verification = await verifyAtlasRendererR1({
    summaryPath: paths.r1,
    schemaPath: paths.r1Schema,
    evidenceRoot,
    expectedContextBindings: {
      gateR0ReportSha256: hashes.gateR0ReportSha256,
      assetReadinessDocumentSha256:
        hashes.assetReadinessDocumentSha256,
      r1TimingThresholdContractSha256:
        sha256File(paths.timingContract),
      surfaceProductScope: assets.surfaceProductScope,
    },
  })
  if (!r1Verification.ok) failures.push(...r1Verification.failures)

  const input = {
    r0: {
      status: r0.status,
      reportSha256: hashes.gateR0ReportSha256,
      allRequiredCapabilitiesConfirmed:
        r0.allRequiredCapabilitiesConfirmed,
    },
    assets: {
      version: assets.version,
      status: assets.status,
      architectureTarget: assets.architectureTarget,
      gateR0ReportSha256: assets.gateR0ReportSha256,
      space: {
        automatedStatus: assets.space?.automatedStatus,
        humanApproval: assets.space?.humanApproval?.approved === true,
        assetSetSha256: assets.space?.assetSetSha256 ?? '',
      },
      surface: {
        automatedStatus: assets.surface?.automatedStatus,
        humanApproval: assets.surface?.humanApproval?.approved === true,
        assetSetSha256: assets.surface?.assetSetSha256 ?? '',
      },
      surfaceProductScope: assets.surfaceProductScope,
    },
    assetReadinessDocumentSha256:
      hashes.assetReadinessDocumentSha256,
    r1,
    gateR1SummarySha256: hashes.gateR1SummarySha256,
    userDecision: {
      environmentLanguage: artifact.environmentLanguage,
      decidedBy: artifact.decidedBy,
      decidedAt: artifact.decidedAt,
      rationale: artifact.rationale,
      acceptedSurfaceScopeVersion:
        artifact.acceptedSurfaceScopeVersion,
      acceptedConstraints: artifact.acceptedConstraints ?? [],
    },
    requestedCandidate: SPLIT,
    candidates: {
      [SPLIT]: {
        passedHardGates:
          assetVerification?.combinedReady === true &&
          r1Verification.ok === true,
      },
      'unified-webgl2-spark': { passedHardGates: false },
    },
  }
  const evaluated = evaluateRendererDecision(input)
  if (evaluated.status !== 'selected') {
    failures.push(...evaluated.failures)
  } else {
    const artifactMatches = isDeepStrictEqual(evaluated, artifact)
    if (!artifactMatches) {
      failures.push('renderer-decision-evaluator-artifact-mismatch')
    }
    if (artifactMatches && failures.length === 0) {
      failures.push(
        ...evaluateRepositoryProductionIsolation({
          phase: 'selected-split-production',
          productionRoot: options.productionRoot ?? repositoryRoot,
          selectedDecision: evaluated,
        }),
      )
    }
  }

  const finalFailures = unique(failures)
  return {
    ok: finalFailures.length === 0,
    failures: finalFailures,
    ...(evaluated.status === 'selected'
      ? { evaluatedDecision: evaluated }
      : {}),
    actualHashes: hashes,
  }
}

export async function main() {
  const result = await verifyAtlasRendererDecision()
  if (!result.ok) {
    console.error(result.failures.join(','))
    process.exitCode = 1
    return
  }
  console.log(JSON.stringify(result.evaluatedDecision))
}

const directInvocation =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (directInvocation) await main()

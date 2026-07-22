import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  deriveRealMobileEvidence,
} from '../spikes/atlas-renderer-decision/src/contracts/realMobileEvidence.ts'
import {
  resolveEvidencePath,
  sha256File,
} from '../spikes/atlas-renderer-decision/src/contracts/sparkFrameLedger.ts'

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

// FUTURE MOBILE RE-ENTRY TOOL ONLY.
// This file is intentionally not imported by the PC R1 or renderer-decision
// verifier and does not consume their evidence bundle or summary.

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function verifyAtlasRealMobileEvidence(options = {}) {
  const evidencePath = options.evidencePath
  const expectedGateR1ContextSha256 =
    options.expectedGateR1ContextSha256
  const schemaPath =
    options.schemaPath ??
    resolve(
      repositoryRoot,
      'docs/atlas-deep-space/evidence/renderer-decision/real-mobile-device-evidence.schema.json',
    )
  if (!evidencePath || !existsSync(evidencePath)) {
    return { ok: false, failures: ['real-mobile-evidence-missing'] }
  }

  let evidence
  try {
    evidence = readJson(evidencePath)
  } catch {
    return { ok: false, failures: ['real-mobile-evidence-json'] }
  }

  const failures = []
  try {
    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      formats: {
        'date-time': true,
      },
    })
    const validate = ajv.compile(readJson(schemaPath))
    if (!validate(evidence)) {
      failures.push('real-mobile-evidence-schema')
    }
  } catch {
    failures.push('real-mobile-evidence-schema')
  }

  const derived = deriveRealMobileEvidence(
    evidence,
    expectedGateR1ContextSha256 ?? '',
  )
  failures.push(...derived.failures)
  const uniqueFailures = [...new Set(failures)]
  return {
    ok: uniqueFailures.length === 0,
    failures: uniqueFailures,
    ...(derived.metrics ? { metrics: derived.metrics } : {}),
    evidence,
  }
}

export function verifyAtlasRealMobileEvidenceSet(options = {}) {
  const evidenceRoot = options.evidenceRoot ?? repositoryRoot
  const manifestPath = options.manifestPath
  if (!manifestPath || !existsSync(manifestPath)) {
    return {
      ok: false,
      dormant: true,
      failures: ['future-mobile-evidence-manifest-missing'],
    }
  }

  let manifest
  try {
    manifest = readJson(manifestPath)
  } catch {
    return {
      ok: false,
      dormant: true,
      failures: ['future-mobile-evidence-manifest-json'],
    }
  }
  if (
    manifest?.version !== 1 ||
    manifest?.status !== 'future-mobile-reentry' ||
    typeof manifest?.gateR1ContextSha256 !== 'string' ||
    !Array.isArray(manifest?.files) ||
    manifest.files.length < 1
  ) {
    return {
      ok: false,
      dormant: true,
      failures: ['future-mobile-evidence-manifest-shape'],
    }
  }

  const failures = []
  const results = []
  for (const descriptor of manifest.files) {
    const evidencePath = resolveEvidencePath(
      evidenceRoot,
      descriptor.path,
    )
    if (!evidencePath || !existsSync(evidencePath)) {
      failures.push('real-mobile-evidence-missing')
      continue
    }
    if (sha256File(evidencePath) !== descriptor.sha256) {
      failures.push('real-mobile-evidence-file-hash')
      continue
    }
    try {
      readJson(evidencePath)
    } catch {
      failures.push('real-mobile-evidence-json')
      continue
    }
    const result = verifyAtlasRealMobileEvidence({
      evidencePath,
      expectedGateR1ContextSha256:
        manifest.gateR1ContextSha256,
      schemaPath: options.schemaPath,
    })
    failures.push(...result.failures)
    if (result.ok) results.push(result)
  }

  if (results.length !== manifest.files.length) {
    failures.push('real-mobile-device-coverage')
  }

  const uniqueFailures = [...new Set(failures)]
  return {
    ok: uniqueFailures.length === 0,
    dormant: true,
    failures: uniqueFailures,
    results,
  }
}

function parseArguments(argv) {
  const options = {}
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--file') {
      options.evidencePath = resolve(argv[index + 1] ?? '')
      index += 1
    } else if (argv[index] === '--context') {
      options.expectedGateR1ContextSha256 = argv[index + 1]
      index += 1
    } else if (argv[index] === '--manifest') {
      options.manifestPath = resolve(argv[index + 1] ?? '')
      index += 1
    } else if (argv[index] === '--evidence-root') {
      options.evidenceRoot = resolve(argv[index + 1] ?? '')
      index += 1
    }
  }
  return options
}

export function main() {
  const options = parseArguments(process.argv.slice(2))
  const result = options.evidencePath
    ? verifyAtlasRealMobileEvidence(options)
    : verifyAtlasRealMobileEvidenceSet(options)
  if (!result.ok) {
    console.error(result.failures.join(','))
    process.exitCode = 1
    return
  }
  console.log(
    JSON.stringify({
      status: 'passed',
      ...(result.metrics ? { metrics: result.metrics } : {}),
      ...(result.results
        ? { devices: result.results.length }
        : {}),
    }),
  )
}

const directInvocation =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (directInvocation) {
  main()
}

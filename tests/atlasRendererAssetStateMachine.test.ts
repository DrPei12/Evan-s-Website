import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

import {
  deriveAssetGateFailures,
  deriveAssetReadinessState,
} from '../spikes/atlas-renderer-decision/scripts/asset-readiness-state.mjs'
import {
  ASSET_TOOL_PINS,
  portableFileIdentity,
  sha256File,
} from '../spikes/atlas-renderer-decision/scripts/portable-toolchain.mjs'
import {
  ASSET_REPRODUCIBILITY_ARTIFACTS,
  ASSET_REPRODUCIBILITY_INPUTS,
  ASSET_REPRODUCIBILITY_VERSION,
} from '../spikes/atlas-renderer-decision/scripts/asset-reproducibility-contract.mjs'

const root = resolve(import.meta.dirname, '..')
const sha256 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

const review = (approved: boolean) => ({ approved })

function input({
  spaceApproved = false,
  surfaceAutomated = false,
  surfaceApproved = false,
} = {}) {
  return {
    space: {
      automatedStatus: 'passed',
      humanApproval: review(spaceApproved),
    },
    surface: {
      automatedStatus: surfaceAutomated ? 'passed' : 'blocked',
      humanApproval: review(surfaceApproved),
    },
  }
}

test('Asset Gate derives only practical asset and visual blockers', () => {
  assert.deepEqual(deriveAssetGateFailures(input()), [
    'space-human-approval',
    'surface-final-assets',
    'surface-human-approval',
  ])
})

test('Asset Gate passes after both asset sets and reviews pass', () => {
  assert.deepEqual(
    deriveAssetReadinessState(
      input({
        spaceApproved: true,
        surfaceAutomated: true,
        surfaceApproved: true,
      }),
    ),
    { status: 'passed', blockers: [] },
  )
})

test('Asset recorder requires actionable Space binding inputs', () => {
  const recorder = resolve(
    root,
    'spikes/atlas-renderer-decision/scripts/record-asset-readiness.mjs',
  )
  const requiredBase = [
    recorder,
    '--r0',
    'fixture-r0.json',
    '--assets',
    'fixture-assets',
    '--toolchain',
    'fixture-toolchain.json',
    '--review',
    'fixture-review.md',
    '--surface-review',
    'fixture-surface-review.md',
    '--output',
    'fixture-output.json',
  ]
  const missingCaptures = spawnSync(process.execPath, requiredBase, {
    encoding: 'utf8',
  })
  assert.notEqual(missingCaptures.status, 0)
  assert.match(
    missingCaptures.stderr,
    /requires --captures <path to the Space review capture manifest>/,
  )

  const missingReproducibility = spawnSync(
    process.execPath,
    [...requiredBase, '--captures', 'fixture-captures.json'],
    { encoding: 'utf8' },
  )
  assert.notEqual(missingReproducibility.status, 0)
  assert.match(
    missingReproducibility.stderr,
    /requires --reproducibility <path to the Space reproducibility evidence>/,
  )
})

test('Asset Readiness unit test passes without ignored output evidence', (t) => {
  const fixtureRoot = mkdtempSync(
    resolve(tmpdir(), 'atlas-readiness-clean-checkout-'),
  )
  t.after(() => rmSync(fixtureRoot, { recursive: true, force: true }))
  const preloader = resolve(fixtureRoot, 'deny-ignored-output.mjs')
  writeFileSync(
    preloader,
    `import fs from 'node:fs'\n` +
      `import { syncBuiltinESMExports } from 'node:module'\n` +
      `const originalReadFileSync = fs.readFileSync\n` +
      `fs.readFileSync = function (path, ...args) {\n` +
      `  const normalized = String(path).replaceAll('\\\\', '/')\n` +
      `  if (normalized.includes('/output/atlas-renderer-decision/')) {\n` +
      `    const error = new Error('simulated clean checkout: ' + normalized)\n` +
      `    error.code = 'ENOENT'\n` +
      `    throw error\n` +
      `  }\n` +
      `  return originalReadFileSync.call(this, path, ...args)\n` +
      `}\n` +
      `syncBuiltinESMExports()\n`,
  )
  const cleanEnvironment = { ...process.env }
  delete cleanEnvironment.NODE_TEST_CONTEXT
  const result = spawnSync(
    process.execPath,
    [
      '--import',
      pathToFileURL(preloader).href,
      resolve(root, 'tests/atlasRendererAssetReadiness.test.ts'),
    ],
    { cwd: root, encoding: 'utf8', env: cleanEnvironment },
  )
  assert.equal(
    result.status,
    0,
    `stdout:\n${result.stdout}\nstderr:\n${result.stderr}`,
  )
})

test('Asset verifier exports the reusable practical predicate', async (t) => {
  const fixtureRoot = mkdtempSync(resolve(tmpdir(), 'atlas-asset-verifier-'))
  t.after(() => rmSync(fixtureRoot, { recursive: true, force: true }))
  const toolRoot = resolve(fixtureRoot, 'tools')
  const evidenceRoot = resolve(fixtureRoot, 'evidence')
  const captureRoot = resolve(evidenceRoot, 'captures')
  mkdirSync(toolRoot, { recursive: true })
  mkdirSync(captureRoot, { recursive: true })

  const fakeTool = (
    key: keyof typeof ASSET_TOOL_PINS,
    versionOutput: string,
  ) => {
    const distribution = resolve(toolRoot, `${key}.archive`)
    const executable = resolve(toolRoot, `${key}.mjs`)
    writeFileSync(distribution, `pinned fixture distribution for ${key}\n`)
    writeFileSync(executable, `console.log(${JSON.stringify(versionOutput)})\n`)
    return {
      ...ASSET_TOOL_PINS[key],
      distribution: portableFileIdentity(distribution, { toolRoot }),
      executable: portableFileIdentity(executable, { toolRoot }),
      versionCommand: {
        kind: 'node-script',
        entrypoint: portableFileIdentity(executable, { toolRoot }),
        args: ['--version'],
      },
      versionOutput,
    }
  }
  const toolchain = {
    version: 2,
    locatorPolicy: 'tool-root-relative',
    provisionCommand:
      'node spikes/atlas-renderer-decision/scripts/provision-asset-tools.mjs',
    tools: {
      blender: fakeTool('blender', 'Blender 4.5.11 LTS'),
      toktx: fakeTool('toktx', 'toktx v4.4.2'),
      gltfTransform: fakeTool('gltfTransform', '4.4.1'),
      node: {
        name: 'Node.js',
        expectedVersion: process.version,
        license: 'MIT',
        executable: {
          locator: { base: 'current-node' },
          sha256: sha256File(process.execPath),
        },
        versionCommand: { kind: 'current-node', args: ['--version'] },
        versionOutput: process.version,
      },
    },
    deterministicCommands: {},
  }
  const toolchainFile = resolve(evidenceRoot, 'asset-toolchain.json')
  writeFileSync(toolchainFile, `${JSON.stringify(toolchain, null, 2)}\n`)

  const artifactPaths = ASSET_REPRODUCIBILITY_ARTIFACTS
  const reproducibilityFile = resolve(
    evidenceRoot,
    'asset-reproducibility.json',
  )
  writeFileSync(
    reproducibilityFile,
    `${JSON.stringify(
      {
        version: ASSET_REPRODUCIBILITY_VERSION,
        toolchainEvidenceSha256: sha256(toolchainFile),
        toolExecutableSha256: Object.fromEntries(
          Object.entries(toolchain.tools).map(([key, tool]) => [
            key,
            tool.executable.sha256,
          ]),
        ),
        inputHashes: Object.fromEntries(
          ASSET_REPRODUCIBILITY_INPUTS.map((inputPath) => [
            inputPath,
            sha256(resolve(root, inputPath)),
          ]),
        ),
        commandsUseFixedTools: true,
        wholeFileHashesStable: true,
        mismatches: [],
        artifacts: Object.fromEntries(
          artifactPaths.map((artifactPath) => {
            const path = resolve(
              root,
              'spikes/atlas-renderer-decision/public',
              artifactPath,
            )
            const identity = {
              bytes: statSync(path).size,
              sha256: sha256(path),
            }
            return [
              artifactPath,
              { runA: identity, runB: identity, committed: identity },
            ]
          }),
        ),
      },
      null,
      2,
    )}\n`,
  )

  const captureNames = [
    'ship-turntable.png',
    'ship-material-close.png',
    'station-turntable.png',
    'station-silhouette.png',
    'station-macro-detail.png',
    'station-close-detail.png',
    'station-true-black-edge.png',
    'station-coarse-only.png',
    'station-coarse-geometry-1.png',
    'station-fully-refined-pages.png',
    'station-final-reference.png',
    'station-pages-vs-final.png',
    'station-material-refinement.png',
    'station-collider-overlay.png',
  ]
  const captures: Record<string, { bytes: number; sha256: string }> = {}
  for (const name of captureNames) {
    const path = resolve(captureRoot, name)
    await sharp({
      create: {
        width: 2,
        height: 2,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      },
    })
      .png()
      .toFile(path)
    captures[name] = { bytes: statSync(path).size, sha256: sha256(path) }
  }
  const reviewEvidenceFile = resolve(captureRoot, 'review-captures.json')
  writeFileSync(
    reviewEvidenceFile,
    `${JSON.stringify({ background: 'true-black', captures }, null, 2)}\n`,
  )

  const reviewDocumentFile = resolve(evidenceRoot, 'space-review.md')
  writeFileSync(reviewDocumentFile, '# Bound Space review\n')
  const r0File = resolve(evidenceRoot, 'gate-r0-capabilities.json')
  writeFileSync(
    r0File,
    readFileSync(
      resolve(
        root,
        'docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.json',
      ),
    ),
  )
  const surfaceReviewDocumentFile = resolve(
    evidenceRoot,
    'surface-review.md',
  )
  writeFileSync(
    surfaceReviewDocumentFile,
    readFileSync(
      resolve(
        root,
        'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness-surface-review.md',
      ),
    ),
  )
  const manifestFile = resolve(evidenceRoot, 'asset-readiness.json')
  const manifest = JSON.parse(
    readFileSync(
      resolve(
        root,
        'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json',
      ),
      'utf8',
    ),
  )
  manifest.version = 3
  manifest.space.humanApproval = {
    approved: true,
    reviewer: 'Fixture reviewer',
    reviewedAt: '2026-08-09T12:00:00Z',
    reviewSha256: sha256(reviewDocumentFile),
    evidence: {
      reviewDocumentSha256: sha256(reviewDocumentFile),
      spaceAssetSetSha256: manifest.space.assetSetSha256,
      gateR0ReportSha256: manifest.gateR0ReportSha256,
      captureManifestSha256: sha256(reviewEvidenceFile),
      toolchainEvidenceSha256: sha256(toolchainFile),
      reproducibilityEvidenceSha256: sha256(reproducibilityFile),
    },
  }
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)

  const snapshottedFiles = [
    manifestFile,
    reviewDocumentFile,
    r0File,
    surfaceReviewDocumentFile,
    reviewEvidenceFile,
    toolchainFile,
    reproducibilityFile,
  ]
  const originalSnapshots = new Map(
    snapshottedFiles.map((path) => [path, readFileSync(path)]),
  )
  const expectedSnapshotHashes = new Map(
    snapshottedFiles.map((path) => [path, sha256(path)]),
  )
  let postSnapshotHookCalled = false

  const verifier = await import(
    '../scripts/verify-atlas-renderer-assets.mjs'
  )
  const result = await verifier.verifyAtlasRendererAssets({
    mode: 'automated',
    writeReport: false,
    toolchainFile,
    reproducibilityFile,
    reviewEvidenceFile,
    manifestFile,
    reviewDocumentFile,
    r0File,
    surfaceReviewDocumentFile,
    afterEvidenceSnapshotForTest: () => {
      postSnapshotHookCalled = true
      for (const path of snapshottedFiles) {
        writeFileSync(path, 'changed after evidence snapshot\n')
      }
    },
    assetToolRoot: toolRoot,
    toolchainInspector: () => ({
      ok: true,
      failures: [],
      resolvedTools: {},
    }),
  })
  assert.equal(postSnapshotHookCalled, true)
  assert.equal(result.verification.version, 3)
  assert.equal(
    result.verification.assetReadinessDocumentSha256,
    expectedSnapshotHashes.get(manifestFile),
  )
  assert.equal(
    result.verification.gateR0ReportSha256,
    expectedSnapshotHashes.get(r0File),
  )
  assert.equal(
    result.verification.reviewSha256,
    expectedSnapshotHashes.get(reviewDocumentFile),
  )
  assert.equal(
    result.verification.reviewCapturesSha256,
    expectedSnapshotHashes.get(reviewEvidenceFile),
  )
  assert.equal(
    result.verification.toolchainSha256,
    expectedSnapshotHashes.get(toolchainFile),
  )
  assert.equal(
    result.verification.reproducibilitySha256,
    expectedSnapshotHashes.get(reproducibilityFile),
  )
  for (const [path, bytes] of originalSnapshots) {
    writeFileSync(path, bytes)
  }
  assert.match(
    result.verification.assetReadinessDocumentSha256,
    /^[a-f0-9]{64}$/,
  )
  assert.deepEqual(result.blockers, [
    'surface-final-assets',
    'surface-human-approval',
  ])

  manifest.space.humanApproval.evidence.captureManifestSha256 =
    '0'.repeat(64)
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  await assert.rejects(
    () =>
      verifier.verifyAtlasRendererAssets({
        mode: 'automated',
        writeReport: false,
        toolchainFile,
        reproducibilityFile,
        reviewEvidenceFile,
        manifestFile,
        reviewDocumentFile,
        assetToolRoot: toolRoot,
        toolchainInspector: () => ({
          ok: true,
          failures: [],
          resolvedTools: {},
        }),
      }),
    /Space human approval capture manifest SHA-256 is current/,
  )
  manifest.space.humanApproval.evidence.captureManifestSha256 =
    sha256(reviewEvidenceFile)

  const staleEvidence = JSON.parse(readFileSync(reproducibilityFile, 'utf8'))
  staleEvidence.inputHashes[ASSET_REPRODUCIBILITY_INPUTS[0]] = '0'.repeat(64)
  writeFileSync(
    reproducibilityFile,
    `${JSON.stringify(staleEvidence, null, 2)}\n`,
  )
  manifest.space.humanApproval.evidence.reproducibilityEvidenceSha256 =
    sha256(reproducibilityFile)
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  await assert.rejects(
    () =>
      verifier.verifyAtlasRendererAssets({
        mode: 'automated',
        writeReport: false,
        toolchainFile,
        reproducibilityFile,
        reviewEvidenceFile,
        manifestFile,
        reviewDocumentFile,
        assetToolRoot: toolRoot,
        toolchainInspector: () => ({
          ok: true,
          failures: [],
          resolvedTools: {},
        }),
      }),
    /reproducibility input hash is current/,
  )
})

import { createHash } from 'node:crypto'
import {
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import {
  ASSET_REPRODUCIBILITY_ARTIFACTS,
  ASSET_REPRODUCIBILITY_INPUTS,
  ASSET_REPRODUCIBILITY_VERSION,
} from './asset-reproducibility-contract.mjs'
import { inspectPortableToolchainEvidence } from './portable-toolchain.mjs'

const { values } = parseArgs({
  options: {
    toolchain: { type: 'string' },
    'tool-root': { type: 'string' },
    output: { type: 'string' },
  },
})

for (const option of ['toolchain', 'output']) {
  if (!values[option]) {
    throw new Error(`verify-asset-reproducibility requires --${option}`)
  }
}

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
)
const output = resolve(values.output)
const toolchainPath = resolve(values.toolchain)
const toolRoot = resolve(
  values['tool-root'] ??
    resolve(repositoryRoot, 'spikes/atlas-renderer-decision/.asset-tools'),
)
const temporaryRoot = resolve(
  repositoryRoot,
  'output/atlas-renderer-decision/reproducibility-work',
)
const sourceRoot = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/assets/source',
)
const committedPublic = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/public',
)
const shipScript = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/scripts/export-ship-assets.py',
)
const relicScript = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/scripts/export-relic-assets.py',
)
const materialScript = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/scripts/build-material-pages.mjs',
)
const manifestScript = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/scripts/build-page-manifest.mjs',
)
const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')
const toolchain = JSON.parse(readFileSync(toolchainPath, 'utf8'))
const toolchainInspection = inspectPortableToolchainEvidence(toolchain, {
  toolRoot,
})
if (!toolchainInspection.ok) {
  throw new Error(
    `Pinned asset toolchain is unavailable or changed:\n${toolchainInspection.failures.join('\n')}`,
  )
}
const blender = toolchainInspection.resolvedTools.blender
const toktx = toolchainInspection.resolvedTools.toktx

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: repositoryRoot,
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  })
  if (result.error || result.status !== 0) {
    throw new Error(
      `${command} ${args.join(' ')} failed (${result.status ?? 'not started'})\n${result.error?.message ?? ''}\n${result.stdout}\n${result.stderr}`,
    )
  }
}

const artifacts = ASSET_REPRODUCIBILITY_ARTIFACTS

function buildRun(name) {
  const runRoot = resolve(temporaryRoot, name)
  const models = resolve(runRoot, 'models')
  const pages = resolve(runRoot, 'mesh-pages/navigation-relic')
  mkdirSync(models, { recursive: true })
  mkdirSync(pages, { recursive: true })
  run(blender, [
    '--background',
    resolve(sourceRoot, 'atlas-scout.blend'),
    '--python',
    shipScript,
    '--',
    '--output',
    resolve(models, 'atlas-spike-scout.glb'),
  ])
  run(blender, [
    '--background',
    resolve(sourceRoot, 'navigation-relic.blend'),
    '--python',
    relicScript,
    '--',
    '--final-mesh',
    resolve(models, 'navigation-relic-final.glb'),
    '--pages',
    pages,
    '--collider',
    resolve(models, 'navigation-relic-collider.glb'),
  ])
  for (const level of ['coarse', 'medium', 'fine']) {
    run(process.execPath, [
      materialScript,
      '--toktx',
      toktx,
      '--source',
      resolve(sourceRoot, `navigation-relic-material-${level}.png`),
      '--output',
      resolve(pages, `material-${level}.ktx2`),
    ])
  }
  run(process.execPath, [
    manifestScript,
    '--root',
    pages,
    '--final-mesh',
    resolve(models, 'navigation-relic-final.glb'),
    '--source',
    resolve(sourceRoot, 'navigation-relic.blend'),
  ])
  return Object.fromEntries(
    artifacts.map((artifact) => {
      const path = resolve(runRoot, artifact)
      return [
        artifact,
        {
          bytes: statSync(path).size,
          sha256: sha256(path),
        },
      ]
    }),
  )
}

if (temporaryRoot.startsWith(resolve(repositoryRoot, 'output'))) {
  rmSync(temporaryRoot, { recursive: true, force: true })
} else {
  throw new Error('Refusing to clear a reproducibility path outside output')
}

const runA = buildRun('run-a')
const runB = buildRun('run-b')
const committed = Object.fromEntries(
  artifacts.map((artifact) => {
    const path = resolve(committedPublic, artifact)
    return [
      artifact,
      {
        bytes: statSync(path).size,
        sha256: sha256(path),
      },
    ]
  }),
)

const mismatches = artifacts.filter(
  (artifact) =>
    runA[artifact].sha256 !== runB[artifact].sha256 ||
    runA[artifact].sha256 !== committed[artifact].sha256,
)
const evidence = {
  version: ASSET_REPRODUCIBILITY_VERSION,
  toolchainEvidenceSha256: sha256(toolchainPath),
  toolExecutableSha256: Object.fromEntries(
    Object.entries(toolchain.tools).map(([key, tool]) => [
      key,
      tool.executable.sha256,
    ]),
  ),
  sourceHashes: {
    ship: sha256(resolve(sourceRoot, 'atlas-scout.blend')),
    relic: sha256(resolve(sourceRoot, 'navigation-relic.blend')),
  },
  inputHashes: Object.fromEntries(
    ASSET_REPRODUCIBILITY_INPUTS.map((path) => [
      path,
      sha256(resolve(repositoryRoot, path)),
    ]),
  ),
  commandsUseFixedTools: true,
  wholeFileHashesStable: mismatches.length === 0,
  mismatches,
  artifacts: Object.fromEntries(
    artifacts.map((artifact) => [
      artifact,
      {
        runA: runA[artifact],
        runB: runB[artifact],
        committed: committed[artifact],
      },
    ]),
  ),
}

mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')
rmSync(temporaryRoot, { recursive: true, force: true })
if (mismatches.length > 0) {
  throw new Error(`Non-repeatable artifacts: ${mismatches.join(', ')}`)
}
console.log(
  JSON.stringify({
    output: relative(repositoryRoot, output).replaceAll('\\', '/'),
    artifacts: artifacts.length,
    wholeFileHashesStable: true,
  }),
)

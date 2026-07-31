import { spawnSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
} from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { ASSET_TOOL_PINS, sha256File } from './portable-toolchain.mjs'

const DISTRIBUTIONS = Object.freeze({
  blender: {
    url: 'https://download.blender.org/release/Blender4.5/blender-4.5.11-windows-x64.zip',
    sha256: 'e11d3a8e4d4249be5a7db4a9325c1f670037d4233467c3b0bda181001efe44d3',
    fileName: 'blender-4.5.11-windows-x64.zip',
  },
  toktx: {
    url: 'https://api.github.com/repos/KhronosGroup/KTX-Software/releases/assets/300421916',
    headers: [
      'Accept: application/octet-stream',
      'User-Agent: Atlas-asset-provisioner',
      'X-GitHub-Api-Version: 2022-11-28',
    ],
    sha256: '1f323b0fec19794f5e6c0425a61d4b1da396872a10be862d105f4f4b2d2957fe',
    fileName: 'KTX-Software-4.4.2-Windows-x64.exe',
  },
  gltfTransform: {
    url: 'https://registry.npmjs.org/@gltf-transform/cli/-/cli-4.4.1.tgz',
    sha256: '91a4f259d79c3ac0d76cf37b6506ad5bd0ff4f6334a33c57fe63df2ceb973c4d',
    fileName: 'gltf-transform-cli-4.4.1.tgz',
  },
})

const { values } = parseArgs({
  options: {
    output: { type: 'string' },
    'tool-root': { type: 'string' },
    offline: { type: 'boolean', default: false },
  },
})

const spikeRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const repositoryRoot = resolve(spikeRoot, '../..')
const toolRoot = resolve(
  values['tool-root'] ?? resolve(spikeRoot, '.asset-tools'),
)
const downloads = resolve(toolRoot, 'downloads')
const gltfTransformTemplate = resolve(spikeRoot, 'tooling/gltf-transform')
const evidenceOutput = resolve(
  values.output ??
    resolve(repositoryRoot, 'output/atlas-renderer-decision/asset-toolchain.json'),
)

function run(command, args, label) {
  const result = spawnSync(command, args, {
    cwd: repositoryRoot,
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  })
  if (result.error || result.status !== 0) {
    throw new Error(
      `${label} failed (${result.status ?? 'not started'}): ${
        result.error?.message ?? ''
      }\n${result.stdout ?? ''}\n${result.stderr ?? ''}`,
    )
  }
}

const hasCanonicalHash = (path, expected) =>
  existsSync(path) && sha256File(path) === expected

function requireCanonicalHash(path, expected, label) {
  if (!hasCanonicalHash(path, expected)) {
    throw new Error(
      `${label} SHA-256 does not match the canonical pin at ${path}`,
    )
  }
}

async function acquire(distribution) {
  const target = resolve(downloads, distribution.fileName)
  if (existsSync(target) && sha256File(target) === distribution.sha256) {
    return target
  }
  if (values.offline) {
    throw new Error(
      `Pinned distribution is unavailable in offline mode: ${target}`,
    )
  }
  mkdirSync(dirname(target), { recursive: true })
  const temporary = `${target}.download`
  rmSync(temporary, { force: true })
  run(
    'curl.exe',
    [
      '--fail',
      '--location',
      '--silent',
      '--show-error',
      '--retry',
      '5',
      '--retry-all-errors',
      '--connect-timeout',
      '30',
      '--max-time',
      '1200',
      '--output',
      temporary,
      ...(distribution.headers ?? []).flatMap((header) => ['--header', header]),
      distribution.url,
    ],
    `Download ${distribution.fileName}`,
  )
  const actual = sha256File(temporary)
  if (actual !== distribution.sha256) {
    rmSync(temporary, { force: true })
    throw new Error(
      `Pinned distribution SHA-256 mismatch for ${distribution.fileName}: expected ${distribution.sha256}, got ${actual}`,
    )
  }
  rmSync(target, { force: true })
  renameSync(temporary, target)
  return target
}

if (process.platform !== 'win32') {
  throw new Error('The pinned Atlas asset tool bundle currently targets Windows x64')
}

mkdirSync(toolRoot, { recursive: true })
const blenderArchive = await acquire(DISTRIBUTIONS.blender)
const ktxInstaller = await acquire(DISTRIBUTIONS.toktx)
const gltfTransformArchive = await acquire(DISTRIBUTIONS.gltfTransform)

const blenderInstall = resolve(toolRoot, 'Blender-4.5.11')
const blender = resolve(
  blenderInstall,
  'blender-4.5.11-windows-x64/blender.exe',
)
if (!hasCanonicalHash(blender, ASSET_TOOL_PINS.blender.executable.sha256)) {
  rmSync(blenderInstall, { recursive: true, force: true })
  mkdirSync(blenderInstall, { recursive: true })
  run('tar.exe', ['-xf', blenderArchive, '-C', blenderInstall], 'Blender extraction')
}
requireCanonicalHash(
  blender,
  ASSET_TOOL_PINS.blender.executable.sha256,
  'Blender executable',
)

const ktxInstall = resolve(toolRoot, 'KTX-Software-4.4.2')
const toktx = resolve(ktxInstall, 'bin/toktx.exe')
if (!hasCanonicalHash(toktx, ASSET_TOOL_PINS.toktx.executable.sha256)) {
  rmSync(ktxInstall, { recursive: true, force: true })
  mkdirSync(ktxInstall, { recursive: true })
  run(
    '7z.exe',
    ['x', '-y', `-o${ktxInstall}`, ktxInstaller],
    'KTX-Software pinned installer extraction',
  )
}
requireCanonicalHash(
  toktx,
  ASSET_TOOL_PINS.toktx.executable.sha256,
  'toktx executable',
)

const gltfTransformInstall = resolve(toolRoot, 'gltf-transform')
const gltfTransform = resolve(
  gltfTransformInstall,
  'node_modules/.bin/gltf-transform.cmd',
)
const gltfTransformEntrypoint = resolve(
  gltfTransformInstall,
  'node_modules/@gltf-transform/cli/bin/cli.js',
)
const gltfTransformLock = resolve(gltfTransformInstall, 'package-lock.json')
if (
  !hasCanonicalHash(
    gltfTransform,
    ASSET_TOOL_PINS.gltfTransform.executable.sha256,
  ) ||
  !hasCanonicalHash(
    gltfTransformEntrypoint,
    ASSET_TOOL_PINS.gltfTransform.versionCommand.entrypoint.sha256,
  ) ||
  !hasCanonicalHash(
    gltfTransformLock,
    ASSET_TOOL_PINS.gltfTransform.dependencyLock.sha256,
  )
) {
  if (values.offline) {
    throw new Error(
      'The canonical glTF Transform install is missing or changed. Clean locked installation requires registry access for the transitive packages; rerun without --offline. Offline mode only validates an already-provisioned canonical install.',
    )
  }
  rmSync(gltfTransformInstall, { recursive: true, force: true })
  mkdirSync(gltfTransformInstall, { recursive: true })
  copyFileSync(
    resolve(gltfTransformTemplate, 'package.json'),
    resolve(gltfTransformInstall, 'package.json'),
  )
  copyFileSync(
    resolve(gltfTransformTemplate, 'package-lock.json'),
    gltfTransformLock,
  )
  const npmCli = resolve(
    dirname(process.execPath),
    'node_modules/npm/bin/npm-cli.js',
  )
  if (!existsSync(npmCli)) {
    throw new Error(`Unable to locate npm CLI beside Node.js: ${npmCli}`)
  }
  run(
    process.execPath,
    [
      npmCli,
      'ci',
      '--prefix',
      gltfTransformInstall,
      '--ignore-scripts',
    ],
    '@gltf-transform/cli installation',
  )
}
requireCanonicalHash(
  gltfTransform,
  ASSET_TOOL_PINS.gltfTransform.executable.sha256,
  'glTF Transform launcher',
)
requireCanonicalHash(
  gltfTransformEntrypoint,
  ASSET_TOOL_PINS.gltfTransform.versionCommand.entrypoint.sha256,
  'glTF Transform entrypoint',
)
requireCanonicalHash(
  gltfTransformLock,
  ASSET_TOOL_PINS.gltfTransform.dependencyLock.sha256,
  'glTF Transform dependency lock',
)

const captureScript = resolve(spikeRoot, 'scripts/capture-toolchain.mjs')
run(
  process.execPath,
  [
    captureScript,
    '--output',
    evidenceOutput,
    '--tool-root',
    toolRoot,
    '--blender',
    blender,
    '--blender-archive',
    blenderArchive,
    '--toktx',
    toktx,
    '--ktx-installer',
    ktxInstaller,
    '--gltf-transform',
    gltfTransform,
    '--gltf-transform-archive',
    gltfTransformArchive,
    '--gltf-transform-entrypoint',
    gltfTransformEntrypoint,
    '--gltf-transform-lock',
    gltfTransformLock,
  ],
  'Portable toolchain capture',
)

const evidence = JSON.parse(readFileSync(evidenceOutput, 'utf8'))
if (/^[A-Za-z]:[\\/]/m.test(JSON.stringify(evidence))) {
  throw new Error('Portable toolchain evidence unexpectedly contains a drive path')
}
console.log(
  JSON.stringify({
    status: values.offline
      ? 'validated-existing-offline'
      : 'provisioned',
    toolRoot: relative(repositoryRoot, toolRoot).replaceAll('\\', '/'),
    evidence: relative(repositoryRoot, evidenceOutput).replaceAll('\\', '/'),
    tools: Object.keys(evidence.tools),
  }),
)

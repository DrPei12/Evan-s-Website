import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import {
  ASSET_TOOL_PINS,
  assertCanonicalToolDescriptor,
  inspectPortableToolchainEvidence,
  PORTABLE_TOOLCHAIN_VERSION,
  portableFileIdentity,
  runPortableVersionCommand,
  sha256File,
} from './portable-toolchain.mjs'

const { values } = parseArgs({
  options: {
    output: { type: 'string' },
    'tool-root': { type: 'string' },
    blender: { type: 'string' },
    'blender-archive': { type: 'string' },
    toktx: { type: 'string' },
    'ktx-installer': { type: 'string' },
    'gltf-transform': { type: 'string' },
    'gltf-transform-archive': { type: 'string' },
    'gltf-transform-entrypoint': { type: 'string' },
    'gltf-transform-lock': { type: 'string' },
  },
})

if (!values.output) {
  throw new Error('capture-toolchain requires --output')
}

const spikeRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const toolRoot = resolve(
  values['tool-root'] ?? resolve(spikeRoot, '.asset-tools'),
)

function requirePath(value, option) {
  if (!value) {
    throw new Error(`capture-toolchain requires --${option}`)
  }
  return resolve(value)
}

function portableTool({
  key,
  executablePath,
  distributionPath,
  dependencyLockPath,
  versionCommand,
}) {
  const pin = ASSET_TOOL_PINS[key]
  const tool = {
    ...pin,
    distribution: portableFileIdentity(distributionPath, { toolRoot }),
    executable: portableFileIdentity(executablePath, { toolRoot }),
    ...(dependencyLockPath
      ? {
          dependencyLock: portableFileIdentity(dependencyLockPath, {
            toolRoot,
          }),
        }
      : {}),
    versionCommand,
  }
  assertCanonicalToolDescriptor(key, tool)
  tool.versionOutput = runPortableVersionCommand(tool, { toolRoot })
  return tool
}

const blenderPath = requirePath(values.blender, 'blender')
const blenderArchive = requirePath(
  values['blender-archive'],
  'blender-archive',
)
const toktxPath = requirePath(values.toktx, 'toktx')
const ktxInstaller = requirePath(values['ktx-installer'], 'ktx-installer')
const gltfTransformPath = requirePath(
  values['gltf-transform'],
  'gltf-transform',
)
const gltfTransformArchive = requirePath(
  values['gltf-transform-archive'],
  'gltf-transform-archive',
)
const gltfTransformEntrypoint = resolve(
  values['gltf-transform-entrypoint'] ??
    resolve(
      dirname(gltfTransformPath),
      '..',
      '@gltf-transform',
      'cli',
      'bin',
      'cli.js',
    ),
)
const gltfTransformLock = requirePath(
  values['gltf-transform-lock'],
  'gltf-transform-lock',
)

const evidence = {
  version: PORTABLE_TOOLCHAIN_VERSION,
  locatorPolicy: 'tool-root-relative',
  provisionCommand:
    'node spikes/atlas-renderer-decision/scripts/provision-asset-tools.mjs',
  tools: {
    blender: portableTool({
      key: 'blender',
      executablePath: blenderPath,
      distributionPath: blenderArchive,
      versionCommand: { kind: 'direct', args: ['--version'] },
    }),
    toktx: portableTool({
      key: 'toktx',
      executablePath: toktxPath,
      distributionPath: ktxInstaller,
      versionCommand: { kind: 'direct', args: ['--version'] },
    }),
    gltfTransform: portableTool({
      key: 'gltfTransform',
      executablePath: gltfTransformPath,
      distributionPath: gltfTransformArchive,
      dependencyLockPath: gltfTransformLock,
      versionCommand: {
        kind: 'node-script',
        entrypoint: portableFileIdentity(gltfTransformEntrypoint, {
          toolRoot,
        }),
        args: ['--version'],
      },
    }),
    node: {
      ...ASSET_TOOL_PINS.node,
      executable: {
        locator: { base: 'current-node' },
        sha256: sha256File(process.execPath),
      },
      versionOutput: process.version,
    },
  },
  deterministicCommands: {
    ship:
      'blender -b assets/source/atlas-scout.blend -P scripts/export-ship-assets.py -- --output public/models/atlas-spike-scout.glb',
    relic:
      'blender -b assets/source/navigation-relic.blend -P scripts/export-relic-assets.py -- --final-mesh public/models/navigation-relic-final.glb --pages public/mesh-pages/navigation-relic --collider public/models/navigation-relic-collider.glb',
    material:
      'toktx --t2 --encode uastc --threads 1 --genmipmap <output.ktx2> <source.png>',
    manifest:
      'node scripts/build-page-manifest.mjs --root public/mesh-pages/navigation-relic --final-mesh public/models/navigation-relic-final.glb',
  },
}

const inspection = inspectPortableToolchainEvidence(evidence, { toolRoot })
if (!inspection.ok) {
  throw new Error(
    `Captured toolchain does not match the canonical pins:\n${inspection.failures.join('\n')}`,
  )
}

const output = resolve(values.output)
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    output,
    locatorPolicy: evidence.locatorPolicy,
    tools: Object.keys(evidence.tools),
  }),
)

import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    output: { type: 'string' },
    blender: { type: 'string' },
    'blender-archive': { type: 'string' },
    toktx: { type: 'string' },
    'ktx-installer': { type: 'string' },
    'gltf-transform': { type: 'string' },
    'gltf-transform-archive': { type: 'string' },
  },
})

if (!values.output) {
  throw new Error('capture-toolchain requires --output')
}

const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

function runVersion(executable, args) {
  const resolvedExecutable = resolve(executable)
  const isCommandScript = resolvedExecutable.toLowerCase().endsWith('.cmd')
  const command = isCommandScript ? process.execPath : resolvedExecutable
  const commandArgs = isCommandScript
    ? [
        resolve(
          dirname(resolvedExecutable),
          '..',
          '@gltf-transform',
          'cli',
          'bin',
          'cli.js',
        ),
        ...args,
      ]
    : args
  const result = spawnSync(command, commandArgs, {
    encoding: 'utf8',
    windowsHide: true,
  })
  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim()
  if (result.status !== 0 || output.length === 0) {
    throw new Error(
      `Version command failed for ${resolvedExecutable}: ${output}`,
    )
  }
  return {
    executablePath: resolvedExecutable,
    executableSha256: sha256(resolvedExecutable),
    versionOutput: output,
  }
}

function requirePath(value, option) {
  if (!value) {
    throw new Error(`capture-toolchain requires --${option}`)
  }
  return resolve(value)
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

const evidence = {
  version: 1,
  tools: {
    blender: {
      name: 'Blender',
      expectedVersion: '4.5.11 LTS',
      sourceUrl:
        'https://download.blender.org/release/Blender4.5/blender-4.5.11-windows-x64.zip',
      license: 'GPL-3.0-or-later',
      archivePath: blenderArchive,
      archiveSha256: sha256(blenderArchive),
      ...runVersion(blenderPath, ['--version']),
    },
    toktx: {
      name: 'Khronos KTX-Software toktx',
      expectedVersion: '4.4.2',
      sourceUrl:
        'https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Windows-x64.exe',
      license: 'Apache-2.0',
      installerPath: ktxInstaller,
      installerSha256: sha256(ktxInstaller),
      ...runVersion(toktxPath, ['--version']),
    },
    gltfTransform: {
      name: '@gltf-transform/cli',
      expectedVersion: '4.4.1',
      sourceUrl:
        'https://registry.npmjs.org/@gltf-transform/cli/-/cli-4.4.1.tgz',
      license: 'MIT',
      archivePath: gltfTransformArchive,
      archiveSha256: sha256(gltfTransformArchive),
      ...runVersion(gltfTransformPath, ['--version']),
    },
    node: {
      name: 'Node.js',
      executablePath: process.execPath,
      executableSha256: sha256(process.execPath),
      versionOutput: process.version,
      license: 'MIT',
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

const output = resolve(values.output)
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ output, tools: Object.keys(evidence.tools) }))

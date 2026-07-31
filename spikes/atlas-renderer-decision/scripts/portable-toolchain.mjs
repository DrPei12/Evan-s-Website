import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'

export const PORTABLE_TOOLCHAIN_VERSION = 2

export const ASSET_TOOL_PINS = Object.freeze({
  blender: Object.freeze({
    name: 'Blender',
    expectedVersion: '4.5.11 LTS',
    sourceUrl:
      'https://download.blender.org/release/Blender4.5/blender-4.5.11-windows-x64.zip',
    license: 'GPL-3.0-or-later',
    distribution: {
      locator: {
        base: 'tool-root',
        path: 'downloads/blender-4.5.11-windows-x64.zip',
      },
      sha256: 'e11d3a8e4d4249be5a7db4a9325c1f670037d4233467c3b0bda181001efe44d3',
    },
    executable: {
      locator: {
        base: 'tool-root',
        path: 'Blender-4.5.11/blender-4.5.11-windows-x64/blender.exe',
      },
      sha256: '0949e462f677c3e341913a838c6e2f54cc1c811ccb6f281ae9b3ff5926a2b255',
    },
    versionCommand: { kind: 'direct', args: ['--version'] },
  }),
  toktx: Object.freeze({
    name: 'Khronos KTX-Software toktx',
    expectedVersion: '4.4.2',
    sourceUrl:
      'https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Windows-x64.exe',
    license: 'Apache-2.0',
    distribution: {
      locator: {
        base: 'tool-root',
        path: 'downloads/KTX-Software-4.4.2-Windows-x64.exe',
      },
      sha256: '1f323b0fec19794f5e6c0425a61d4b1da396872a10be862d105f4f4b2d2957fe',
    },
    executable: {
      locator: {
        base: 'tool-root',
        path: 'KTX-Software-4.4.2/bin/toktx.exe',
      },
      sha256: 'd6de473e340d1ad643146945c49b223e3ec7bc7a8a48b3f5f7698690f8eca5d5',
    },
    versionCommand: { kind: 'direct', args: ['--version'] },
  }),
  gltfTransform: Object.freeze({
    name: '@gltf-transform/cli',
    expectedVersion: '4.4.1',
    sourceUrl:
      'https://registry.npmjs.org/@gltf-transform/cli/-/cli-4.4.1.tgz',
    license: 'MIT',
    distribution: {
      locator: {
        base: 'tool-root',
        path: 'downloads/gltf-transform-cli-4.4.1.tgz',
      },
      sha256: '91a4f259d79c3ac0d76cf37b6506ad5bd0ff4f6334a33c57fe63df2ceb973c4d',
    },
    executable: {
      locator: {
        base: 'tool-root',
        path: 'gltf-transform/node_modules/.bin/gltf-transform.cmd',
      },
      sha256: 'feb295d094b59fee8d475aad4183bcf42b3743cc3c477ee87c901d6d97b52f44',
    },
    dependencyLock: {
      locator: {
        base: 'tool-root',
        path: 'gltf-transform/package-lock.json',
      },
      sha256: '5e13fc4144f199226a9bf2cf46275f48ef2826d8a52cd90f26cfbfcfa7d14106',
    },
    versionCommand: {
      kind: 'node-script',
      entrypoint: {
        locator: {
          base: 'tool-root',
          path: 'gltf-transform/node_modules/@gltf-transform/cli/bin/cli.js',
        },
        sha256: '27669e9019431082994bd676fbc03963ebc8ff7da734ee09f56604040cd61ade',
      },
      args: ['--version'],
    },
  }),
  node: Object.freeze({
    name: 'Node.js',
    expectedVersion: 'v24.14.0',
    license: 'MIT',
    executable: {
      locator: { base: 'current-node' },
      sha256: '63c259c81e5d472b5f11c8d506070130cb04a1ecf84b80377a34ed6ec9048088',
    },
    versionCommand: { kind: 'current-node', args: ['--version'] },
  }),
})

export const REQUIRED_ASSET_TOOLS = Object.freeze([
  'blender',
  'toktx',
  'gltfTransform',
  'node',
])

export const sha256File = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

function isWithin(root, candidate) {
  const child = relative(resolve(root), resolve(candidate))
  return (
    child === '' ||
    (!child.startsWith(`..${sep}`) && child !== '..' && !isAbsolute(child))
  )
}

export function createToolRootLocator(path, { toolRoot }) {
  const resolvedPath = resolve(path)
  const resolvedRoot = resolve(toolRoot)
  if (!isWithin(resolvedRoot, resolvedPath)) {
    throw new Error(
      `Asset tool path must be inside the provisioned tool root: ${resolvedPath}`,
    )
  }
  return {
    base: 'tool-root',
    path: relative(resolvedRoot, resolvedPath).replaceAll('\\', '/'),
  }
}

export function resolveToolLocator(locator, { toolRoot }) {
  if (!locator || typeof locator !== 'object') {
    throw new Error('Tool locator must be an object')
  }
  if (locator.base === 'current-node') {
    if (Object.keys(locator).some((key) => key !== 'base')) {
      throw new Error('current-node locator cannot contain a path')
    }
    return resolve(process.execPath)
  }
  if (locator.base !== 'tool-root') {
    throw new Error(`Unsupported tool locator base: ${locator.base}`)
  }
  if (
    typeof locator.path !== 'string' ||
    locator.path.length === 0 ||
    isAbsolute(locator.path)
  ) {
    throw new Error('tool-root locator requires a non-absolute path')
  }
  const root = resolve(toolRoot)
  const candidate = resolve(root, locator.path)
  if (!isWithin(root, candidate)) {
    throw new Error(`Tool locator escapes the provisioned root: ${locator.path}`)
  }
  return candidate
}

export function portableFileIdentity(path, { toolRoot }) {
  const resolvedPath = resolve(path)
  return {
    locator: createToolRootLocator(resolvedPath, { toolRoot }),
    sha256: sha256File(resolvedPath),
  }
}

function normalizedVersionOutput(result) {
  return `${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim()
}

export function runPortableVersionCommand(tool, { toolRoot }) {
  const executable = resolveToolLocator(tool.executable.locator, { toolRoot })
  const command = tool.versionCommand
  let launcher
  let args
  if (command.kind === 'direct') {
    launcher = executable
    args = command.args
  } else if (command.kind === 'current-node') {
    launcher = process.execPath
    args = command.args
  } else if (command.kind === 'node-script') {
    const entrypoint = resolveToolLocator(command.entrypoint.locator, {
      toolRoot,
    })
    launcher = process.execPath
    args = [entrypoint, ...command.args]
  } else {
    throw new Error(`Unsupported version command kind: ${command.kind}`)
  }
  const result = spawnSync(launcher, args, {
    encoding: 'utf8',
    windowsHide: true,
  })
  const output = normalizedVersionOutput(result)
  if (result.error || result.status !== 0 || output.length === 0) {
    throw new Error(
      `Version command failed for ${executable}: ${
        result.error?.message ?? output ?? `exit ${result.status}`
      }`,
    )
  }
  return output
}

function validSha256(value) {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
}

function sameCanonicalValue(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected)
}

export function canonicalToolDescriptorFailures(key, tool) {
  const pin = ASSET_TOOL_PINS[key]
  if (!pin) {
    return [`Unknown canonical asset tool: ${key}`]
  }
  const failures = []
  for (const field of ['name', 'expectedVersion', 'sourceUrl', 'license']) {
    if (tool?.[field] !== pin[field]) {
      failures.push(
        `${key} ${field} must be pinned to ${JSON.stringify(pin[field])}`,
      )
    }
  }
  for (const field of ['distribution', 'executable', 'dependencyLock']) {
    if (pin[field] === undefined) {
      if (tool?.[field] !== undefined) {
        failures.push(`${key} must not declare unexpected ${field}`)
      }
    } else if (!sameCanonicalValue(tool?.[field], pin[field])) {
      failures.push(`${key} ${field} differs from the canonical pin`)
    }
  }
  if (!sameCanonicalValue(tool?.versionCommand, pin.versionCommand)) {
    failures.push(`${key} versionCommand differs from the canonical pin`)
  }
  return failures
}

export function assertCanonicalToolDescriptor(key, tool) {
  const failures = canonicalToolDescriptorFailures(key, tool)
  if (failures.length > 0) {
    throw new Error(
      `Refusing to execute a noncanonical ${key} tool descriptor:\n${failures.join('\n')}`,
    )
  }
}

function inspectFileIdentity(identity, label, roots, failures) {
  let path
  try {
    path = resolveToolLocator(identity?.locator, roots)
  } catch (error) {
    failures.push(`${label} locator invalid: ${error.message}`)
    return undefined
  }
  if (!existsSync(path)) {
    failures.push(
      `${label} missing at ${path}; provision the pinned tools under ${resolve(
        roots.toolRoot,
      )}`,
    )
    return path
  }
  if (!validSha256(identity?.sha256)) {
    failures.push(`${label} does not record a SHA-256`)
    return path
  }
  const actual = sha256File(path)
  if (actual !== identity.sha256) {
    failures.push(
      `${label} SHA-256 mismatch: expected ${identity.sha256}, got ${actual}`,
    )
  }
  return path
}

export function inspectPortableToolchainEvidence(
  evidence,
  { toolRoot },
) {
  const roots = { toolRoot: resolve(toolRoot) }
  const failures = []
  const resolvedTools = {}
  if (evidence?.version !== PORTABLE_TOOLCHAIN_VERSION) {
    failures.push(
      `toolchain evidence version must be ${PORTABLE_TOOLCHAIN_VERSION}; regenerate portable evidence instead of reusing machine-absolute paths`,
    )
  }
  if (evidence?.locatorPolicy !== 'tool-root-relative') {
    failures.push('toolchain locatorPolicy must be tool-root-relative')
  }
  if (
    !sameCanonicalValue(
      Object.keys(evidence?.tools ?? {}).sort(),
      [...REQUIRED_ASSET_TOOLS].sort(),
    )
  ) {
    failures.push('toolchain evidence must contain exactly the canonical tools')
  }
  for (const key of REQUIRED_ASSET_TOOLS) {
    const tool = evidence?.tools?.[key]
    if (!tool) {
      failures.push(`toolchain evidence is missing ${key}`)
      continue
    }
    const pin = ASSET_TOOL_PINS[key]
    const toolFailureStart = failures.length
    failures.push(...canonicalToolDescriptorFailures(key, tool))
    for (const field of ['distribution', 'dependencyLock']) {
      if (pin[field] === undefined) {
        continue
      }
      inspectFileIdentity(pin[field], `${key} ${field}`, roots, failures)
    }
    if (pin.versionCommand.entrypoint) {
      inspectFileIdentity(
        pin.versionCommand.entrypoint,
        `${key} version entrypoint`,
        roots,
        failures,
      )
    }
    const executable = inspectFileIdentity(
      pin.executable,
      `${key} executable`,
      roots,
      failures,
    )
    if (executable) {
      resolvedTools[key] = executable
    }
    if (failures.length !== toolFailureStart) {
      continue
    }
    try {
      const liveOutput = runPortableVersionCommand(tool, roots)
      if (liveOutput !== tool.versionOutput) {
        failures.push(
          `${key} live version output differs from captured evidence`,
        )
      }
      if (!liveOutput.includes(tool.expectedVersion)) {
        failures.push(
          `${key} live version does not contain ${tool.expectedVersion}`,
        )
      }
    } catch (error) {
      failures.push(`${key} version check failed: ${error.message}`)
    }
  }
  return {
    ok: failures.length === 0,
    failures,
    resolvedTools,
  }
}

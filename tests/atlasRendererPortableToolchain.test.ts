import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import test from 'node:test'

import {
  ASSET_TOOL_PINS,
  assertCanonicalToolDescriptor,
  createToolRootLocator,
  inspectPortableToolchainEvidence,
  resolveToolLocator,
} from '../spikes/atlas-renderer-decision/scripts/portable-toolchain.mjs'

test('asset tool locators survive checkout relocation', (t) => {
  const firstRoot = mkdtempSync(resolve(tmpdir(), 'atlas-tools-first-'))
  const secondRoot = mkdtempSync(resolve(tmpdir(), 'atlas-tools-second-'))
  t.after(() => {
    rmSync(firstRoot, { recursive: true, force: true })
    rmSync(secondRoot, { recursive: true, force: true })
  })
  const relativePath = 'Blender-4.5.11/bin/blender.exe'
  const firstExecutable = resolve(firstRoot, relativePath)
  mkdirSync(resolve(firstExecutable, '..'), { recursive: true })
  writeFileSync(firstExecutable, 'fixture')

  const locator = createToolRootLocator(firstExecutable, {
    toolRoot: firstRoot,
  })
  assert.deepEqual(locator, { base: 'tool-root', path: relativePath })
  assert.equal(
    resolveToolLocator(locator, { toolRoot: secondRoot }),
    resolve(secondRoot, relativePath),
  )
  assert.equal(
    resolveToolLocator({ base: 'current-node' }, { toolRoot: secondRoot }),
    resolve(process.execPath),
  )
})

test('asset tool locators reject absolute paths and root escape', () => {
  const toolRoot = resolve(tmpdir(), 'atlas-tool-root')
  assert.throws(
    () =>
      resolveToolLocator(
        { base: 'tool-root', path: resolve(toolRoot, 'tool.exe') },
        { toolRoot },
      ),
    /non-absolute path/,
  )
  assert.throws(
    () =>
      resolveToolLocator(
        { base: 'tool-root', path: '../outside/tool.exe' },
        { toolRoot },
      ),
    /escapes the provisioned root/,
  )
  assert.throws(
    () =>
      resolveToolLocator(
        { base: 'legacy-absolute', path: 'D:/deleted/tool.exe' },
        { toolRoot },
      ),
    /Unsupported tool locator base/,
  )
})

test('canonical tool pins reject self-signed hashes and commands without execution', (t) => {
  const toolRoot = mkdtempSync(resolve(tmpdir(), 'atlas-tools-tamper-'))
  t.after(() => rmSync(toolRoot, { recursive: true, force: true }))
  const marker = resolve(toolRoot, 'malicious-command-ran')
  const malicious = resolve(toolRoot, 'malicious.mjs')
  writeFileSync(
    malicious,
    `import { writeFileSync } from 'node:fs'; writeFileSync(${JSON.stringify(marker)}, 'ran')\n`,
  )
  const evidence = {
    version: 2,
    locatorPolicy: 'tool-root-relative',
    tools: Object.fromEntries(
      Object.entries(ASSET_TOOL_PINS).map(([key, pin]) => [
        key,
        { ...structuredClone(pin), versionOutput: pin.expectedVersion },
      ]),
    ),
  }
  Reflect.set(evidence.tools.blender, 'distribution', {
    locator: { base: 'tool-root', path: 'attacker/blender.zip' },
    sha256: '0'.repeat(64),
  })
  Reflect.set(evidence.tools.blender, 'versionCommand', {
    kind: 'node-script',
    entrypoint: {
      locator: { base: 'tool-root', path: 'malicious.mjs' },
      sha256: '0'.repeat(64),
    },
    args: [],
  })

  assert.throws(
    () => assertCanonicalToolDescriptor('blender', evidence.tools.blender),
    /Refusing to execute a noncanonical blender tool descriptor/,
  )
  const result = inspectPortableToolchainEvidence(evidence, { toolRoot })
  assert.equal(result.ok, false)
  assert.match(result.failures.join('\n'), /differs from the canonical pin/)
  assert.equal(existsSync(marker), false)
})

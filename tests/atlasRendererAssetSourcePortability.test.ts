import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

test('Blender authoring stores portable image references', () => {
  const source = read(
    'spikes/atlas-renderer-decision/scripts/author-atlas-assets.py',
  )
  assert.match(source, /def make_external_image_paths_portable/)
  assert.equal(
    source.match(/make_external_image_paths_portable\(ROOT\)/g)?.length,
    2,
  )
  assert.match(source, /image\.filepath = f"\/\/{filename}"/)
  assert.match(source, /if not source\.is_file\(\):/)
})

test('Relic export reloads images relative to the active blend source', () => {
  const source = read(
    'spikes/atlas-renderer-decision/scripts/export-relic-assets.py',
  )
  assert.match(source, /source_root = Path\(bpy\.data\.filepath\)\.resolve\(\)\.parent/)
  assert.match(source, /image\.filepath = str\(source\)/)
  assert.match(source, /image\.reload\(\)/)
  assert.match(source, /image\.filepath = f"\/\/{filename}"/)
  assert.match(source, /Re-provision or rebuild the Atlas source asset/)
  assert.ok(
    source.indexOf('rebase_external_images()') <
      source.indexOf('export_selected(final_mesh)'),
  )
})

test('asset pipeline resolves checkouts with spaces through file URLs', () => {
  const scripts = [
    'scripts/verify-atlas-renderer-assets.mjs',
    'spikes/atlas-renderer-decision/scripts/build-page-manifest.mjs',
    'spikes/atlas-renderer-decision/scripts/record-asset-readiness.mjs',
    'spikes/atlas-renderer-decision/scripts/record-source-provenance.mjs',
    'spikes/atlas-renderer-decision/scripts/render-asset-review.mjs',
    'spikes/atlas-renderer-decision/scripts/verify-asset-reproducibility.mjs',
  ]
  for (const path of scripts) {
    const source = read(path)
    assert.doesNotMatch(source, /\.pathname\.replace/)
    assert.match(source, /fileURLToPath/)
  }

  const scriptUrl = new URL(
    'scripts/example.mjs',
    pathToFileURL(`${resolve('Atlas Copy')}\\`),
  )
  const decoded = fileURLToPath(new URL('..', scriptUrl))
  assert.match(decoded, /Atlas Copy/)
  assert.doesNotMatch(decoded, /%20/)
})

test('toolchain capture validates canonical identity before version execution', () => {
  const source = read(
    'spikes/atlas-renderer-decision/scripts/capture-toolchain.mjs',
  )
  assert.ok(
    source.indexOf('assertCanonicalToolDescriptor(key, tool)') <
      source.indexOf('runPortableVersionCommand(tool, { toolRoot })'),
  )
})

test('offline tool mode does not claim a clean transitive install', () => {
  const source = read(
    'spikes/atlas-renderer-decision/scripts/provision-asset-tools.mjs',
  )
  assert.match(
    source,
    /Offline mode only validates an already-provisioned canonical install/,
  )
  assert.match(source, /validated-existing-offline/)
  assert.doesNotMatch(source, /'ci',[\s\S]{0,180}'--offline'/)
})

import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const root = resolve(import.meta.dirname, '..')
const spikePackagePath = resolve(
  root,
  'spikes/atlas-renderer-decision/package.json',
)
const spikeLockPath = resolve(
  root,
  'spikes/atlas-renderer-decision/package-lock.json',
)
const spikeRequire = createRequire(spikePackagePath)

test('renderer verifiers use the pinned isolated Ajv implementation', () => {
  const packageJson = JSON.parse(readFileSync(spikePackagePath, 'utf8'))
  const packageLock = JSON.parse(readFileSync(spikeLockPath, 'utf8'))
  assert.equal(packageJson.devDependencies.ajv, '8.17.1')
  assert.equal(packageLock.packages['node_modules/ajv'].version, '8.17.1')
  assert.match(
    spikeRequire.resolve('ajv/dist/2020'),
    /spikes[\\/]atlas-renderer-decision[\\/]node_modules[\\/]ajv/,
  )
})

test('renderer roadmap keeps the practical R0 to Assets to R1 to user decision sequence', () => {
  const roadmap = readFileSync(
    resolve(
      root,
      'docs/atlas-deep-space/roadmap.md',
    ),
    'utf8',
  )
  const r0 = roadmap.indexOf('R0')
  const assets = roadmap.indexOf('Asset Readiness')
  const r1 = roadmap.indexOf('R1', r0 + 1)
  const decision = roadmap.indexOf('plain user renderer decision', r1)
  assert.ok(r0 >= 0)
  assert.ok(assets > r0)
  assert.ok(r1 > assets)
  assert.ok(decision > r1)
})

test('renderer plans record one plain decision artifact without auxiliary approval files', () => {
  const plans = [
    'docs/atlas-deep-space/roadmap.md',
    'docs/atlas-deep-space/plans/renderer-decision-spike.md',
    'docs/atlas-deep-space/plans/01-space-runtime-flight-slice.md',
  ].map((path) => readFileSync(resolve(root, path), 'utf8'))
  const text = plans.join('\n')

  assert.match(text, /renderer-decision\.json/)
  assert.doesNotMatch(text, /renderer-decision-context\.json/)
  assert.doesNotMatch(text, /environment-language-confirmation\.json/)
})

test('final release uses the renderer decision verifier without rerunning predecision assets', () => {
  const plan = readFileSync(
    resolve(
      root,
      'docs/atlas-deep-space/plans/05-six-planet-release.md',
    ),
    'utf8',
  )
  assert.match(plan, /verify-atlas-renderer-decision\.mjs/)
  const finalBlock = plan.match(/```powershell[\s\S]*?verify-atlas-renderer-decision\.mjs[\s\S]*?```/)?.[0] ?? ''
  assert.doesNotMatch(finalBlock, /verify-atlas-renderer-assets\.mjs/)
})

test('PC R1 and renderer decision have no active mobile dependency', () => {
  const active = [
    'scripts/verify-atlas-renderer-r1.mjs',
    'scripts/verify-atlas-renderer-decision.mjs',
  ].map((path) => readFileSync(resolve(root, path), 'utf8')).join('\n')
  assert.doesNotMatch(
    active,
    /verify-atlas-real-mobile-evidence|real-mobile-device-evidence|realMobile/,
  )

  const dormant = readFileSync(
    resolve(root, 'scripts/verify-atlas-real-mobile-evidence.mjs'),
    'utf8',
  )
  assert.match(dormant, /FUTURE MOBILE RE-ENTRY TOOL ONLY/)
  assert.doesNotMatch(dormant, /gate-r1-summary|gate-r1-evidence-bundle/)
})

test('renderer verifiers use only the Atlas Deep Space evidence root', () => {
  const files = [
    'scripts/run-atlas-renderer-r0.mjs',
    'scripts/verify-atlas-renderer-r0.mjs',
    'scripts/verify-atlas-renderer-assets.mjs',
    'scripts/verify-atlas-renderer-r1.mjs',
    'scripts/verify-atlas-renderer-decision.mjs',
  ]
  const active = files
    .map((path) => readFileSync(resolve(root, path), 'utf8'))
    .join('\n')
  assert.match(active, /docs\/atlas-deep-space\/evidence\/renderer-decision/)
  assert.doesNotMatch(active, /docs\/atlas-renderer-decision/)
})

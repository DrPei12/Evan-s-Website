import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

const candidateModuleUrl = new URL(
  '../src/space/candidateShell.ts',
  import.meta.url,
)

test('the existing R0 page remains dedicated to the R0 probe', () => {
  const r0Html = read('../index.html')

  assert.match(r0Html, /<title>Atlas Gate R0 Probe<\/title>/)
  assert.match(r0Html, /src="\/src\/r0\/main\.ts"/)
  assert.doesNotMatch(r0Html, /deep-space|src\/space\/main/)
})

test('Vite exposes R0 and Deep Space as separate HTML entries', () => {
  const config = read('../vite.config.ts')
  const deepSpaceHtmlUrl = new URL('../deep-space/index.html', import.meta.url)

  assert.equal(
    existsSync(fileURLToPath(deepSpaceHtmlUrl)),
    true,
    'deep-space/index.html must exist',
  )
  const deepSpaceHtml = read('../deep-space/index.html')

  assert.match(config, /rollupOptions/)
  assert.match(config, /r0:\s*resolve\(import\.meta\.dirname,\s*'index\.html'\)/)
  assert.match(
    config,
    /deepSpace:\s*resolve\(\s*import\.meta\.dirname,\s*'deep-space\/index\.html'/,
  )
  assert.match(config, /fs:\s*{[\s\S]*allow:/)
  assert.match(deepSpaceHtml, /id="deep-space-candidate"/)
  assert.match(deepSpaceHtml, /src="\/src\/space\/main\.ts"/)
  assert.doesNotMatch(deepSpaceHtml, /src\/r0\/main/)
})

test('candidate shell snapshots cover explicit observable states immutably', async () => {
  assert.equal(
    existsSync(fileURLToPath(candidateModuleUrl)),
    true,
    'candidateShell.ts must exist',
  )
  const candidate = await import(candidateModuleUrl.href)

  const compatibility = candidate.createCandidateShellSnapshot(
    'compatibility',
    'Checking WebGPU support',
  )
  const loading = candidate.transitionCandidateShell(compatibility, {
    status: 'loading',
    message: 'Loading candidate runtime',
  })
  const error = candidate.transitionCandidateShell(loading, {
    status: 'error',
    message: 'adapter-unavailable',
  })
  const ready = candidate.transitionCandidateShell(error, {
    status: 'ready',
    message: 'Candidate runtime ready',
  })

  assert.equal(compatibility.status, 'compatibility')
  assert.equal(loading.status, 'loading')
  assert.equal(error.status, 'error')
  assert.equal(ready.status, 'ready')
  assert.equal(compatibility.status, 'compatibility')
  assert.notEqual(compatibility, loading)

  assert.deepEqual(JSON.parse(candidate.renderCandidateToText(ready)), {
    schemaVersion: 'atlas-deep-space-candidate-text/v1',
    candidate: 'Candidate S',
    isolation: 'renderer-decision-isolated',
    runtime: {
      status: 'ready',
      message: 'Candidate runtime ready',
      canvasCount: 0,
      renderer: 'not-created',
    },
    target: null,
  })
})

test('the shell reserves one empty canvas boundary without creating a renderer', () => {
  assert.equal(
    existsSync(fileURLToPath(candidateModuleUrl)),
    true,
    'candidateShell.ts must exist',
  )
  const shell = read('../src/space/candidateShell.ts')
  const main = read('../src/space/main.ts')
  const combined = `${shell}\n${main}`

  assert.match(shell, /atlasDeepSpaceCandidate/)
  assert.match(shell, /canvasMount/)
  assert.match(shell, /rendererDecisionIsolation/)
  assert.match(main, /window\.render_game_to_text/)
  assert.doesNotMatch(
    combined,
    /@sparkjsdev\/spark|@dimforge\/rapier|three\/webgpu|WebGPURenderer|WebGLRenderer/,
  )
  assert.doesNotMatch(combined, /createElement\(['"]canvas['"]\)/)
  assert.doesNotMatch(combined, /appendChild\([^)]*canvas/)
})

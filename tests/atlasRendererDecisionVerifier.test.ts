import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { verifyAtlasRendererDecision } from '../scripts/verify-atlas-renderer-decision.mjs'

test('renderer decision verifier stops cleanly before a user decision exists', async () => {
  const docsRoot = mkdtempSync(join(tmpdir(), 'atlas-decision-empty-'))
  const result = await verifyAtlasRendererDecision({ docsRoot })
  assert.deepEqual(result.failures, ['renderer-decision-missing'])
})

test('renderer decision verifier uses one decision artifact plus R0, Assets, and R1', async () => {
  const docsRoot = mkdtempSync(join(tmpdir(), 'atlas-decision-paths-'))
  writeFileSync(
    join(docsRoot, 'renderer-decision.json'),
    '{"status":"selected"}\n',
  )
  const result = await verifyAtlasRendererDecision({ docsRoot })
  const message = result.failures.join('\n')
  for (const required of [
    'gate-r0-capabilities.json',
    'asset-readiness.json',
    'gate-r1-summary.json',
  ]) {
    assert.match(message, new RegExp(required.replace('.', '\\.')))
  }
  assert.doesNotMatch(message, /renderer-decision-context\.json/)
  assert.doesNotMatch(message, /environment-language-confirmation\.json/)
})

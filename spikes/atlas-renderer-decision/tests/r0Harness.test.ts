import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

test('R0 identifies test assets as probe-only and never as final visual evidence', () => {
  const assets = read('../src/r0/ProbeOnlyAssets.ts')
  assert.match(assets, /purpose: 'r0-probe-only'/)
  assert.match(assets, /licenseUrl/)
  assert.match(assets, /sha256/)
  assert.doesNotMatch(
    assets,
    /asset-readiness.*passed|userVisualApproval:\s*true/,
  )
})

test('the request ledger records Range, order, bytes, abort, and close', () => {
  const ledger = read('../src/server/requestLedger.ts')
  for (const field of [
    'range',
    'sequence',
    'bytesWritten',
    'clientAborted',
    'closedAt',
  ]) {
    assert.match(ledger, new RegExp(field))
  }
  assert.match(ledger, /Accept-Ranges/)
  assert.match(ledger, /Content-Range/)
})

test('Spark remains isolated from the root package', () => {
  const rootPackage = JSON.parse(read('../../../package.json')) as {
    dependencies?: Record<string, string>
  }
  const spikePackage = JSON.parse(read('../package.json')) as {
    dependencies?: Record<string, string>
  }
  assert.equal(rootPackage.dependencies?.['@sparkjsdev/spark'], undefined)
  assert.equal(spikePackage.dependencies?.['@sparkjsdev/spark'], '2.1.0')
})

import assert from 'node:assert/strict'
import test from 'node:test'

import { resolveLegacyKnowledgeRequest } from '../src/lib/legacyKnowledgeRedirects.ts'

test('legacy entry links permanently target the private world state', () => {
  assert.deepEqual(resolveLegacyKnowledgeRequest({ planet: 'rag', continent: 'local-first-wiki-workflow', entry: 'local-first-wiki-second-brain' }), {
    kind: 'redirect',
    href: '/knowledge/rag?stop=evidence-stacks&node=local-first-wiki-second-brain',
  })
})

test('legacy planet links target the mapped world area', () => {
  assert.deepEqual(resolveLegacyKnowledgeRequest({ planet: 'developer-tools', continent: 'debugging-error-repair' }), {
    kind: 'redirect',
    href: '/knowledge/developer-tools?zone=diagnostic-conservatory',
  })
})

test('legacy claim links target the independent Judgment Map', () => {
  const resolved = resolveLegacyKnowledgeRequest({ planet: 'rag', claim: 'claim-rag-knowledge-compilation' })
  assert.equal(resolved.kind, 'redirect')
  if (resolved.kind === 'redirect') assert.equal(resolved.href, '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation')
})

test('invalid legacy state stays on orbit with an explanation', () => {
  const resolved = resolveLegacyKnowledgeRequest({ planet: 'missing', entry: 'missing' })
  assert.equal(resolved.kind, 'orbit')
  if (resolved.kind === 'orbit') assert.ok(resolved.invalidReason)
})

test('cross-domain claim membership does not create a foreign Judgment Map link', () => {
  const resolved = resolveLegacyKnowledgeRequest({ planet: 'personal-systems', claim: 'claim-rag-knowledge-compilation' })
  assert.equal(resolved.kind, 'orbit')
  if (resolved.kind === 'orbit') assert.ok(resolved.invalidReason)
})

test('an empty request remains the orbit hub', () => {
  assert.deepEqual(resolveLegacyKnowledgeRequest({}), { kind: 'orbit' })
})

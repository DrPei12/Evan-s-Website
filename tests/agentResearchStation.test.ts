import assert from 'node:assert/strict'
import test from 'node:test'

import {
  getAtlasPlanet,
  getEntriesForPlanet,
} from '../src/lib/knowledgeAtlas.ts'
import {
  AGENT_LABS,
  AGENT_TRACE_NODES,
} from '../src/lib/knowledge-worlds/agentResearchData.ts'
import { getAgentResearchProjection } from '../src/lib/knowledge-worlds/agentResearchProjection.ts'

test('agent research station defines the six approved labs', () => {
  assert.deepEqual(
    AGENT_LABS.map((lab) => lab.slug),
    [
      'mission-control',
      'architecture-lab',
      'memory-vault',
      'tool-bay',
      'multi-agent-simulation',
      'field-operations',
    ]
  )
  assert.equal(new Set(AGENT_LABS.map((lab) => lab.slug)).size, 6)
})

test('agent research nodes cover every public AI Agents entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('ai-agents').map((entry) => entry.slug)
  )
  const placed = new Set(AGENT_TRACE_NODES.map((node) => node.entrySlug))

  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('agent research station has unique node ids and canonical content', () => {
  const projection = getAgentResearchProjection()

  assert.equal(
    new Set(projection.nodes.map((node) => node.id)).size,
    projection.nodes.length
  )
  assert.ok(
    projection.nodes.every((node) => node.entry.slug === node.entrySlug)
  )
})

test('every legacy AI Agents continent maps to a lab', () => {
  const legacy =
    getAtlasPlanet('ai-agents')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    AGENT_LABS.flatMap((lab) => lab.legacyContinentSlugs)
  )

  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

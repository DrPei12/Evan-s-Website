import assert from 'node:assert/strict'
import test from 'node:test'

import {
  parseAgentResearchState,
  serializeAgentResearchState,
} from '../src/components/knowledge-worlds/agent-research-station/agentResearchRouting.ts'
import {
  disposeAgentResearchResources,
  filterAgentResearchNodes,
  selectAgentResearchPresentation,
} from '../src/components/knowledge-worlds/agent-research-station/agentResearchRuntime.ts'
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

test('agent routing restores a trace inside its requested lab', () => {
  assert.deepEqual(
    parseAgentResearchState(
      '?lab=field-operations&trace=errorpare-debug-loop'
    ),
    {
      labSlug: 'field-operations',
      traceSlug: 'errorpare-debug-loop',
      invalidReason: undefined,
    }
  )
})

test('agent routing keeps a valid lab when its trace is absent there', () => {
  const state = parseAgentResearchState(
    '?lab=mission-control&trace=multi-agent-team-patterns'
  )

  assert.equal(state.labSlug, 'mission-control')
  assert.equal(state.traceSlug, undefined)
  assert.match(state.invalidReason ?? '', /not available in mission-control/)
})

test('agent routing recovers an invalid lab at Mission Control', () => {
  const state = parseAgentResearchState('?lab=unknown&trace=unknown')

  assert.equal(state.labSlug, 'mission-control')
  assert.equal(state.traceSlug, undefined)
  assert.ok(state.invalidReason)
})

test('agent routing serializes only lab and trace vocabulary', () => {
  assert.equal(
    serializeAgentResearchState({
      labSlug: 'architecture-lab',
      traceSlug: 'agent-harness-before-autonomy',
    }),
    '/knowledge/ai-agents?lab=architecture-lab&trace=agent-harness-before-autonomy'
  )
})

test('research terminal searches canonical trace content', () => {
  const matches = filterAgentResearchNodes(
    getAgentResearchProjection().nodes,
    {
      query: 'Errorpare',
      rig: 'tool-call',
      status: 'in-practice',
    }
  )
  assert.deepEqual(
    matches.map((node) => node.id),
    ['trace-errorpare-loop']
  )
})

test('agent station selects independent semantic paths', () => {
  assert.equal(
    selectAgentResearchPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'scene'
  )
  assert.equal(
    selectAgentResearchPresentation({
      compact: true,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'terminal'
  )
  assert.equal(
    selectAgentResearchPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: true,
    }),
    'recovery'
  )
})

test('agent station cleanup disposes every owned resource once', () => {
  const calls: string[] = []
  disposeAgentResearchResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

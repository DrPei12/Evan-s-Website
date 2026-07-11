import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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

test('agent terminal and trace detail keep canonical content semantic', () => {
  const fallbackSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/agent-research-station/AgentResearchFallback.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const detailSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/agent-research-station/AgentTraceDetail.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(fallbackSource, /Agent Research Terminal/)
  assert.match(fallbackSource, /AGENT_LABS\.map/)
  assert.match(fallbackSource, /filterAgentResearchNodes/)
  assert.match(fallbackSource, /data-agent-trace-id/)
  assert.match(fallbackSource, /role="status"/)
  assert.match(detailSource, /<article/)
  assert.match(detailSource, /entry\.judgment/)
  assert.match(detailSource, /entry\.sourceLinks/)
  assert.match(detailSource, /entry\.relatedPostSlugs/)
  assert.match(detailSource, /entry\.relatedProjectSlugs/)
  assert.match(detailSource, /focus\(\)/)
})

test('agent laboratory scene owns a bounded disposable WebGL lifecycle', () => {
  const sceneSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/agent-research-station/AgentResearchScene.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(sceneSource, /AGENT_LABS/)
  assert.match(sceneSource, /getContext\('webgl2'/)
  assert.match(sceneSource, /Math\.min\(window\.devicePixelRatio, 1\.6\)/)
  assert.match(sceneSource, /IntersectionObserver/)
  assert.match(sceneSource, /visibilitychange/)
  assert.match(sceneSource, /disposeAgentResearchResources/)
  assert.match(sceneSource, /aria-hidden="true"/)
})

test('AI Agents route owns local state and a client-safe projection', () => {
  const worldSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/agent-research-station/AgentResearchWorld.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const pageSource = readFileSync(
    new URL('../src/app/knowledge/ai-agents/page.tsx', import.meta.url),
    'utf8'
  )
  const dataSource = readFileSync(
    new URL('../src/lib/knowledge-worlds/agentResearchData.ts', import.meta.url),
    'utf8'
  )
  const navbarSource = readFileSync(
    new URL('../src/components/Navbar.tsx', import.meta.url),
    'utf8'
  )

  assert.match(worldSource, /data-atlas-world="ai-agents"/)
  assert.match(worldSource, /parseAgentResearchState/)
  assert.match(worldSource, /selectAgentResearchPresentation/)
  assert.match(worldSource, /router\.push/)
  assert.match(worldSource, /presentation === 'scene'/)
  assert.match(worldSource, /<AgentResearchFallback/)
  assert.match(worldSource, /<AgentTraceDetail/)
  assert.match(pageSource, /agentResearchProjection/)
  assert.doesNotMatch(dataSource, /knowledgeAtlas\.ts/)
  assert.doesNotMatch(dataSource, /node:fs|child_process/)
  assert.match(navbarSource, /knowledge\/ai-agents/)
})

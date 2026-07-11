# AI Agents Research Station Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/knowledge/ai-agents` as an independent research station with six laboratories, mission-oriented navigation, trace inspection, and complete semantic fallback paths.

**Architecture:** A world-owned projection maps canonical AI Agents entries into research labs and trace stations. The route owns `lab` and `trace` parsing, a laboratory Three.js runtime, a terminal-style mobile and reduced-motion experience, and an independent no-WebGL recovery mode.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Three.js, CSS Modules, Node test runner, Playwright.

---

### Task 1: Define the research-station projection

**Files:**
- Create: `src/lib/knowledge-worlds/agentResearchData.ts`
- Create: `tests/agentResearchStation.test.ts`

- [ ] **Step 1: Write failing projection tests**

Create `tests/agentResearchStation.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  getAtlasPlanet,
  getEntriesForPlanet,
} from '../src/lib/knowledgeAtlas.ts'
import {
  AGENT_LABS,
  AGENT_TRACE_NODES,
  getAgentResearchProjection,
} from '../src/lib/knowledge-worlds/agentResearchData.ts'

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
  assert.ok(projection.nodes.every((node) => node.entry.slug === node.entrySlug))
})

test('every legacy AI Agents continent maps to a lab', () => {
  const legacy = getAtlasPlanet('ai-agents')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(AGENT_LABS.flatMap((lab) => lab.legacyContinentSlugs))

  assert.ok(legacy.every((slug) => mapped.has(slug)))
})
```

- [ ] **Step 2: Verify the tests fail**

```powershell
node --test tests/agentResearchStation.test.ts
```

Expected: FAIL because `agentResearchData.ts` does not exist.

- [ ] **Step 3: Implement world-owned data**

Create `src/lib/knowledge-worlds/agentResearchData.ts`:

```ts
import { getEntriesForPlanet } from '../knowledgeAtlas.ts'
import type { AtlasEntry, LocaleText } from '../knowledgeAtlasTypes.ts'

export type AgentLabSlug =
  | 'mission-control'
  | 'architecture-lab'
  | 'memory-vault'
  | 'tool-bay'
  | 'multi-agent-simulation'
  | 'field-operations'

export type AgentLab = {
  slug: AgentLabSlug
  title: LocaleText
  legacyContinentSlugs: string[]
  grid: readonly [number, number]
}

export type AgentTraceNode = {
  id: string
  labSlug: AgentLabSlug
  entrySlug: string
  rig: 'mission' | 'architecture' | 'memory' | 'tool-call' | 'simulation' | 'field-log'
  position: readonly [number, number, number]
}

export const AGENT_LABS: AgentLab[] = [
  { slug: 'mission-control', title: { en: 'Mission Control', zh: '任务控制台' }, legacyContinentSlugs: ['agent-models'], grid: [0, 0] },
  { slug: 'architecture-lab', title: { en: 'Architecture Lab', zh: '架构实验室' }, legacyContinentSlugs: ['agent-architecture'], grid: [1, 0] },
  { slug: 'memory-vault', title: { en: 'Memory Vault', zh: '记忆库' }, legacyContinentSlugs: ['agent-memory'], grid: [2, 0] },
  { slug: 'tool-bay', title: { en: 'Tool Bay', zh: '工具舱' }, legacyContinentSlugs: ['skills-mcp-recommendations'], grid: [0, 1] },
  { slug: 'multi-agent-simulation', title: { en: 'Multi-Agent Simulation', zh: '多 Agent 模拟室' }, legacyContinentSlugs: ['multi-agent-work-patterns'], grid: [1, 1] },
  { slug: 'field-operations', title: { en: 'Field Operations', zh: '现场行动室' }, legacyContinentSlugs: ['agent-product-workflows'], grid: [2, 1] },
]

export const AGENT_TRACE_NODES: AgentTraceNode[] = [
  { id: 'mission-bounded-autonomy', labSlug: 'mission-control', entrySlug: 'agent-harness-before-autonomy', rig: 'mission', position: [-4, 0.8, 1] },
  { id: 'rig-agent-harness', labSlug: 'architecture-lab', entrySlug: 'agent-harness-before-autonomy', rig: 'architecture', position: [0, 0.8, 1] },
  { id: 'specimen-team-memory', labSlug: 'memory-vault', entrySlug: 'multi-agent-team-patterns', rig: 'memory', position: [4, 0.8, 1] },
  { id: 'trace-errorpare-loop', labSlug: 'tool-bay', entrySlug: 'errorpare-debug-loop', rig: 'tool-call', position: [-4, 0.8, -3] },
  { id: 'simulation-team-patterns', labSlug: 'multi-agent-simulation', entrySlug: 'multi-agent-team-patterns', rig: 'simulation', position: [0, 0.8, -3] },
  { id: 'field-log-error-repair', labSlug: 'field-operations', entrySlug: 'errorpare-debug-loop', rig: 'field-log', position: [4, 0.8, -3] },
]

export type ResolvedAgentTraceNode = AgentTraceNode & { entry: AtlasEntry }

export function getAgentResearchProjection() {
  const entries = getEntriesForPlanet('ai-agents')
  const entryBySlug = new Map(entries.map((entry) => [entry.slug, entry]))
  const nodes: ResolvedAgentTraceNode[] = AGENT_TRACE_NODES.map((node) => {
    const entry = entryBySlug.get(node.entrySlug)
    if (!entry) throw new Error(`Missing AI Agents entry ${node.entrySlug}`)
    return { ...node, entry }
  })

  return { labs: AGENT_LABS, nodes }
}
```

- [ ] **Step 4: Run the projection tests**

```powershell
node --test tests/agentResearchStation.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the projection**

```powershell
git add src/lib/knowledge-worlds/agentResearchData.ts tests/agentResearchStation.test.ts
git commit -m "Map AI agent knowledge into research labs"
```

### Task 2: Implement independent lab and trace URL state

**Files:**
- Create: `src/components/knowledge-worlds/agent-research-station/agentResearchRouting.ts`
- Modify: `tests/agentResearchStation.test.ts`

- [ ] **Step 1: Add failing routing tests**

Append to the test file:

```ts
import {
  parseAgentResearchState,
  serializeAgentResearchState,
} from '../src/components/knowledge-worlds/agent-research-station/agentResearchRouting.ts'

test('agent routing restores a trace inside its requested lab', () => {
  assert.deepEqual(
    parseAgentResearchState('?lab=field-operations&trace=errorpare-debug-loop'),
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
```

- [ ] **Step 2: Run the tests and verify failure**

```powershell
node --test tests/agentResearchStation.test.ts
```

Expected: FAIL because the routing module does not exist.

- [ ] **Step 3: Implement the route parser and serializer**

Create `agentResearchRouting.ts`:

```ts
import {
  AGENT_LABS,
  AGENT_TRACE_NODES,
  type AgentLabSlug,
} from '../../../lib/knowledge-worlds/agentResearchData.ts'

export type AgentResearchState = {
  labSlug: AgentLabSlug
  traceSlug?: string
  invalidReason?: string
}

export function parseAgentResearchState(
  input: string | URLSearchParams
): AgentResearchState {
  const params = typeof input === 'string'
    ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
    : input
  const requestedLab = params.get('lab')
  const requestedTrace = params.get('trace')
  const lab = AGENT_LABS.find((candidate) => candidate.slug === requestedLab)

  if (requestedLab && !lab) {
    return {
      labSlug: 'mission-control',
      invalidReason: `Unknown research lab ${requestedLab}.`,
    }
  }

  const baseLab = lab?.slug ?? 'mission-control'
  if (!requestedTrace) {
    return { labSlug: baseLab, invalidReason: undefined }
  }

  const trace = AGENT_TRACE_NODES.find(
    (candidate) =>
      candidate.labSlug === baseLab && candidate.entrySlug === requestedTrace
  )

  return trace
    ? {
        labSlug: baseLab,
        traceSlug: trace.entrySlug,
        invalidReason: undefined,
      }
    : {
        labSlug: baseLab,
        invalidReason: `Trace ${requestedTrace} is not available in ${baseLab}.`,
      }
}

export function serializeAgentResearchState(
  state: Pick<AgentResearchState, 'labSlug' | 'traceSlug'>
) {
  const params = new URLSearchParams({ lab: state.labSlug })
  if (state.traceSlug) params.set('trace', state.traceSlug)
  return `/knowledge/ai-agents?${params.toString()}`
}
```

- [ ] **Step 4: Verify routing**

```powershell
node --test tests/agentResearchStation.test.ts
```

Expected: 8 tests pass.

- [ ] **Step 5: Commit independent routing**

```powershell
git add src/components/knowledge-worlds/agent-research-station/agentResearchRouting.ts tests/agentResearchStation.test.ts
git commit -m "Give the agent station independent route state"
```

### Task 3: Add terminal search, presentation selection, and cleanup contracts

**Files:**
- Create: `src/components/knowledge-worlds/agent-research-station/agentResearchRuntime.ts`
- Modify: `tests/agentResearchStation.test.ts`

- [ ] **Step 1: Add failing runtime tests**

Append:

```ts
import {
  disposeAgentResearchResources,
  filterAgentResearchNodes,
  selectAgentResearchPresentation,
} from '../src/components/knowledge-worlds/agent-research-station/agentResearchRuntime.ts'

test('research terminal searches canonical trace content', () => {
  const matches = filterAgentResearchNodes(getAgentResearchProjection().nodes, {
    query: 'Errorpare',
    rig: 'tool-call',
    status: 'in-practice',
  })
  assert.deepEqual(matches.map((node) => node.id), ['trace-errorpare-loop'])
})

test('agent station selects independent semantic paths', () => {
  assert.equal(
    selectAgentResearchPresentation({ compact: false, reducedMotion: false, webglUnavailable: false }),
    'scene'
  )
  assert.equal(
    selectAgentResearchPresentation({ compact: true, reducedMotion: false, webglUnavailable: false }),
    'terminal'
  )
  assert.equal(
    selectAgentResearchPresentation({ compact: false, reducedMotion: false, webglUnavailable: true }),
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
```

- [ ] **Step 2: Implement the route-local runtime helpers**

Create `agentResearchRuntime.ts`:

```ts
import type { AtlasStatus } from '../../../lib/knowledgeAtlasTypes.ts'
import type {
  AgentLabSlug,
  AgentTraceNode,
  ResolvedAgentTraceNode,
} from '../../../lib/knowledge-worlds/agentResearchData.ts'

export type AgentResearchPresentation = 'scene' | 'terminal' | 'recovery'

export function selectAgentResearchPresentation(input: {
  compact: boolean
  reducedMotion: boolean
  webglUnavailable: boolean
}): AgentResearchPresentation {
  if (input.webglUnavailable) return 'recovery'
  if (input.compact || input.reducedMotion) return 'terminal'
  return 'scene'
}

export function filterAgentResearchNodes(
  nodes: ResolvedAgentTraceNode[],
  filters: {
    query?: string
    labSlug?: AgentLabSlug | 'all'
    rig?: AgentTraceNode['rig'] | 'all'
    status?: AtlasStatus | 'all'
  }
) {
  const needle = filters.query?.trim().toLocaleLowerCase() ?? ''
  return nodes.filter(({ entry, labSlug, rig }) => {
    const searchable = [
      entry.slug,
      entry.title.en,
      entry.title.zh,
      entry.summary.en,
      entry.summary.zh,
      rig,
    ].join(' ').toLocaleLowerCase()
    return (
      (!needle || searchable.includes(needle)) &&
      (!filters.labSlug || filters.labSlug === 'all' || labSlug === filters.labSlug) &&
      (!filters.rig || filters.rig === 'all' || rig === filters.rig) &&
      (!filters.status || filters.status === 'all' || entry.status === filters.status)
    )
  })
}

type Disposable = { dispose: () => void }

export function disposeAgentResearchResources(resources: {
  geometries: Disposable[]
  materials: Disposable[]
  renderer: Disposable
}) {
  resources.geometries.forEach((item) => item.dispose())
  resources.materials.forEach((item) => item.dispose())
  resources.renderer.dispose()
}
```

- [ ] **Step 3: Verify the runtime contract**

```powershell
node --test tests/agentResearchStation.test.ts
```

Expected: 11 tests pass.

- [ ] **Step 4: Commit the runtime helpers**

```powershell
git add src/components/knowledge-worlds/agent-research-station/agentResearchRuntime.ts tests/agentResearchStation.test.ts
git commit -m "Test the agent station terminal and cleanup paths"
```

### Task 4: Build the independent terminal and trace detail

**Files:**
- Create: `src/components/knowledge-worlds/agent-research-station/AgentResearchFallback.tsx`
- Create: `src/components/knowledge-worlds/agent-research-station/AgentTraceDetail.tsx`
- Create: `src/components/knowledge-worlds/agent-research-station/agentResearch.module.css`

- [ ] **Step 1: Implement the research terminal**

`AgentResearchFallback.tsx` must render a semantic `section` containing:

- an `h2` named “Agent Research Terminal”;
- controlled query, laboratory, rig/failure-mode, and status filters passed to `filterAgentResearchNodes`;
- six lab links serialized by `serializeAgentResearchState`;
- a result list limited to the active lab when all filters are at defaults and searchable across labs when query or a category filter is active;
- trace links that include both the owning `labSlug` and `entrySlug`;
- `aria-current="page"`, visible focus styles, Orbit, and Judgment Map links;
- a distinct recovery notice when `presentation === 'recovery'`.

Use this exact prop contract:

```tsx
export function AgentResearchFallback({
  activeLabSlug,
  nodes,
  language,
  recovery,
}: {
  activeLabSlug: AgentLabSlug
  nodes: ResolvedAgentTraceNode[]
  language: 'en' | 'zh'
  recovery: boolean
})
```

- [ ] **Step 2: Implement semantic trace detail**

`AgentTraceDetail.tsx` renders an `article` with the canonical title, summary, judgment, status, last-updated date, source links, related posts, and related projects. The close link serializes `{ labSlug: node.labSlug }` without `traceSlug`; focus lands on the article heading when opened and returns to the originating trace link when closed.

- [ ] **Step 3: Add world-exclusive styles**

Create `agentResearch.module.css` with `.world`, `.stationHeader`, `.terminal`, `.labGrid`, `.traceList`, `.detail`, `.scene`, `.warning`, and `.recovery`. Use a cool steel/indigo lab palette, sufficient contrast in both site theme contexts, 44-pixel minimum touch targets, visible `:focus-visible` outlines, and a `prefers-reduced-motion` block that removes transitions. Do not edit global styles.

- [ ] **Step 4: Verify compilation**

```powershell
npm run lint
npm run build
```

Expected: both commands exit `0` after Task 6 imports these components.

- [ ] **Step 5: Commit the semantic station**

```powershell
git add src/components/knowledge-worlds/agent-research-station
git commit -m "Build the agent research terminal experience"
```

### Task 5: Build the laboratory Three.js runtime

**Files:**
- Create: `src/components/knowledge-worlds/agent-research-station/AgentResearchScene.tsx`

- [ ] **Step 1: Implement a station-specific scene**

`AgentResearchScene.tsx` is a client component with this exact public contract:

```tsx
export function AgentResearchScene({
  activeLabSlug,
  onSelectLab,
  onUnavailable,
}: {
  activeLabSlug: AgentLabSlug
  onSelectLab: (slug: AgentLabSlug) => void
  onUnavailable: () => void
})
```

The effect must create six room frames from `AGENT_LABS.grid`, add a central mission table, use raycasting to select a lab, and visually emphasize `activeLabSlug`. Cap pixel ratio at `1.6`. Pause rendering on `document.hidden` and when an `IntersectionObserver` reports the host outside the viewport. Register resize, pointer, visibility, and observer handlers inside the effect. On unmount, cancel the frame, remove all handlers, disconnect the observer, call `disposeAgentResearchResources`, remove the renderer canvas, and clear the host. If renderer creation throws, call `onUnavailable` exactly once and render no canvas.

- [ ] **Step 2: Keep canvas supplemental**

Mark the scene host `aria-hidden="true"`. Lab navigation and trace content remain in semantic controls rendered by the world owner; no canonical title, summary, judgment, or source may be drawn only into WebGL.

- [ ] **Step 3: Verify the scene**

```powershell
npm run lint
npm run build
```

Expected: no TypeScript, React hook, Three.js, or accessibility lint errors.

- [ ] **Step 4: Commit the scene**

```powershell
git add src/components/knowledge-worlds/agent-research-station/AgentResearchScene.tsx
git commit -m "Render the independent agent research station"
```

### Task 6: Integrate the AI Agents route and local recovery UI

**Files:**
- Create: `src/components/knowledge-worlds/agent-research-station/AgentResearchWorld.tsx`
- Create: `src/app/knowledge/ai-agents/page.tsx`
- Create: `src/app/knowledge/ai-agents/error.tsx`
- Create: `src/app/knowledge/ai-agents/loading.tsx`

- [ ] **Step 1: Build the client route owner**

`AgentResearchWorld.tsx` must render one root `<main data-atlas-world="ai-agents">` with a first-focusable “Skip spatial navigation” link targeting the always-present semantic lab and trace navigation, parse `useSearchParams()` with `parseAgentResearchState`, own the route-local language, compact, reduced-motion, and WebGL-unavailable state, and use `selectAgentResearchPresentation`. Define `navigate(state: Pick<AgentResearchState, 'labSlug' | 'traceSlug'>)` to call `router.push(serializeAgentResearchState(state), { scroll: false })`; lab actions pass `{ labSlug }` and trace actions pass `{ labSlug: node.labSlug, traceSlug: node.entrySlug }`. It always renders semantic lab navigation; it renders `AgentResearchScene` only in `scene`, `AgentResearchFallback` in `terminal` and `recovery`, `AgentTraceDetail` for a resolved trace, and `invalidReason` inside `role="status"`. Include direct links to `/knowledge` and `/knowledge/judgments?planet=ai-agents`.

- [ ] **Step 2: Create the server route**

Create `src/app/knowledge/ai-agents/page.tsx`:

```tsx
import type { Metadata } from 'next'

import AgentResearchWorld from '@/components/knowledge-worlds/agent-research-station/AgentResearchWorld'
import { getAgentResearchProjection } from '@/lib/knowledge-worlds/agentResearchData'

export const metadata: Metadata = {
  title: 'AI Agents Research Station | Knowledge Atlas',
  description: 'Inspect agent architectures, traces, tools, memory, and field operations.',
  alternates: { canonical: '/knowledge/ai-agents' },
}

export default function AIAgentsWorldPage() {
  return <AgentResearchWorld projection={getAgentResearchProjection()} />
}
```

- [ ] **Step 3: Add local loading and error states**

`loading.tsx` renders a semantic station boot panel. `error.tsx` is a client component with Retry, Mission Control, Orbit, and Judgment Map actions. It must use its own copy and CSS and must not import another world's fallback or error component.

- [ ] **Step 4: Verify route integration**

```powershell
node --test tests/agentResearchStation.test.ts
npm run lint
npm run build
```

Expected: 11 targeted tests pass and the production route list includes `/knowledge/ai-agents`.

- [ ] **Step 5: Commit the route**

```powershell
git add src/app/knowledge/ai-agents src/components/knowledge-worlds/agent-research-station
git commit -m "Open the AI Agents research station route"
```

### Task 7: Complete browser and visual acceptance

**Files:**
- Artifacts: `output/playwright/atlas-six-worlds/ai-agents-*.png`

- [ ] **Step 1: Verify a valid field trace**

Open `http://127.0.0.1:3001/knowledge/ai-agents?lab=field-operations&trace=errorpare-debug-loop` at 1440 by 1000. Confirm Field Operations is active, the canonical trace detail is semantic HTML, keyboard focus can open and close it, and the console has zero errors.

- [ ] **Step 2: Verify invalid-state recovery**

Open `http://127.0.0.1:3001/knowledge/ai-agents?lab=missing&trace=missing`. Confirm Mission Control remains usable, the warning is visible, and no empty pane or blank route appears.

- [ ] **Step 3: Verify all presentation paths**

Capture desktop, mobile 390 by 844, desktop reduced motion, and desktop no-WebGL screenshots. Search for “Errorpare” in the terminal and verify both related lab placements link to coherent `lab` and `trace` pairs.

- [ ] **Step 4: Verify exit and re-entry cleanup**

Navigate AI Agents → Orbit → AI Agents three times. Confirm the console has no errors and one canvas exists after each entry.

- [ ] **Step 5: Run final route gates**

```powershell
node --test tests/agentResearchStation.test.ts
npm run lint
npm run build
```

Expected: every command exits `0`.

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
  rig:
    | 'mission'
    | 'architecture'
    | 'memory'
    | 'tool-call'
    | 'simulation'
    | 'field-log'
  position: readonly [number, number, number]
}

export const AGENT_LABS: AgentLab[] = [
  {
    slug: 'mission-control',
    title: { en: 'Mission Control', zh: '任务控制台' },
    legacyContinentSlugs: ['agent-models'],
    grid: [0, 0],
  },
  {
    slug: 'architecture-lab',
    title: { en: 'Architecture Lab', zh: '架构实验室' },
    legacyContinentSlugs: ['agent-architecture'],
    grid: [1, 0],
  },
  {
    slug: 'memory-vault',
    title: { en: 'Memory Vault', zh: '记忆库' },
    legacyContinentSlugs: ['agent-memory'],
    grid: [2, 0],
  },
  {
    slug: 'tool-bay',
    title: { en: 'Tool Bay', zh: '工具舱' },
    legacyContinentSlugs: ['skills-mcp-recommendations'],
    grid: [0, 1],
  },
  {
    slug: 'multi-agent-simulation',
    title: { en: 'Multi-Agent Simulation', zh: '多智能体模拟室' },
    legacyContinentSlugs: ['multi-agent-work-patterns'],
    grid: [1, 1],
  },
  {
    slug: 'field-operations',
    title: { en: 'Field Operations', zh: '现场行动室' },
    legacyContinentSlugs: ['agent-product-workflows'],
    grid: [2, 1],
  },
]

export const AGENT_TRACE_NODES: AgentTraceNode[] = [
  {
    id: 'mission-bounded-autonomy',
    labSlug: 'mission-control',
    entrySlug: 'agent-harness-before-autonomy',
    rig: 'mission',
    position: [-4, 0.8, 1],
  },
  {
    id: 'rig-agent-harness',
    labSlug: 'architecture-lab',
    entrySlug: 'agent-harness-before-autonomy',
    rig: 'architecture',
    position: [0, 0.8, 1],
  },
  {
    id: 'specimen-team-memory',
    labSlug: 'memory-vault',
    entrySlug: 'multi-agent-team-patterns',
    rig: 'memory',
    position: [4, 0.8, 1],
  },
  {
    id: 'trace-errorpare-loop',
    labSlug: 'tool-bay',
    entrySlug: 'errorpare-debug-loop',
    rig: 'tool-call',
    position: [-4, 0.8, -3],
  },
  {
    id: 'simulation-team-patterns',
    labSlug: 'multi-agent-simulation',
    entrySlug: 'multi-agent-team-patterns',
    rig: 'simulation',
    position: [0, 0.8, -3],
  },
  {
    id: 'field-log-error-repair',
    labSlug: 'field-operations',
    entrySlug: 'errorpare-debug-loop',
    rig: 'field-log',
    position: [4, 0.8, -3],
  },
]

export type ResolvedAgentTraceNode = AgentTraceNode & { entry: AtlasEntry }

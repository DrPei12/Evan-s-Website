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
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const requestedLab = params.get('lab')?.trim()
  const requestedTrace = params.get('trace')?.trim()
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
      candidate.labSlug === baseLab &&
      candidate.entrySlug === requestedTrace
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
  if (state.traceSlug) {
    params.set('trace', state.traceSlug)
  }
  return `/knowledge/ai-agents?${params.toString()}`
}

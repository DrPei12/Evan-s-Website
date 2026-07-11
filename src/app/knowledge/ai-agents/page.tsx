import type { Metadata } from 'next'

import AgentResearchWorld from '@/components/knowledge-worlds/agent-research-station/AgentResearchWorld'
import { getAgentResearchProjection } from '@/lib/knowledge-worlds/agentResearchProjection'

export const metadata: Metadata = {
  title: 'AI Agents Research Station | Knowledge Atlas',
  description:
    'Inspect agent architectures, traces, tools, memory, and field operations.',
  alternates: { canonical: '/knowledge/ai-agents' },
}

export default function AIAgentsWorldPage() {
  return <AgentResearchWorld projection={getAgentResearchProjection()} />
}

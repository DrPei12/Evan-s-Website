import type { Metadata } from 'next'

import FrontierStationWorld from '@/components/knowledge-worlds/frontier-station/FrontierStationWorld'
import { getFrontierStationProjection } from '@/lib/knowledge-worlds/frontierStationProjection'

export const metadata: Metadata = {
  title: 'AI Research Orbital Station | Knowledge Atlas',
  description:
    'Explore frontier AI signals through an orbital observation station.',
  alternates: { canonical: '/knowledge/ai-research' },
}

export default function AIResearchWorldPage() {
  return <FrontierStationWorld projection={getFrontierStationProjection()} />
}

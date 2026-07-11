import type { Metadata } from 'next'

import PersonalRuinsWorld from '@/components/knowledge-worlds/personal-ruins/PersonalRuinsWorld'
import { getPersonalRuinsProjection } from '@/lib/knowledge-worlds/personalRuinsProjection'

export const metadata: Metadata = {
  title: 'Personal Systems Undersea Ruins | Knowledge Atlas',
  description: 'Descend through ideas, learning, memory, creative output, and self-review.',
  alternates: { canonical: '/knowledge/personal-systems' },
}

export default function PersonalSystemsWorldPage() {
  return <PersonalRuinsWorld projection={getPersonalRuinsProjection()} />
}


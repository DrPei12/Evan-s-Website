import type { Metadata } from 'next'

import DeveloperGreenhouseWorld from '@/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseWorld'
import { getDeveloperGreenhouseProjection } from '@/lib/knowledge-worlds/developerGreenhouseProjection'

export const metadata: Metadata = {
  title: 'Developer Tools Greenhouse | Knowledge Atlas',
  description:
    'Inspect tool maturity, debugging, automation, evaluation, and reliability.',
  alternates: { canonical: '/knowledge/developer-tools' },
}

export default function DeveloperToolsWorldPage() {
  return <DeveloperGreenhouseWorld projection={getDeveloperGreenhouseProjection()} />
}

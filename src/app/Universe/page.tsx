import type { Metadata } from 'next'

import UniverseFrame from '@/components/universe/UniverseFrame'
import { getLanguageAlternates } from '@/lib/localizedUrls'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()

  return {
    title: 'Universe',
    description:
      language === 'zh'
        ? '在交互式三维宇宙中探索恒星系统、行星、卫星和彗星。'
        : 'Explore star systems, planets, moons, and comets in an interactive three-dimensional universe.',
    alternates: getLanguageAlternates('/Universe', language),
  }
}

export default function UniversePage() {
  return <UniverseFrame />
}

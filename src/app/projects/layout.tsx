import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import { getDisplayName } from '@/lib/identity'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const isZh = language === 'zh'
  const displayName = getDisplayName(language)
  const title = isZh ? '项目' : 'Projects'
  const socialTitle = isZh ? `${displayName}的项目` : `Projects by ${displayName}`
  const description = isZh
    ? `浏览${displayName}在 AI Agent、RAG 系统、开发者工具、自动化和实用软件产品方面的项目。`
    : 'Explore Evan Payne projects across AI agents, RAG systems, developer tooling, automation, and practical software products.'

  return {
    title,
    description,
    alternates: getLanguageAlternates('/projects', language),
    openGraph: {
      title: socialTitle,
      description,
      type: 'website',
      url: getLanguageUrl('/projects', language),
      locale: isZh ? 'zh_CN' : 'en_US',
    },
    twitter: { card: 'summary', title: socialTitle, description },
  }
}

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

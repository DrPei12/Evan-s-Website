import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import { getDisplayName } from '@/lib/identity'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const isZh = language === 'zh'
  const displayName = getDisplayName(language)
  const title = isZh ? '关于' : 'About'
  const socialTitle = isZh ? `关于${displayName}` : `About ${displayName}`
  const description = isZh
    ? `了解${displayName}：专注于 Agent 工作流、RAG 系统、开发者工具与实用自动化的 AI 工程师。`
    : 'Learn about Evan Payne, an AI engineer focused on agent workflows, RAG systems, developer tools, and practical automation.'

  return {
    title,
    description,
    alternates: getLanguageAlternates('/about', language),
    openGraph: {
      title: socialTitle,
      description,
      type: 'profile',
      url: getLanguageUrl('/about', language),
      locale: isZh ? 'zh_CN' : 'en_US',
    },
    twitter: { card: 'summary', title: socialTitle, description },
  }
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import { getDisplayName } from '@/lib/identity'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const isZh = language === 'zh'
  const displayName = getDisplayName(language)
  const title = isZh ? '联系' : 'Contact'
  const socialTitle = isZh ? `联系${displayName}` : `Contact ${displayName}`
  const description = isZh
    ? `就 AI 工程、开发者工具、自动化系统、RAG 产品与合作机会联系${displayName}。`
    : 'Contact Evan Payne about AI engineering, developer tools, automation systems, RAG products, and collaboration opportunities.'

  return {
    title,
    description,
    alternates: getLanguageAlternates('/contact', language),
    openGraph: {
      title: socialTitle,
      description,
      type: 'website',
      url: getLanguageUrl('/contact', language),
      locale: isZh ? 'zh_CN' : 'en_US',
    },
    twitter: { card: 'summary', title: socialTitle, description },
  }
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

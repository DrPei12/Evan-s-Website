import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import HomePageContent from '@/components/HomePageContent'
import { getDisplayName } from '@/lib/identity'
import { getFeaturedProjects } from '@/lib/projects'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const isZh = language === 'zh'
  const displayName = getDisplayName(language)
  const title = isZh
    ? 'AI Agent 与开发者工具构建者'
    : 'AI Agent and Developer Tool Builder'
  const socialTitle = `${displayName} - ${title}`
  const description = isZh
    ? `${displayName}构建 AI Agent 工作流、RAG 产品和开发者工具，把复杂的软件工作转化为可用系统。`
    : 'Evan Payne builds AI agent workflows, RAG products, and developer tools that turn complex software work into usable systems.'
  const socialDescription = isZh
    ? '面向真实使用场景的 AI Agent 工作流、RAG 产品、开发者工具与实用自动化。'
    : 'AI agent workflows, RAG products, and developer tools for builders who need practical automation.'

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates('/', language),
    },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      type: 'website',
      url: getLanguageUrl('/', language),
      locale: isZh ? 'zh_CN' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title: socialTitle,
      description: socialDescription,
    },
  }
}

export default function Home() {
  return <HomePageContent featuredProjects={getFeaturedProjects()} />
}

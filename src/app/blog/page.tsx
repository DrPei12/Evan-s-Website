import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'

import BlogPageContent from '@/components/BlogPageContent'
import { getBlogPosts } from '@/lib/blog'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const title = language === 'zh' ? '博客' : 'Blog'
  const description =
    language === 'zh'
      ? '分享我对 AI 开发、软件工程以及构建方式变化的思考、教程和观察。'
      : 'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.'

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates('/blog', language),
      types: {
        'application/rss+xml': `/rss.xml?lang=${language}`,
      },
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl('/blog', language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default function BlogPage() {
  return <BlogPageContent posts={getBlogPosts()} />
}

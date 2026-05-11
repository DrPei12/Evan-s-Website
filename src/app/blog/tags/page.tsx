import type { Metadata } from 'next'

import BlogTagsPageContent from '@/components/BlogTagsPageContent'
import { getBlogPosts } from '@/lib/blog'
import { getRequestLanguage } from '@/lib/serverLanguage'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const title = language === 'zh' ? '博客标签' : 'Blog Tags'
  const description =
    language === 'zh'
      ? '按标签浏览 Evan Payne 的博客文章。'
      : "Browse Evan Payne's blog posts by tag."

  return {
    title,
    description,
    alternates: {
      canonical: '/blog/tags',
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: '/blog/tags',
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default function BlogTagsPage() {
  return <BlogTagsPageContent posts={getBlogPosts()} />
}

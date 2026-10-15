import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import BlogPageContent from '@/components/BlogPageContent'
import { getAllBlogTags, getBlogPosts } from '@/lib/blog'
import { getLocalizedBlogTag } from '@/lib/blogCategories'
import { getRequestLanguage } from '@/lib/serverLanguage'

interface PageProps {
  params: Promise<{ tag: string }>
}

function decodeTag(tag: string) {
  try {
    return decodeURIComponent(tag)
  } catch {
    return tag
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { tag } = await params
  const language = await getRequestLanguage()
  const decodedTag = decodeTag(tag)
  if (!getAllBlogTags().includes(decodedTag)) notFound()
  const localizedTag = getLocalizedBlogTag(decodedTag, language)
  const title =
    language === 'zh' ? `${localizedTag} 相关文章` : `${localizedTag} Posts`
  const description =
    language === 'zh'
      ? `浏览裴云丞关于 ${localizedTag} 的博客文章。`
      : `Browse Evan Payne's blog posts about ${localizedTag}.`

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates(`/blog/tags/${encodeURIComponent(decodedTag)}`, language),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl(`/blog/tags/${encodeURIComponent(decodedTag)}`, language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default async function BlogTagPage({ params }: PageProps) {
  const { tag } = await params
  const decodedTag = decodeTag(tag)
  if (!getAllBlogTags().includes(decodedTag)) notFound()

  return <BlogPageContent posts={getBlogPosts()} initialTag={decodedTag} />
}

export function generateStaticParams() {
  return getAllBlogTags().map((tag) => ({
    tag,
  }))
}

import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Calendar, Clock, FileText } from 'lucide-react'

import {
  BlogDateText,
  BlogPublishedOn,
  BlogReadingTimeText,
  LocalizedBlogExcerpt,
  LocalizedBlogTitle,
  LocalizedText,
} from '@/components/BlogLocalizedText'
import BlogCategoryLabel, { BlogTagLabel } from '@/components/BlogCategoryLabel'
import BlogRelatedPosts from '@/components/BlogRelatedPosts'
import FableSopInteractive from '@/components/blog/FableSopInteractive'
import LocalizedBlogMarkdown from '@/components/LocalizedBlogMarkdown'
import {
  getBlogPost,
  getBlogSlugs,
  getRelatedBlogPosts,
} from '@/lib/blog'
import {
  getLocalizedBlogCoverImage,
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { getBlogCategoryKey, getLocalizedBlogCategory } from '@/lib/blogCategories'
import { authorName, authorUrl } from '@/lib/seo'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'

interface PageProps {
  params: Promise<{ slug: string }>
}

function toAbsoluteUrl(url?: string) {
  if (!url) {
    return undefined
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `${siteUrl}${url.startsWith('/') ? url : `/${url}`}`
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const language = await getRequestLanguage()
  const coverImage = toAbsoluteUrl(getLocalizedBlogCoverImage(post, language))
  const title = getLocalizedBlogTitle(post, language)
  const description = getLocalizedBlogExcerpt(post, language)
  const ogImage = `/blog/${post.slug}/opengraph-image?lang=${language}`

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates(`/blog/${post.slug}`, language),
      types: {
        'text/markdown': `${siteUrl}/blog/${post.slug}.md?lang=${language}`,
      },
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: getLanguageUrl(`/blog/${post.slug}`, language),
      publishedTime: post.date,
      modifiedTime: post.lastModified,
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
      tags: post.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    other: coverImage ? { 'article:image': coverImage } : undefined,
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    notFound()
  }

  const language = await getRequestLanguage()
  const localizedCoverImage = getLocalizedBlogCoverImage(post, language)
  const relatedPosts = getRelatedBlogPosts(post)
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${getLanguageUrl(`/blog/${post.slug}`, language)}#article`,
    headline: getLocalizedBlogTitle(post, language),
    alternativeHeadline:
      language === 'en' && post.title ? post.title : post.titleEn,
    description: getLocalizedBlogExcerpt(post, language),
    datePublished: post.date,
    dateModified: post.lastModified,
    url: getLanguageUrl(`/blog/${post.slug}`, language),
    image: toAbsoluteUrl(localizedCoverImage),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': getLanguageUrl(`/blog/${post.slug}`, language),
    },
    author: {
      '@type': 'Person',
      '@id': `${authorUrl}#person`,
      name: authorName,
      url: authorUrl,
    },
    publisher: {
      '@type': 'Person',
      '@id': `${authorUrl}#person`,
      name: authorName,
      url: authorUrl,
    },
    isPartOf: {
      '@id': `${siteUrl}#website`,
    },
    articleSection: getLocalizedBlogCategory(
      getBlogCategoryKey(post.category),
      language
    ),
    keywords: post.tags.join(', '),
    about: post.tags.map((tag) => ({
      '@type': 'Thing',
      name: tag,
    })),
    inLanguage: language === 'zh' ? 'zh-CN' : 'en-US',
  }
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: getLanguageUrl('/', language),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: getLanguageUrl('/blog', language),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: getLocalizedBlogTitle(post, language),
        item: getLanguageUrl(`/blog/${post.slug}`, language),
      },
    ],
  }
  const structuredData = [blogPostingJsonLd, breadcrumbJsonLd]

  return (
    <article className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-8"
          >
            <ArrowLeft size={20} />
            <LocalizedText en="Back to Blog" zh="返回博客" />
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <span className="flex items-center gap-1">
              <Calendar size={16} />
              <BlogDateText date={post.date} />
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <Clock size={16} />
              <BlogReadingTimeText minutes={post.readingTimeMinutes} />
            </span>
            <span>&bull;</span>
            <BlogCategoryLabel
              category={post.category}
              className="px-3 py-1 bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full"
            />
          </div>

          <LocalizedBlogTitle
            as="h1"
            post={post}
            className="text-3xl sm:text-4xl font-bold mb-6 article-title"
          />

          <LocalizedBlogExcerpt
            post={post}
            className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6 italic"
          />

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag) => (
                <BlogTagLabel
                  key={tag}
                  tag={tag}
                  className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded-full"
                />
              ))}
            </div>
          )}
          <a
            href={`/blog/${post.slug}.md?lang=${language}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent-600 underline decoration-accent-200 underline-offset-4 hover:text-accent-700 dark:text-accent-400"
          >
            <FileText size={16} />
            <LocalizedText en="View Markdown" zh="查看 Markdown 版本" />
          </a>
        </div>
      </section>

      {localizedCoverImage && (
        <div className="max-w-5xl mx-auto px-4">
          <img
            src={localizedCoverImage}
            alt={getLocalizedBlogTitle(post, language)}
            className="blog-cover-image"
          />
        </div>
      )}

      {post.slug === 'ai-sop-skills-after-fable5' && (
        <div className="mx-auto max-w-5xl px-4">
          <FableSopInteractive />
        </div>
      )}

      <section className="py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
              <LocalizedText en="Article" zh="文章正文" />
            </p>
          </div>
          <div className="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900/80 sm:p-10">
            <LocalizedBlogMarkdown
              content={post.content}
              contentEn={post.contentEn}
            />
          </div>
        </div>
      </section>

      <section className="py-12 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <BlogPublishedOn
            date={post.date}
            className="text-gray-500 dark:text-gray-400 italic"
          />
        </div>
      </section>

      <BlogRelatedPosts posts={relatedPosts} />
    </article>
  )
}

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({
    slug,
  }))
}

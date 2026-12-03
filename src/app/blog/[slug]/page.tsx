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
import ArticleReadingExperience from '@/components/ArticleReadingExperience'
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
  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) return url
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
      robots: { index: false, follow: false },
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
    isPartOf: { '@id': `${siteUrl}#website` },
    articleSection: getLocalizedBlogCategory(
      getBlogCategoryKey(post.category),
      language
    ),
    keywords: post.tags.join(', '),
    about: post.tags.map((tag) => ({ '@type': 'Thing', name: tag })),
    inLanguage: language === 'zh' ? 'zh-CN' : 'en-US',
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getLanguageUrl('/', language) },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: getLanguageUrl('/blog', language) },
      { '@type': 'ListItem', position: 3, name: getLocalizedBlogTitle(post, language), item: getLanguageUrl(`/blog/${post.slug}`, language) },
    ],
  }

  const structuredData = [blogPostingJsonLd, breadcrumbJsonLd]

  return (
    <article className="inner-page case-page article-reading-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <header className="case-hero article-hero">
        <div className="article-shell">
          <Link href="/blog" className="back-link">
            <ArrowLeft size={16} />
            <LocalizedText en="All Articles" zh="返回博客" />
          </Link>

          <div className="case-meta-row">
            <BlogCategoryLabel category={post.category} className="work-category" />
            <span className="meta-dot" aria-hidden="true">·</span>
            <span className="case-date">
              <Calendar size={13} />
              <BlogDateText date={post.date} />
            </span>
            <span className="meta-dot" aria-hidden="true">·</span>
            <span className="case-date">
              <Clock size={13} />
              <BlogReadingTimeText minutes={post.readingTimeMinutes} />
            </span>
          </div>

          <LocalizedBlogTitle as="h1" post={post} className="case-title article-heading" />

          <LocalizedBlogExcerpt post={post} className="case-lead article-lead" />

          <div className="case-action-row">
            {post.tags.length > 0 && (
              <div className="case-tags">
                {post.tags.map((tag) => (
                  <BlogTagLabel key={tag} tag={tag} />
                ))}
              </div>
            )}

            <a
              href={`/blog/${post.slug}.md?lang=${language}`}
              className="secondary-pill-link"
            >
              <FileText size={14} />
              <LocalizedText en="Raw Markdown" zh="查看 Markdown" />
            </a>
          </div>
        </div>
      </header>

      {localizedCoverImage && (
        <div className="article-shell article-cover-wrap">
          <div className="article-cover-frame">
            <img
              src={localizedCoverImage}
              alt={getLocalizedBlogTitle(post, language)}
              className="article-cover-img"
            />
          </div>
        </div>
      )}

      {post.slug === 'ai-sop-skills-after-fable5' && (
        <div className="article-shell case-showcase-wrap">
          <FableSopInteractive />
        </div>
      )}

      <section className="article-shell case-body-section">
        <ArticleReadingExperience readingTimeMinutes={post.readingTimeMinutes}>
          <div className="case-panel-head article-panel-head">
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              <LocalizedText en="Article" zh="正文" />
            </p>
          </div>
          <LocalizedBlogMarkdown content={post.content} contentEn={post.contentEn} />
          <div className="article-published-foot">
            <BlogPublishedOn date={post.date} />
            <Link href="/blog" className="text-link">
              <ArrowLeft size={14} />
              <LocalizedText en="Back to all articles" zh="返回全部文章" />
            </Link>
          </div>
        </ArticleReadingExperience>
      </section>

      <BlogRelatedPosts posts={relatedPosts} />
    </article>
  )
}

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }))
}

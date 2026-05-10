import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import BlogCategoryLabel, { BlogTagLabel } from '@/components/BlogCategoryLabel'
import MarkdownContent from '@/components/MarkdownContent'
import { getBlogPost, getBlogSlugs } from '@/lib/blog'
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

  const coverImage = toAbsoluteUrl(post.coverImage)

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      tags: post.tags,
      images: coverImage ? [{ url: coverImage, alt: post.title }] : undefined,
    },
    twitter: {
      card: coverImage ? 'summary_large_image' : 'summary',
      title: post.title,
      description: post.excerpt,
      images: coverImage ? [coverImage] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <article className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-8"
          >
            <ArrowLeft size={20} />
            Back to Blog
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <span>{post.date}</span>
            <span>&bull;</span>
            <BlogCategoryLabel
              category={post.category}
              className="px-3 py-1 bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full"
            />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold mb-6 article-title">
            {post.title}
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6 italic">
            {post.excerpt}
          </p>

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
        </div>
      </section>

      {post.coverImage && (
        <div className="max-w-5xl mx-auto px-4">
          <img
            src={post.coverImage}
            alt={post.title}
            className="blog-cover-image"
          />
        </div>
      )}

      <section className="py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
              文章正文
            </p>
          </div>
          <div className="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900/80 sm:p-10">
            <MarkdownContent markdown={post.content} />
          </div>
        </div>
      </section>

      <section className="py-12 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-gray-500 dark:text-gray-400 italic">
            Published on {post.date}
          </p>
        </div>
      </section>
    </article>
  )
}

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({
    slug,
  }))
}

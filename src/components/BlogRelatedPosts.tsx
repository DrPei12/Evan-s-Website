'use client'

import Link from 'next/link'
import { ArrowRight, Clock } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'
import type { BlogPostSummary } from '@/lib/blog'
import {
  getLocalizedBlogCoverImage,
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
  getLocalizedReadingTime,
} from '@/lib/blogLocalization'

export default function BlogRelatedPosts({
  posts,
}: {
  posts: BlogPostSummary[]
}) {
  const { language } = useLanguage()

  if (posts.length === 0) {
    return null
  }

  return (
    <section className="py-14 border-t border-gray-200 dark:border-gray-800">
      <div className="mx-auto max-w-5xl px-4">
        <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
          {language === 'zh' ? '相关文章' : 'Related Articles'}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-4 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                <img
                  src={getLocalizedBlogCoverImage(post, language)}
                  alt={getLocalizedBlogTitle(post, language)}
                  className="aspect-[16/9] h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <h3 className="mb-3 line-clamp-3 text-lg font-bold text-gray-900 transition-colors group-hover:text-accent-600 dark:text-white">
                {getLocalizedBlogTitle(post, language)}
              </h3>
              <p className="mb-4 line-clamp-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {getLocalizedBlogExcerpt(post, language)}
              </p>
              <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-accent-600 dark:text-accent-400">
                <Clock size={14} />
                {getLocalizedReadingTime(post.readingTimeMinutes, language)}
                <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

'use client'

import Link from 'next/link'
import { Tag } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'
import type { BlogPostSummary } from '@/lib/blog'
import { getLocalizedBlogTag } from '@/lib/blogCategories'

export default function BlogTagsPageContent({
  posts,
}: {
  posts: BlogPostSummary[]
}) {
  const { language } = useLanguage()
  const tagCounts = posts.reduce<
    Map<string, { count: number; label: string; tag: string }>
  >((counts, post) => {
    for (const tag of post.tags) {
      const label = getLocalizedBlogTag(tag, language)
      const existingTag = counts.get(label)

      counts.set(label, {
        count: (existingTag?.count ?? 0) + 1,
        label,
        tag: existingTag?.tag ?? tag,
      })
    }

    return counts
  }, new Map())
  const tags = Array.from(tagCounts.values()).sort((left, right) => {
    if (left.count !== right.count) {
      return right.count - left.count
    }

    return left.label.localeCompare(right.label)
  })

  return (
    <div className="pt-20">
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
              {language === 'zh' ? '标签索引' : 'Tag Index'}
            </p>
            <h1 className="mb-6 text-4xl font-bold sm:text-5xl">
              {language === 'zh' ? '按标签浏览文章' : 'Browse Posts by Tag'}
            </h1>
            <p className="text-lg leading-8 text-gray-600 dark:text-gray-300">
              {language === 'zh'
                ? '从主题、工具、公司和问题切入，快速找到相关博客。'
                : 'Start from a topic, tool, company, or problem to find related posts quickly.'}
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
          {tags.map(({ count, label, tag }) => (
            <Link
              key={tag}
              href={`/blog/tags/${encodeURIComponent(tag)}`}
              className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
              <span className="mb-4 inline-flex rounded-full bg-accent-50 p-2 text-accent-600 dark:bg-accent-900/20 dark:text-accent-400">
                <Tag size={18} />
              </span>
              <h2 className="mb-2 text-xl font-bold text-gray-900 group-hover:text-accent-600 dark:text-white">
                {label}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === 'zh' ? `${count} 篇文章` : `${count} posts`}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

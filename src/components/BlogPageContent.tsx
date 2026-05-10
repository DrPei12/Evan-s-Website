'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Rss, Tag } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'
import type { BlogPostSummary } from '@/lib/blog'
import {
  ALL_BLOG_CATEGORY_FILTER,
  compareBlogCategoryKeys,
  getBlogCategoryKey,
  getLocalizedBlogCategory,
  getLocalizedBlogTag,
} from '@/lib/blogCategories'
import { getDateLocale, messages } from '@/lib/i18n'
import { siteUrl } from '@/lib/site'

export default function BlogPageContent({
  posts,
}: {
  posts: BlogPostSummary[]
}) {
  const [rssStatus, setRssStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [selectedCategory, setSelectedCategory] = useState(
    ALL_BLOG_CATEGORY_FILTER
  )
  const { language } = useLanguage()
  const t = messages[language].blog
  const rssUrl = `${siteUrl}/rss.xml`

  const categories = useMemo(
    () => [
      ALL_BLOG_CATEGORY_FILTER,
      ...Array.from(
        new Set(posts.map((post) => getBlogCategoryKey(post.category)))
      ).sort(compareBlogCategoryKeys),
    ],
    [posts]
  )

  const visiblePosts =
    selectedCategory === ALL_BLOG_CATEGORY_FILTER
      ? posts
      : posts.filter(
          (post) => getBlogCategoryKey(post.category) === selectedCategory
        )

  const allLabel = language === 'zh' ? '全部' : 'All'
  const categoryEmptyLabel =
    language === 'zh'
      ? '这个分类下还没有文章。'
      : 'No posts in this category yet.'

  const heroDescription =
    language === 'zh'
      ? '分享我对 AI 开发、软件工程以及构建方式变化的一些思考、教程和观察。'
      : 'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.'

  const updatesDescription =
    language === 'zh'
      ? '通过 RSS 跟进新文章，或者直接联系我聊一个想法。'
      : 'Follow the RSS feed for new posts, or reach out if you want to talk through an idea.'

  const rssLabel = language === 'zh' ? '复制 RSS 链接' : 'Copy RSS Link'
  const rssHint =
    language === 'zh'
      ? 'RSS 需要在 Feedly、Inoreader 等阅读器中使用。点击下方按钮后，把链接粘贴到你的阅读器里。'
      : 'RSS works in readers like Feedly or Inoreader. Copy the feed URL below and paste it into your reader.'
  const rssStatusText =
    language === 'zh'
      ? {
          copied: 'RSS 链接已复制到剪贴板。',
          error: '当前无法自动复制，请使用下方原始链接。',
          raw: '查看原始 RSS XML',
        }
      : {
          copied: 'RSS link copied to your clipboard.',
          error: 'Could not copy automatically. Use the raw feed link below.',
          raw: 'View Raw RSS XML',
        }

  const contactLabel = language === 'zh' ? '联系我' : 'Get In Touch'

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl)
      setRssStatus('copied')
    } catch {
      setRssStatus('error')
    }
  }

  return (
    <div className="pt-20">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">{t.title}</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {heroDescription}
            </p>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="pb-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((category) => {
                const isActive = selectedCategory === category
                const label =
                  category === ALL_BLOG_CATEGORY_FILTER
                    ? allLabel
                    : getLocalizedBlogCategory(category, language)

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-500 text-white'
                        : 'bg-gray-100 hover:bg-accent-500 hover:text-white dark:bg-gray-800'
                    }`}
                    aria-pressed={isActive}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 mb-4">{t.empty}</p>
              <Link href="/admin" className="text-accent-500 hover:underline">
                {t.emptyCta}
              </Link>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500">{categoryEmptyLabel}</p>
            </div>
          ) : (
            <div className="space-y-8">
              {visiblePosts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <span className="flex items-center gap-1">
                      <Calendar size={16} />
                      {new Date(post.date).toLocaleDateString(
                        getDateLocale(language),
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </span>
                    <span>&bull;</span>
                    <span>
                      {getLocalizedBlogCategory(post.category, language)}
                    </span>
                  </div>

                  <Link href={`/blog/${post.slug}`} className="group block">
                    <h2 className="text-2xl font-bold mb-3 transition-colors group-hover:text-accent-500">
                      {post.title}
                    </h2>
                  </Link>

                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {post.excerpt}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full"
                        >
                          <Tag size={12} />
                          {getLocalizedBlogTag(tag, language)}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-2 text-accent-500 font-medium hover:text-accent-600 transition-colors"
                  >
                    {t.readMore}
                    <ArrowRight size={18} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-accent-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            {t.stayUpdated}
          </h2>
          <p className="text-xl opacity-90 mb-8">{updatesDescription}</p>
          <p className="text-sm sm:text-base text-white/85 mb-6">{rssHint}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={handleCopyRss}
              className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-white text-accent-500 font-bold rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Rss size={18} />
              {rssLabel}
            </button>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-3 border border-white/40 text-white font-bold rounded-lg hover:bg-white/10 transition-colors"
            >
              {contactLabel}
            </Link>
          </div>
          <div className="mt-4 flex flex-col items-center gap-2 text-sm">
            {rssStatus !== 'idle' && <p className="text-white/90">{rssStatusText[rssStatus]}</p>}
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 underline underline-offset-4 hover:text-white"
            >
              {rssStatusText.raw}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

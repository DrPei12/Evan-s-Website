'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Clock, FileText, Rss, Search, Tag } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'
import type { BlogPostSummary } from '@/lib/blog'
import {
  getLocalizedBlogCoverImage,
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
  getLocalizedReadingTime,
} from '@/lib/blogLocalization'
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
  initialTag,
  posts,
}: {
  initialTag?: string
  posts: BlogPostSummary[]
}) {
  const [rssStatus, setRssStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(
    ALL_BLOG_CATEGORY_FILTER
  )
  const [selectedTag, setSelectedTag] = useState(initialTag ?? '')
  const { language } = useLanguage()
  const t = messages[language].blog
  const rssUrl = `${siteUrl}/rss.xml?lang=${language}`

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get('query')

    if (initialQuery) {
      setSearchQuery(initialQuery)
    }
  }, [])

  const categories = useMemo(
    () => [
      ALL_BLOG_CATEGORY_FILTER,
      ...Array.from(
        new Set(posts.map((post) => getBlogCategoryKey(post.category)))
      ).sort(compareBlogCategoryKeys),
    ],
    [posts]
  )

  const tags = useMemo(() => {
    const tagCounts = new Map<
      string,
      { count: number; label: string; tag: string }
    >()

    for (const tag of posts.flatMap((post) => post.tags)) {
      const label = getLocalizedBlogTag(tag, language)
      const existingTag = tagCounts.get(label)

      tagCounts.set(label, {
        count: (existingTag?.count ?? 0) + 1,
        label,
        tag: existingTag?.tag ?? tag,
      })
    }

    return Array.from(tagCounts.values())
      .sort((left, right) => {
        if (left.count !== right.count) {
          return right.count - left.count
        }

        return left.label.localeCompare(right.label)
      })
      .slice(0, 18)
  }, [language, posts])

  const visiblePosts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === ALL_BLOG_CATEGORY_FILTER ||
        getBlogCategoryKey(post.category) === selectedCategory
      const selectedTagLabel = selectedTag
        ? getLocalizedBlogTag(selectedTag, language)
        : ''
      const matchesTag =
        !selectedTag ||
        post.tags.some(
          (tag) =>
            tag === selectedTag || getLocalizedBlogTag(tag, language) === selectedTagLabel
        )
      const searchableText = [
        getLocalizedBlogTitle(post, language),
        getLocalizedBlogExcerpt(post, language),
        getLocalizedBlogCategory(post.category, language),
        ...post.tags.map((tag) => getLocalizedBlogTag(tag, language)),
      ]
        .join(' ')
        .toLowerCase()
      const matchesSearch =
        !normalizedQuery || searchableText.includes(normalizedQuery)

      return matchesCategory && matchesTag && matchesSearch
    })
  }, [language, posts, searchQuery, selectedCategory, selectedTag])

  const allLabel = language === 'zh' ? '全部' : 'All'
  const categoryEmptyLabel =
    language === 'zh'
      ? '这个分类下还没有文章。'
      : 'No posts match these filters yet.'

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
  const searchLabel = language === 'zh' ? '搜索文章' : 'Search posts'
  const searchPlaceholder =
    language === 'zh'
      ? '搜索标题、摘要、分类或标签'
      : 'Search titles, summaries, categories, or tags'
  const tagsLabel = language === 'zh' ? '按标签筛选' : 'Filter by tag'
  const clearTagLabel = language === 'zh' ? '全部标签' : 'All tags'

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
            <label className="sr-only" htmlFor="blog-search">
              {searchLabel}
            </label>
            <div className="relative mb-6">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                id="blog-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-base shadow-sm outline-none transition focus:border-accent-500 focus:ring-4 focus:ring-accent-100 dark:border-gray-800 dark:bg-gray-900 dark:focus:ring-accent-900/30"
              />
            </div>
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
            {tags.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
                  {tagsLabel}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTag('')}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      !selectedTag
                        ? 'bg-accent-500 text-white'
                        : 'bg-gray-100 hover:bg-accent-500 hover:text-white dark:bg-gray-800'
                    }`}
                    aria-pressed={!selectedTag}
                  >
                    {clearTagLabel}
                  </button>
                  {tags.map(({ label, tag }) => {
                    const isActive =
                      selectedTag === tag ||
                      (!!selectedTag &&
                        getLocalizedBlogTag(selectedTag, language) === label)

                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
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
                <div className="mt-4 text-center">
                  <Link
                    href="/blog/tags"
                    className="text-sm font-medium text-accent-600 underline decoration-accent-200 underline-offset-4 hover:text-accent-700 dark:text-accent-400"
                  >
                    {language === 'zh' ? '查看全部标签页' : 'View all tags'}
                  </Link>
                </div>
              </div>
            )}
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
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group mb-6 block overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900"
                  >
                    <img
                      src={getLocalizedBlogCoverImage(post, language)}
                      alt={getLocalizedBlogTitle(post, language)}
                      className="aspect-[16/9] h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </Link>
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
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Clock size={16} />
                      {getLocalizedReadingTime(post.readingTimeMinutes, language)}
                    </span>
                  </div>

                  <Link href={`/blog/${post.slug}`} className="group block">
                    <h2 className="text-2xl font-bold mb-3 transition-colors group-hover:text-accent-500">
                      {getLocalizedBlogTitle(post, language)}
                    </h2>
                  </Link>

                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {getLocalizedBlogExcerpt(post, language)}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full"
                        >
                          <Tag size={12} />
                          <Link href={`/blog/tags/${encodeURIComponent(tag)}`}>
                            {getLocalizedBlogTag(tag, language)}
                          </Link>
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
                  <a
                    href={`/blog/${post.slug}.md`}
                    className="ml-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    <FileText size={15} />
                    Markdown
                  </a>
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

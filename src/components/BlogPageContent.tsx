'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, Clock, FileText, Rss, Search } from 'lucide-react'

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
  const isZh = language === 'zh'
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

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { [ALL_BLOG_CATEGORY_FILTER]: posts.length }
    for (const post of posts) {
      const k = getBlogCategoryKey(post.category)
      map[k] = (map[k] || 0) + 1
    }
    return map
  }, [posts])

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
      .slice(0, 14)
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
            tag === selectedTag ||
            getLocalizedBlogTag(tag, language) === selectedTagLabel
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

  const allLabel = isZh ? '全部' : 'All'
  const categoryEmptyLabel = isZh
    ? '当前筛选条件下还没有匹配的文章。'
    : 'No posts match these filters yet.'
  const heroDescription = isZh
    ? '记录 AI Agent 工程实践、开发者工具拆解，以及软件开发方式变化过程中的一些观察与笔记。'
    : 'Engineering notes, tool breakdowns, and essays on AI agents, developer workflows, and how software is changing.'
  const updatesDescription = isZh
    ? '通过 RSS 订阅新文章，或者直接发消息交流你在做的方向。'
    : 'Follow the RSS feed for new posts, or reach out if you want to talk through an idea.'
  const rssLabel = isZh ? '复制 RSS 链接' : 'Copy RSS Link'
  const rssHint = isZh
    ? '支持 Feedly、Inoreader、NetNewsWire 等常见阅读器。'
    : 'Works with Feedly, Inoreader, NetNewsWire, and any standard RSS reader.'
  const rssStatusText = isZh
    ? {
        copied: 'RSS 链接已复制到剪贴板。',
        error: '当前无法自动复制，请直接打开下方 XML 链接。',
        raw: '查看原始 RSS XML',
      }
    : {
        copied: 'RSS link copied to your clipboard.',
        error: 'Could not copy automatically. Use the raw feed link below.',
        raw: 'View Raw RSS XML',
      }

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl)
      setRssStatus('copied')
    } catch {
      setRssStatus('error')
    }
  }

  return (
    <div className="inner-page">
      <section className="page-header section-shell">
        <div className="page-header-grid">
          <div>
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {isZh ? '写作与笔记' : 'Writing & Notes'}
            </p>
            <h1 className="page-title">{t.title}</h1>
            <p className="section-lead">{heroDescription}</p>
          </div>

          <div className="blog-header-links">
            <Link href="/topics" className="secondary-pill-link">
              {isZh ? '按专题浏览' : 'Topics'}
            </Link>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section-shell blog-controls-section">
          <div className="blog-search-row">
            <label className="sr-only" htmlFor="blog-search">
              {isZh ? '搜索文章' : 'Search posts'}
            </label>
            <div className="blog-search-box">
              <Search aria-hidden="true" size={16} className="blog-search-icon" />
              <input
                id="blog-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={
                  isZh
                    ? '搜索文章标题、摘要、分类或标签…'
                    : 'Search titles, summaries, categories, or tags...'
                }
                className="blog-search-input"
              />
            </div>

            <div className="page-stat-pill">
              <span className="page-stat-num">
                {String(visiblePosts.length).padStart(2, '0')}
              </span>
              <span className="page-stat-label">
                {isZh ? '篇文章' : 'Articles'}
              </span>
            </div>
          </div>

          <div className="filter-bar" role="tablist" aria-label={isZh ? '文章分类筛选' : 'Filter posts by category'}>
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
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`filter-pill${isActive ? ' is-active' : ''}`}
                >
                  <span>{label}</span>
                  <span className="filter-pill-count">{categoryCounts[category] ?? 0}</span>
                </button>
              )
            })}
          </div>

          {tags.length > 0 && (
            <div className="blog-tag-strip">
              <button
                type="button"
                onClick={() => setSelectedTag('')}
                className={`blog-tag-pill${!selectedTag ? ' is-active' : ''}`}
                aria-pressed={!selectedTag}
              >
                {isZh ? '全部标签' : 'All tags'}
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
                    className={`blog-tag-pill${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                  >
                    #{label}
                  </button>
                )
              })}
              <Link href="/blog/tags" className="blog-tags-all-link">
                {isZh ? '全部标签索引 →' : 'All tags →'}
              </Link>
            </div>
          )}
        </section>
      )}

      <section className="section-shell blog-list-section">
        {posts.length === 0 ? (
          <div className="empty-state-card">
            <p>{t.empty}</p>
            <Link href="/admin" className="text-link">
              {t.emptyCta}
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="empty-state-card">
            <p>{categoryEmptyLabel}</p>
          </div>
        ) : (
          <div className="blog-editorial-list">
            {visiblePosts.map((post, index) => {
              const title = getLocalizedBlogTitle(post, language)
              const cover = getLocalizedBlogCoverImage(post, language)
              const isLead =
                index === 0 &&
                !searchQuery.trim() &&
                !selectedTag &&
                selectedCategory === ALL_BLOG_CATEGORY_FILTER

              return (
                <article
                  key={post.slug}
                  className={`blog-card${isLead ? ' blog-card--lead' : ''}`}
                >
                  {cover && (
                    <Link href={`/blog/${post.slug}`} className="blog-card-cover">
                      <img src={cover} alt={title} />
                    </Link>
                  )}

                  <div className="blog-card-body">
                    <div className="blog-card-meta">
                      <span className="work-category">
                        {getLocalizedBlogCategory(post.category, language)}
                      </span>
                      <span className="meta-dot">·</span>
                      <span className="case-date">
                        <Calendar size={13} />
                        {new Date(post.date).toLocaleDateString(
                          getDateLocale(language),
                          { year: 'numeric', month: 'short', day: 'numeric' }
                        )}
                      </span>
                      <span className="meta-dot">·</span>
                      <span className="case-date">
                        <Clock size={13} />
                        {getLocalizedReadingTime(post.readingTimeMinutes, language)}
                      </span>
                    </div>

                    <h2 className="blog-card-title">
                      <Link href={`/blog/${post.slug}`}>{title}</Link>
                    </h2>

                    <p className="blog-card-excerpt">
                      {getLocalizedBlogExcerpt(post, language)}
                    </p>

                    {post.tags.length > 0 && (
                      <div className="work-tags">
                        {post.tags.slice(0, 4).map((tag) => (
                          <Link
                            key={tag}
                            href={`/blog/tags/${encodeURIComponent(tag)}`}
                            className="blog-inline-tag"
                          >
                            {getLocalizedBlogTag(tag, language)}
                          </Link>
                        ))}
                      </div>
                    )}

                    <div className="work-actions">
                      <Link href={`/blog/${post.slug}`} className="text-link">
                        {t.readMore}
                        <ArrowRight size={15} />
                      </Link>
                      <a
                        href={`/blog/${post.slug}.md`}
                        className="project-original-link"
                      >
                        <FileText size={13} />
                        Markdown
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="closing-note">
        <div className="section-shell">
          <div className="closing-note-card">
            <div className="closing-note-inner">
              <div>
                <p className="section-kicker">
                  <span className="kicker-index">02</span>
                  RSS &amp; Updates
                </p>
                <h2>{t.stayUpdated}</h2>
                <p>{updatesDescription}</p>
                <p className="rss-hint-line">
                  {rssHint}
                  {rssStatus !== 'idle' && (
                    <span className="rss-status-feedback"> · {rssStatusText[rssStatus]}</span>
                  )}
                </p>
              </div>

              <div className="rss-actions">
                <button
                  type="button"
                  onClick={handleCopyRss}
                  className="primary-link"
                >
                  <Rss size={15} />
                  {rssLabel}
                </button>
                <a
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="secondary-pill-link"
                >
                  {rssStatusText.raw}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

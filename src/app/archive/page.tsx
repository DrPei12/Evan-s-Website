import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'

import { getBlogPosts } from '@/lib/blog'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const title = language === 'zh' ? '归档' : 'Archive'
  const description =
    language === 'zh'
      ? '按时间顺序整理的裴云丞文章归档，覆盖 AI Agent、开发者工具、研究笔记、产品思考和个人系统。'
      : 'A chronological archive of Evan Payne articles on AI agents, developer tools, research notes, product thinking, and personal systems.'

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates('/archive', language),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl('/archive', language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
  }
}

function groupPostsByYear(posts: ReturnType<typeof getBlogPosts>) {
  return posts.reduce<Record<string, typeof posts>>((groups, post) => {
    const year = new Date(post.date).getUTCFullYear().toString()
    groups[year] = groups[year] ?? []
    groups[year].push(post)

    return groups
  }, {})
}

function formatDate(date: string, language: 'en' | 'zh') {
  return new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export default async function ArchivePage() {
  const language = await getRequestLanguage()
  const posts = getBlogPosts()
  const postsByYear = groupPostsByYear(posts)
  const years = Object.keys(postsByYear).sort(
    (left, right) => Number(right) - Number(left)
  )
  const title = language === 'zh' ? '归档' : 'Archive'
  const description =
    language === 'zh'
      ? '这里按时间顺序列出所有文章，是面向读者、搜索引擎和研究型 Agent 的稳定抓取路径。'
      : 'A chronological view of every article, built as a stable crawl path for readers, search engines, and research agents.'
  const articleLabel = language === 'zh' ? '阅读文章' : 'Read article'
  const markdownLabel = language === 'zh' ? 'Markdown 全文' : 'Markdown'

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/archive#collection`,
    name: 'Archive / 归档',
    description:
      'A chronological archive of Evan Payne articles. 裴云丞的文章时间线归档。',
    url: getLanguageUrl(`${siteUrl}/archive`, language),
    inLanguage: ['zh-CN', 'en-US'],
    mainEntity: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: getLocalizedBlogTitle(post, 'zh'),
      alternateHeadline: getLocalizedBlogTitle(post, 'en'),
      url: getLanguageUrl(post.url, language),
      datePublished: post.date,
      dateModified: post.lastModified,
      inLanguage: 'zh-CN',
    })),
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-20 dark:bg-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <section className="bg-white py-16 dark:bg-gray-800">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          <p className="text-lg leading-8 text-gray-600 dark:text-gray-300">
            {description}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4">
          <div className="space-y-10">
            {years.map((year) => (
              <section key={year} aria-labelledby={`archive-${year}`}>
                <h2
                  id={`archive-${year}`}
                  className="mb-5 text-2xl font-bold text-gray-900 dark:text-white"
                >
                  {year}
                </h2>
                <div className="space-y-4">
                  {postsByYear[year].map((post) => (
                    <article
                      key={post.slug}
                      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                        <time dateTime={post.date}>
                          {formatDate(post.date, language)}
                        </time>
                      </div>
                      <h3 className="mb-1 text-xl font-semibold text-gray-900 dark:text-white">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="transition hover:text-accent-600 dark:hover:text-accent-400"
                        >
                          {getLocalizedBlogTitle(post, language)}
                        </Link>
                      </h3>
                      <p className="mb-3 text-sm font-semibold text-gray-500 dark:text-gray-400">
                        {getLocalizedBlogTitle(post, language === 'zh' ? 'en' : 'zh')}
                      </p>
                      <p className="mb-4 leading-7 text-gray-600 dark:text-gray-300">
                        {getLocalizedBlogExcerpt(post, language)}
                      </p>
                      <div className="flex flex-wrap gap-3 text-sm">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400"
                        >
                          {articleLabel}
                        </Link>
                        <a
                          href={`/blog/${post.slug}.md?lang=zh`}
                          className="font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                        >
                          {markdownLabel}
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

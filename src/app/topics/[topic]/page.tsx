import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Calendar } from 'lucide-react'

import { getBlogPosts } from '@/lib/blog'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'
import {
  getAlternateTopicDescription,
  getAlternateTopicTitle,
  getKnowledgeTopic,
  getLocalizedTopicDescription,
  getLocalizedTopicTitle,
  getTopicPosts,
  KNOWLEDGE_TOPICS,
} from '@/lib/topics'

type PageProps = {
  params: Promise<{ topic: string }>
}

function formatDate(date: string, language: 'en' | 'zh') {
  return new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { topic: topicSlug } = await params
  const topic = getKnowledgeTopic(topicSlug)

  if (!topic) {
    return {
      title: 'Topic Not Found',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const language = await getRequestLanguage()
  const title = getLocalizedTopicTitle(topic, language)
  const description = getLocalizedTopicDescription(topic, language)

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates(`/topics/${topic.slug}`, language),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl(`/topics/${topic.slug}`, language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
  }
}

export default async function TopicPage({ params }: PageProps) {
  const { topic: topicSlug } = await params
  const topic = getKnowledgeTopic(topicSlug)

  if (!topic) {
    notFound()
  }

  const language = await getRequestLanguage()
  const posts = getTopicPosts(topic, getBlogPosts())
  const title = getLocalizedTopicTitle(topic, language)
  const alternateTitle = getAlternateTopicTitle(topic, language)
  const description = getLocalizedTopicDescription(topic, language)
  const alternateDescription = getAlternateTopicDescription(topic, language)
  const backLabel = language === 'zh' ? '返回专题' : 'Back to topics'
  const eyebrow = language === 'zh' ? '专题' : 'Topic'
  const readLabel = language === 'zh' ? '阅读文章' : 'Read article'
  const markdownLabel = language === 'zh' ? 'Markdown 全文' : 'Markdown'
  const emptyLabel =
    language === 'zh'
      ? '这个专题还没有映射到文章。'
      : 'No articles have been mapped to this topic yet.'

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/topics/${topic.slug}#collection`,
    name: `${topic.title} / ${topic.titleZh}`,
    alternateName: [topic.title, topic.titleZh],
    description: `${topic.description} ${topic.descriptionZh}`,
    url: getLanguageUrl(`${siteUrl}/topics/${topic.slug}`, language),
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
      <section className="bg-white py-12 dark:bg-gray-800">
        <div className="mx-auto max-w-4xl px-4">
          <Link
            href="/topics"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={16} />
            {backLabel}
          </Link>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
            {eyebrow}
          </p>
          <h1 className="mb-2 text-4xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          <p className="mb-5 text-base font-semibold text-gray-500 dark:text-gray-400">
            {alternateTitle}
          </p>
          <p className="text-lg leading-8 text-gray-600 dark:text-gray-300">
            {description}
          </p>
          <p className="mt-4 text-sm leading-7 text-gray-500 dark:text-gray-400">
            {alternateDescription}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4">
          {posts.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
              {emptyLabel}
            </div>
          ) : (
            <div className="space-y-6">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="mb-3 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Calendar size={15} />
                    <time dateTime={post.date}>
                      {formatDate(post.date, language)}
                    </time>
                  </div>
                  <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition hover:text-accent-600 dark:hover:text-accent-400"
                    >
                      {getLocalizedBlogTitle(post, language)}
                    </Link>
                  </h2>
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
                      {readLabel}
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
          )}
        </div>
      </section>
    </main>
  )
}

export function generateStaticParams() {
  return KNOWLEDGE_TOPICS.map((topic) => ({
    topic: topic.slug,
  }))
}

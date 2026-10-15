import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { getBlogPosts } from '@/lib/blog'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'
import {
  getAlternateTopicDescription,
  getAlternateTopicTitle,
  getLocalizedTopicDescription,
  getLocalizedTopicTitle,
  getTopicPosts,
  KNOWLEDGE_TOPICS,
} from '@/lib/topics'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const title = language === 'zh' ? '专题' : 'Topics'
  const description =
    language === 'zh'
      ? '按长期知识主题组织的文章索引，覆盖 AI Agent、开发者工具、RAG、AI 研究、产品思考和个人系统。'
      : 'A structured index of Evan Payne articles by durable knowledge topic, built for readers, search engines, and AI agents.'

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates('/topics', language),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl('/topics', language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
  }
}

export default async function TopicsPage() {
  const language = await getRequestLanguage()
  const posts = getBlogPosts()
  const pageTitle = language === 'zh' ? '专题' : 'Topics'
  const pageDescription =
    language === 'zh'
      ? '这里是网站的长期知识地图：AI Agent、开发者工具、RAG 与知识系统、AI 研究笔记、产品思考和个人系统。每个专题都把相关文章聚合成稳定的抓取路径。'
      : 'A durable map of the site: AI agents, developer tools, RAG and knowledge systems, AI research notes, product thinking, and personal systems.'
  const articleCountLabel = language === 'zh' ? '篇文章' : 'articles'
  const exploreLabel = language === 'zh' ? '查看专题' : 'Explore topic'

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/topics#collection`,
    name: language === 'zh' ? '专题 / Topics' : 'Topics / 专题',
    description: pageDescription,
    url: getLanguageUrl(`${siteUrl}/topics`, language),
    inLanguage: ['zh-CN', 'en-US'],
    hasPart: KNOWLEDGE_TOPICS.map((topic) => ({
      '@type': 'CollectionPage',
      name: `${topic.title} / ${topic.titleZh}`,
      alternateName: [topic.title, topic.titleZh],
      url: getLanguageUrl(`${siteUrl}/topics/${topic.slug}`, language),
      description: `${topic.description} ${topic.descriptionZh}`,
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
        <div className="mx-auto max-w-5xl px-4">
          <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">
            {pageTitle}
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-gray-600 dark:text-gray-300">
            {pageDescription}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-5xl gap-5 px-4 sm:grid-cols-2">
          {KNOWLEDGE_TOPICS.map((topic) => {
            const topicPosts = getTopicPosts(topic, posts)
            const title = getLocalizedTopicTitle(topic, language)
            const alternateTitle = getAlternateTopicTitle(topic, language)
            const description = getLocalizedTopicDescription(topic, language)
            const alternateDescription = getAlternateTopicDescription(
              topic,
              language
            )

            return (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <p className="mb-2 text-sm font-medium text-accent-600 dark:text-accent-400">
                  {topicPosts.length} {articleCountLabel}
                </p>
                <h2 className="mb-2 text-2xl font-bold text-gray-900 transition group-hover:text-accent-600 dark:text-white">
                  {title}
                </h2>
                <p className="mb-3 text-sm font-semibold text-gray-500 dark:text-gray-400">
                  {alternateTitle}
                </p>
                <p className="mb-4 leading-7 text-gray-600 dark:text-gray-300">
                  {description}
                </p>
                <p className="mb-5 text-sm leading-6 text-gray-500 dark:text-gray-400">
                  {alternateDescription}
                </p>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent-600 dark:text-accent-400">
                  {exploreLabel} <ArrowRight size={16} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}

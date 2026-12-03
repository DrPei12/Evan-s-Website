import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { getBlogPosts } from '@/lib/blog'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'
import {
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
      : 'A structured index of Evan Payne articles by durable knowledge topic.'

  return {
    title,
    description,
    alternates: { ...getLanguageAlternates('/topics', language) },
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
  const isZh = language === 'zh'
  const posts = getBlogPosts()
  const pageTitle = isZh ? '专题' : 'Topics'
  const pageDescription = isZh
    ? '按长期关注的主题整理的文章脉络：AI Agent、开发者工具、RAG 与知识系统、AI 研究笔记、产品思考和个人系统。'
    : 'A structured map of long-term writing tracks: AI agents, developer tools, RAG systems, research notes, product thinking, and personal systems.'
  const articleCountLabel = isZh ? '篇文章' : 'articles'
  const exploreLabel = isZh ? '进入专题' : 'Explore topic'

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/topics#collection`,
    name: isZh ? '专题 / Topics' : 'Topics / 专题',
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
    <div className="inner-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <section className="page-header section-shell">
        <div className="page-header-grid">
          <div>
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {isZh ? '知识地图' : 'Knowledge Index'}
            </p>
            <h1 className="page-title">{pageTitle}</h1>
            <p className="section-lead">{pageDescription}</p>
          </div>
          <div className="page-stat-pill">
            <span className="page-stat-num">
              {String(KNOWLEDGE_TOPICS.length).padStart(2, '0')}
            </span>
            <span className="page-stat-label">
              {isZh ? '长期专题' : 'Topics'}
            </span>
          </div>
        </div>
      </section>

      <section className="section-shell topics-grid-section">
        <div className="topics-editorial-grid">
          {KNOWLEDGE_TOPICS.map((topic, idx) => {
            const topicPosts = getTopicPosts(topic, posts)
            const title = getLocalizedTopicTitle(topic, language)
            const alternateTitle = getAlternateTopicTitle(topic, language)
            const description = getLocalizedTopicDescription(topic, language)

            return (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="topic-card"
              >
                <div className="topic-card-top">
                  <span className="topic-card-idx">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="featured-chip">
                    {topicPosts.length} {articleCountLabel}
                  </span>
                </div>

                <h2>{title}</h2>
                <p className="topic-alt-title">{alternateTitle}</p>
                <p className="topic-desc">{description}</p>

                <span className="text-link topic-explore-link">
                  {exploreLabel}
                  <ArrowRight size={15} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

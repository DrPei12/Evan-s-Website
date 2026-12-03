import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Calendar, FileText } from 'lucide-react'

import { getBlogPosts } from '@/lib/blog'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'
import {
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
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { topic: topicSlug } = await params
  const topic = getKnowledgeTopic(topicSlug)

  if (!topic) {
    return { title: 'Topic Not Found', robots: { index: false, follow: false } }
  }

  const language = await getRequestLanguage()
  const title = getLocalizedTopicTitle(topic, language)
  const description = getLocalizedTopicDescription(topic, language)

  return {
    title,
    description,
    alternates: { ...getLanguageAlternates(`/topics/${topic.slug}`, language) },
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
  const isZh = language === 'zh'
  const posts = getTopicPosts(topic, getBlogPosts())
  const title = getLocalizedTopicTitle(topic, language)
  const alternateTitle = getAlternateTopicTitle(topic, language)
  const description = getLocalizedTopicDescription(topic, language)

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
    <div className="inner-page case-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <header className="case-hero">
        <div className="case-shell">
          <Link href="/topics" className="back-link">
            <ArrowLeft size={16} />
            <span>{isZh ? '返回专题列表' : 'All Topics'}</span>
          </Link>

          <p className="section-kicker" style={{ marginBottom: '0.85rem' }}>
            <span className="kicker-index">TOPIC</span>
            {alternateTitle}
          </p>
          <h1 className="case-title">{title}</h1>
          <p className="case-lead" style={{ marginTop: '1rem', marginBottom: 0 }}>
            {description}
          </p>
        </div>
      </header>

      <section className="case-shell case-body-section" style={{ paddingBottom: '5rem' }}>
        {posts.length === 0 ? (
          <div className="empty-state-card">
            <p>
              {isZh
                ? '这个专题下暂时还没有归入文章。'
                : 'No articles have been mapped to this topic yet.'}
            </p>
          </div>
        ) : (
          <div className="archive-entries">
            {posts.map((post) => (
              <article key={post.slug} className="archive-entry archive-entry--stacked">
                <div className="archive-entry-main">
                  <div className="case-meta-row" style={{ marginBottom: '0.55rem' }}>
                    <span className="case-date">
                      <Calendar size={13} />
                      <time dateTime={post.date}>{formatDate(post.date, language)}</time>
                    </span>
                  </div>
                  <h3>
                    <Link href={`/blog/${post.slug}`}>
                      {getLocalizedBlogTitle(post, language)}
                    </Link>
                  </h3>
                  <p className="archive-entry-excerpt">
                    {getLocalizedBlogExcerpt(post, language)}
                  </p>
                  <div className="archive-entry-actions">
                    <Link href={`/blog/${post.slug}`} className="text-link">
                      {isZh ? '阅读全文' : 'Read article'}
                      <ArrowRight size={14} />
                    </Link>
                    <a
                      href={`/blog/${post.slug}.md?lang=${language}`}
                      className="project-original-link"
                    >
                      <FileText size={13} />
                      Markdown
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export function generateStaticParams() {
  return KNOWLEDGE_TOPICS.map((topic) => ({ topic: topic.slug }))
}

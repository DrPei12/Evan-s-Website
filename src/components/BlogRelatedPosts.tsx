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
  const isZh = language === 'zh'

  if (posts.length === 0) {
    return null
  }

  return (
    <section className="case-shell related-posts-section">
      <div className="related-posts-head">
        <p className="section-kicker">
          <span className="kicker-index">02</span>
          {isZh ? '延伸阅读' : 'Further Reading'}
        </p>
        <h2>{isZh ? '相关文章' : 'Related Articles'}</h2>
      </div>

      <div className="related-posts-grid">
        {posts.map((post) => {
          const title = getLocalizedBlogTitle(post, language)
          const cover = getLocalizedBlogCoverImage(post, language)
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="related-post-card"
            >
              {cover && (
                <div className="related-post-cover">
                  <img src={cover} alt={title} />
                </div>
              )}
              <h3>{title}</h3>
              <p>{getLocalizedBlogExcerpt(post, language)}</p>
              <span className="related-post-meta">
                <Clock size={13} />
                {getLocalizedReadingTime(post.readingTimeMinutes, language)}
                <ArrowRight size={13} />
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

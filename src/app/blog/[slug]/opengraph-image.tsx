import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'

import { getBlogPost } from '@/lib/blog'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
  getLocalizedReadingTime,
} from '@/lib/blogLocalization'
import { isSupportedLanguage, type Language } from '@/lib/languagePreference'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

interface ImageProps {
  params: Promise<{ slug: string }>
  searchParams?: Promise<{ lang?: string }>
}

export default async function Image({ params, searchParams }: ImageProps) {
  const { slug } = await params
  const query = await searchParams
  const lang = query?.lang
  const language: Language = isSupportedLanguage(lang) ? lang : 'en'
  const post = getBlogPost(slug)

  if (!post) {
    notFound()
  }

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: 'stretch',
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 56%, #ecfdf5 100%)',
          color: '#020617',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
          height: '100%',
          justifyContent: 'space-between',
          padding: 64,
          width: '100%',
        }}
      >
        <div
          style={{
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', fontSize: 30, fontWeight: 800 }}>
            Evan<span style={{ color: '#22c55e' }}>.</span>
          </div>
          <div
            style={{
              background: '#dcfce7',
              borderRadius: 999,
              color: '#15803d',
              display: 'flex',
              fontSize: 24,
              fontWeight: 700,
              padding: '12px 22px',
            }}
          >
            {getLocalizedBlogCategory(post.category, language)}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div
            style={{
              color: '#64748b',
              display: 'flex',
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            {post.date} · {getLocalizedReadingTime(post.readingTimeMinutes, language)}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: 0,
              lineHeight: 1.05,
              maxWidth: 980,
            }}
          >
            {getLocalizedBlogTitle(post, language)}
          </div>
          <div
            style={{
              color: '#475569',
              display: 'flex',
              fontSize: 28,
              lineHeight: 1.45,
              maxWidth: 980,
            }}
          >
            {getLocalizedBlogExcerpt(post, language)}
          </div>
        </div>

        <div
          style={{
            alignItems: 'center',
            color: '#16a34a',
            display: 'flex',
            fontSize: 26,
            fontWeight: 800,
            justifyContent: 'space-between',
          }}
        >
          <span>evanpayne.space</span>
          <span>{language === 'zh' ? '博客文章' : 'Blog Article'}</span>
        </div>
      </div>
    ),
    size
  )
}

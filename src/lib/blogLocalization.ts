import type { BlogPostSummary } from '@/lib/blog'
import type { Language } from '@/lib/languagePreference'
import { getDateLocale } from './i18n.ts'

export function formatBlogDate(date: string, language: Language, month: 'short' | 'long' = 'long') {
  // Frontmatter publication dates are calendar dates, not the reader's local midnight.
  return new Date(date).toLocaleDateString(getDateLocale(language), {
    year: 'numeric', month, day: 'numeric', timeZone: 'UTC',
  })
}

export function getLocalizedBlogTitle(
  post: Pick<BlogPostSummary, 'title' | 'titleEn'>,
  language: Language
) {
  return language === 'en' && post.titleEn ? post.titleEn : post.title
}

export function getLocalizedBlogExcerpt(
  post: Pick<BlogPostSummary, 'excerpt' | 'excerptEn'>,
  language: Language
) {
  return language === 'en' && post.excerptEn ? post.excerptEn : post.excerpt
}

export function getLocalizedBlogCoverImage(
  post: Pick<BlogPostSummary, 'coverImage' | 'coverImageEn'>,
  language: Language
) {
  return language === 'en' && post.coverImageEn
    ? post.coverImageEn
    : post.coverImage
}

export function getLocalizedReadingTime(minutes: number, language: Language) {
  return language === 'zh'
    ? `约 ${minutes} 分钟阅读`
    : `${minutes} min read`
}

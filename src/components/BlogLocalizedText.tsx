'use client'

import { useLanguage } from '@/components/LanguageProvider'
import type { BlogPostSummary } from '@/lib/blog'
import {
  formatBlogDate,
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
  getLocalizedReadingTime,
} from '@/lib/blogLocalization'

type TextElement = 'h1' | 'h2' | 'p' | 'span'

export function LocalizedText({
  as: Component = 'span',
  className,
  en,
  zh,
}: {
  as?: TextElement
  className?: string
  en: string
  zh: string
}) {
  const { language } = useLanguage()

  return (
    <Component className={className}>{language === 'zh' ? zh : en}</Component>
  )
}

export function LocalizedBlogTitle({
  as: Component = 'span',
  className,
  post,
}: {
  as?: TextElement
  className?: string
  post: Pick<BlogPostSummary, 'title' | 'titleEn'>
}) {
  const { language } = useLanguage()

  return (
    <Component className={className}>
      {getLocalizedBlogTitle(post, language)}
    </Component>
  )
}

export function LocalizedBlogExcerpt({
  as: Component = 'p',
  className,
  post,
}: {
  as?: TextElement
  className?: string
  post: Pick<BlogPostSummary, 'excerpt' | 'excerptEn'>
}) {
  const { language } = useLanguage()

  return (
    <Component className={className}>
      {getLocalizedBlogExcerpt(post, language)}
    </Component>
  )
}

export function BlogDateText({
  date,
  className,
}: {
  date: string
  className?: string
}) {
  const { language } = useLanguage()

  return (
    <span className={className}>
      {formatBlogDate(date, language)}
    </span>
  )
}

export function BlogReadingTimeText({
  minutes,
  className,
}: {
  minutes: number
  className?: string
}) {
  const { language } = useLanguage()

  return (
    <span className={className}>
      {getLocalizedReadingTime(minutes, language)}
    </span>
  )
}

export function BlogPublishedOn({
  date,
  className,
}: {
  date: string
  className?: string
}) {
  const { language } = useLanguage()
  const formattedDate = formatBlogDate(date, language)

  return (
    <p className={className}>
      {language === 'zh' ? `发布于 ${formattedDate}` : `Published on ${formattedDate}`}
    </p>
  )
}

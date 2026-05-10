'use client'

import { useLanguage } from '@/components/LanguageProvider'
import {
  getLocalizedBlogCategory,
  getLocalizedBlogTag,
} from '@/lib/blogCategories'

export default function BlogCategoryLabel({
  category,
  className,
}: {
  category: string
  className?: string
}) {
  const { language } = useLanguage()

  return (
    <span className={className}>
      {getLocalizedBlogCategory(category, language)}
    </span>
  )
}

export function BlogTagLabel({
  tag,
  className,
}: {
  tag: string
  className?: string
}) {
  const { language } = useLanguage()

  return <span className={className}>{getLocalizedBlogTag(tag, language)}</span>
}

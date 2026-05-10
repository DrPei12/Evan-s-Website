'use client'

import { useLanguage } from '@/components/LanguageProvider'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'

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

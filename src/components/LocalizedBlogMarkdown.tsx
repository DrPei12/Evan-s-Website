'use client'

import MarkdownContent from '@/components/MarkdownContent'
import { useLanguage } from '@/components/LanguageProvider'

export default function LocalizedBlogMarkdown({
  content,
  contentEn,
}: {
  content: string
  contentEn?: string
}) {
  const { language } = useLanguage()

  return (
    <MarkdownContent
      key={language}
      className="blog-content"
      markdown={language === 'en' && contentEn ? contentEn : content}
    />
  )
}

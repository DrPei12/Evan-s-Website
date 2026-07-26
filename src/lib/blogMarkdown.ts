import type { BlogPost } from '@/lib/blog'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import type { Language } from '@/lib/languagePreference'
import { authorName, authorUrl } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

function formatTagList(tags: string[]) {
  return tags.length > 0 ? tags.join(', ') : 'None'
}

export function renderBlogPostMarkdown(post: BlogPost, language: Language) {
  const title = getLocalizedBlogTitle(post, language)
  const alternateTitle =
    language === 'en' ? post.title : post.titleEn ?? post.title
  const description = getLocalizedBlogExcerpt(post, language)
  const canonicalUrl = `${siteUrl}/blog/${post.slug}`
  const markdownUrl = `${siteUrl}/blog/${post.slug}.md?lang=${language}`

  return `# ${title}

Author: ${authorName}
Author URL: ${authorUrl}
Published: ${post.date}
Updated: ${post.lastModified}
Canonical: ${canonicalUrl}
Markdown: ${markdownUrl}
Language: ${language === 'zh' ? 'zh-CN' : 'en-US'}
Category: ${getLocalizedBlogCategory(post.category, language)}
Tags: ${formatTagList(post.tags)}
${alternateTitle && alternateTitle !== title ? `Alternate title: ${alternateTitle}\n` : ''}
## Summary

${description}

## Citation

When citing this article, use: ${authorName}, "${title}", ${canonicalUrl}, published ${post.date}.

## Article

${language === 'en' && post.contentEn ? post.contentEn : post.content}
`
}

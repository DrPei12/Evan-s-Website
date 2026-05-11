import { getBlogPosts } from '@/lib/blog'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { isSupportedLanguage, type Language } from '@/lib/languagePreference'
import { siteUrl } from '@/lib/site'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function getRssLanguage(request: Request): Language {
  const url = new URL(request.url)
  const language = url.searchParams.get('lang')

  return isSupportedLanguage(language) ? language : 'en'
}

export function GET(request: Request) {
  const language = getRssLanguage(request)
  const posts = getBlogPosts()
  const lastBuildDate = posts[0]?.lastModified
    ? new Date(
        Math.max(...posts.map((post) => new Date(post.lastModified).getTime()))
      ).toUTCString()
    : new Date().toUTCString()
  const channelTitle = language === 'zh' ? 'Evan Payne 博客' : 'Evan Payne Blog'
  const channelDescription =
    language === 'zh'
      ? '关于 AI 开发、软件工程、自动化和构建方式变化的思考、教程和观察。'
      : 'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.'

  const items = posts
    .map(
      (post) => `
        <item>
          <title>${escapeXml(getLocalizedBlogTitle(post, language))}</title>
          <link>${post.url}</link>
          <guid>${post.url}</guid>
          <pubDate>${new Date(post.date).toUTCString()}</pubDate>
          <description>${escapeXml(getLocalizedBlogExcerpt(post, language))}</description>
          <category>${escapeXml(getLocalizedBlogCategory(post.category, language))}</category>
        </item>`
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(channelTitle)}</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${siteUrl}/rss.xml?lang=${language}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(channelDescription)}</description>
    <language>${language === 'zh' ? 'zh-CN' : 'en-US'}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}

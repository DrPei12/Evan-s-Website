import { getBlogPost, getBlogPosts, type BlogPost } from '@/lib/blog'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'
import {
  getLocalizedBlogCoverImage,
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

function escapeCdata(value: string) {
  return value.replace(/]]>/g, ']]]]><![CDATA[>')
}

function escapeHtml(value: string) {
  return escapeXml(value)
}

function toAbsoluteUrl(url?: string, baseUrl = siteUrl) {
  if (!url) {
    return ''
  }

  if (/^(https?:|mailto:|tel:)/i.test(url)) {
    return url
  }

  if (url.startsWith('#')) {
    return `${baseUrl}${url}`
  }

  if (url.startsWith('/')) {
    return `${siteUrl}${url}`
  }

  return `${baseUrl.replace(/\/$/, '')}/${url}`
}

function createTokenStore() {
  const tokens: string[] = []

  return {
    add(value: string) {
      const marker = `@@RSSTOKEN${tokens.length}@@`
      tokens.push(value)

      return marker
    },
    restore(value: string) {
      return tokens.reduce(
        (result, token, index) =>
          result.replaceAll(`@@RSSTOKEN${index}@@`, token),
        value
      )
    },
  }
}

function renderInlineMarkdown(markdown: string, postUrl: string): string {
  const tokenStore = createTokenStore()
  const tokenized = markdown
    .replace(/`([^`]+)`/g, (_match, code: string) =>
      tokenStore.add(`<code>${escapeHtml(code)}</code>`)
    )
    .replace(/!\[([^\]]*)]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_match, alt: string, src: string) =>
      tokenStore.add(
        `<img src="${escapeHtml(toAbsoluteUrl(src, postUrl))}" alt="${escapeHtml(alt)}" />`
      )
    )
    .replace(/\[([^\]]+)]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_match, text: string, href: string) =>
      tokenStore.add(
        `<a href="${escapeHtml(toAbsoluteUrl(href, postUrl))}" target="_blank" rel="noopener noreferrer">${renderInlineMarkdown(text, postUrl)}</a>`
      )
    )

  const html = escapeHtml(tokenized)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/_([^_\n]+)_/g, '<em>$1</em>')

  return tokenStore.restore(html)
}

function renderParagraph(lines: string[], postUrl: string) {
  return `<p>${renderInlineMarkdown(lines.join(' '), postUrl)}</p>`
}

function renderMarkdownHtml(markdown: string, postUrl: string) {
  const html: string[] = []
  const paragraph: string[] = []
  let listType: 'ul' | 'ol' | null = null
  let inCodeBlock = false
  let codeLanguage = ''
  let codeLines: string[] = []

  function flushParagraph() {
    if (paragraph.length > 0) {
      html.push(renderParagraph(paragraph, postUrl))
      paragraph.length = 0
    }
  }

  function closeList() {
    if (listType) {
      html.push(`</${listType}>`)
      listType = null
    }
  }

  function flushCodeBlock() {
    const className = codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ''
    html.push(`<pre><code${className}>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
    codeLanguage = ''
    codeLines = []
  }

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trimEnd()
    const codeFence = line.match(/^```([\w-]+)?\s*$/)

    if (codeFence) {
      flushParagraph()
      closeList()

      if (inCodeBlock) {
        flushCodeBlock()
        inCodeBlock = false
      } else {
        inCodeBlock = true
        codeLanguage = codeFence[1] ?? ''
      }

      continue
    }

    if (inCodeBlock) {
      codeLines.push(rawLine)
      continue
    }

    if (!line.trim()) {
      flushParagraph()
      closeList()
      continue
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/)

    if (heading) {
      flushParagraph()
      closeList()
      const level = heading[1].length
      html.push(`<h${level}>${renderInlineMarkdown(heading[2], postUrl)}</h${level}>`)
      continue
    }

    const blockquote = line.match(/^>\s?(.*)$/)

    if (blockquote) {
      flushParagraph()
      closeList()
      html.push(`<blockquote>${renderInlineMarkdown(blockquote[1], postUrl)}</blockquote>`)
      continue
    }

    const unorderedItem = line.match(/^\s*[-*]\s+(.+)$/)
    const orderedItem = line.match(/^\s*\d+[.)]\s+(.+)$/)

    if (unorderedItem || orderedItem) {
      flushParagraph()
      const nextListType = unorderedItem ? 'ul' : 'ol'

      if (listType !== nextListType) {
        closeList()
        listType = nextListType
        html.push(`<${listType}>`)
      }

      html.push(
        `<li>${renderInlineMarkdown(
          unorderedItem ? unorderedItem[1] : orderedItem?.[1] ?? '',
          postUrl
        )}</li>`
      )
      continue
    }

    paragraph.push(line.trim())
  }

  if (inCodeBlock) {
    flushCodeBlock()
  }

  flushParagraph()
  closeList()

  return html.join('\n')
}

function renderPostContentHtml(post: BlogPost, language: Language) {
  const title = getLocalizedBlogTitle(post, language)
  const coverImageUrl = toAbsoluteUrl(getLocalizedBlogCoverImage(post, language))
  const coverImage = coverImageUrl
    ? `<p><img src="${escapeXml(coverImageUrl)}" alt="${escapeXml(title)}" /></p>`
    : ''
  const summaryLabel = language === 'zh' ? '\u6458\u8981\uff1a' : 'Summary: '
  const canonicalLabel =
    language === 'zh'
      ? '\u9605\u8bfb\u5168\u6587 / View original article'
      : 'View original article'
  const summary = `<p><strong>${summaryLabel}</strong>${escapeXml(
    getLocalizedBlogExcerpt(post, language)
  )}</p>`
  const article = renderMarkdownHtml(
    language === 'en' && post.contentEn ? post.contentEn : post.content,
    post.url
  )
  const canonical = `<p><a href="${escapeXml(post.url)}">${canonicalLabel}</a></p>`

  return `<article>
<h1>${escapeXml(title)}</h1>
${coverImage}
${summary}
${article}
${canonical}
</article>`
}

function getRssLanguage(request: Request): Language {
  const url = new URL(request.url)
  const language = url.searchParams.get('lang')

  return isSupportedLanguage(language) ? language : 'zh'
}

export function GET(request: Request) {
  const language = getRssLanguage(request)
  const posts = getBlogPosts()
    .map((post) => getBlogPost(post.slug))
    .filter((post): post is BlogPost => post !== null)
  const lastBuildDate = posts[0]?.lastModified
    ? new Date(
        Math.max(...posts.map((post) => new Date(post.lastModified).getTime()))
      ).toUTCString()
    : new Date().toUTCString()
  const channelTitle =
    language === 'zh' ? 'Evan Payne \u535a\u5ba2' : 'Evan Payne Blog'
  const channelDescription =
    language === 'zh'
      ? '\u5173\u4e8e AI \u5f00\u53d1\u3001\u8f6f\u4ef6\u5de5\u7a0b\u3001\u81ea\u52a8\u5316\u548c\u6784\u5efa\u65b9\u5f0f\u53d8\u5316\u7684\u601d\u8003\u3001\u6559\u7a0b\u548c\u89c2\u5bdf\u3002'
      : 'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.'

  const items = posts
    .map(
      (post) => `
        <item>
          <title>${escapeXml(getLocalizedBlogTitle(post, language))}</title>
          <link>${post.url}</link>
          <guid>${post.url}</guid>
          <pubDate>${new Date(post.date).toUTCString()}</pubDate>
          <description><![CDATA[${escapeCdata(getLocalizedBlogExcerpt(post, language))}]]></description>
          <category>${escapeXml(getLocalizedBlogCategory(post.category, language))}</category>
          <content:encoded><![CDATA[${escapeCdata(renderPostContentHtml(post, language))}]]></content:encoded>
        </item>`
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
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

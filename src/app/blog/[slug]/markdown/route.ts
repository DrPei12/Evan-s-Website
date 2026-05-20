import { NextRequest, NextResponse } from 'next/server'

import { getBlogPost } from '@/lib/blog'
import { renderBlogPostMarkdown } from '@/lib/blogMarkdown'
import { isSupportedLanguage, type Language } from '@/lib/languagePreference'
import { siteUrl } from '@/lib/site'

type RouteContext = {
  params: Promise<{ slug: string }>
}

function getLanguage(request: NextRequest): Language {
  const language = request.nextUrl.searchParams.get('lang')

  return isSupportedLanguage(language) ? language : 'zh'
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params
  const post = getBlogPost(slug)

  if (!post) {
    return new NextResponse('Post not found', { status: 404 })
  }

  const markdown = renderBlogPostMarkdown(post, getLanguage(request))
  const canonicalUrl = `${siteUrl}/blog/${post.slug}`

  return new NextResponse(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      Link: `<${canonicalUrl}>; rel="canonical"`,
      'X-Robots-Tag': 'noindex, follow',
    },
  })
}

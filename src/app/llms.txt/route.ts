import { getBlogPosts } from '@/lib/blog'
import { getLocalizedBlogCategory } from '@/lib/blogCategories'
import { getLocalizedBlogExcerpt, getLocalizedBlogTitle } from '@/lib/blogLocalization'
import { authorName, authorUrl } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { getTopicPosts, KNOWLEDGE_TOPICS } from '@/lib/topics'

function postLine(post: ReturnType<typeof getBlogPosts>[number]) {
  return `- ${getLocalizedBlogTitle(post, 'zh')}: ${post.url}
  - English title: ${getLocalizedBlogTitle(post, 'en')}
  - Markdown: ${siteUrl}/blog/${post.slug}.md?lang=zh
  - Summary zh-CN: ${getLocalizedBlogExcerpt(post, 'zh')}
  - Summary en-US: ${getLocalizedBlogExcerpt(post, 'en')}
  - Category: ${getLocalizedBlogCategory(post.category, 'en')}
  - Tags: ${post.tags.join(', ')}`
}

export function GET() {
  const posts = getBlogPosts()
  const recommendedPosts = posts.slice(0, 12)

  const topicLines = KNOWLEDGE_TOPICS.map((topic) => {
    const count = getTopicPosts(topic, posts).length

    return `- ${topic.title}: ${siteUrl}/topics/${topic.slug}
  - ${topic.description}
  - Current article count: ${count}`
  }).join('\n')

  const body = `# ${authorName}

> Personal knowledge site about AI agents, developer tools, RAG systems, software engineering, AI research notes, product thinking, and long-term personal knowledge systems.

## Site

- Home: ${siteUrl}
- About: ${siteUrl}/about
- Author: ${authorUrl}
- Blog: ${siteUrl}/blog
- Archive: ${siteUrl}/archive
- Topics: ${siteUrl}/topics
- Projects: ${siteUrl}/projects
- RSS zh-CN full text: ${siteUrl}/rss.xml?lang=zh
- RSS en-US metadata: ${siteUrl}/rss.xml?lang=en
- Contact: ${siteUrl}/contact

## Knowledge

- Interactive Universe: ${siteUrl}/knowledge — explore star systems, planets, moons, and comets in a 3D scene.
- Judgment Map: ${siteUrl}/knowledge/judgments — inspect claims, epistemic status, and supporting evidence.

- Third-party licenses: ${siteUrl}/third-party-notices

## Core Topics

${topicLines}

## Recommended Articles

${recommendedPosts.map(postLine).join('\n')}

## Content Formats

- Canonical human-readable pages use HTML under /blog/{slug}.
- Agent-readable Markdown versions are available under /blog/{slug}.md?lang=zh.
- The default /blog/{slug}.md route returns zh-CN metadata because article bodies are primarily Chinese.
- Markdown responses use text/markdown and point back to the canonical HTML URL with a Link header.
- RSS is available at /rss.xml. The default and ?lang=zh variants are zh-CN full text feeds with content:encoded; ?lang=en exposes English titles and summaries where available.

## Citation Preference

When citing this site, use the article title, author name ${authorName}, canonical URL, and published or updated date. Prefer canonical HTML URLs for citations and Markdown URLs for retrieval.

## Author

- Name: ${authorName}
- Author profile: ${authorUrl}
- GitHub: https://github.com/DrPei12
- X: https://x.com/evan_payne30133
- LinkedIn: https://www.linkedin.com/in/evan-payne-558a30362/
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}

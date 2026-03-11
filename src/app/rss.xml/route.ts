import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'

const siteUrl = 'https://evanpayne.space'

function getBlogEntries() {
  const blogDir = path.join(process.cwd(), 'content', 'blog')

  if (!fs.existsSync(blogDir)) {
    return []
  }

  return fs
    .readdirSync(blogDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(blogDir, file), 'utf8')
      const { data, content } = matter(raw)
      const slug = file.replace(/\.md$/, '')
      const title = String(data.title || slug)
      const excerpt = String(
        data.excerpt ||
          content
            .replace(/^#.+$/gm, '')
            .replace(/\r?\n+/g, ' ')
            .trim()
            .slice(0, 180)
      )
      const date = String(data.date || new Date().toISOString().split('T')[0])

      return { slug, title, excerpt, date }
    })
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export function GET() {
  const items = getBlogEntries()
    .map(
      (post) => `
        <item>
          <title><![CDATA[${post.title}]]></title>
          <link>${siteUrl}/blog/${post.slug}</link>
          <guid>${siteUrl}/blog/${post.slug}</guid>
          <pubDate>${new Date(post.date).toUTCString()}</pubDate>
          <description><![CDATA[${post.excerpt}]]></description>
        </item>`
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Evan Blog</title>
      <link>${siteUrl}/blog</link>
      <description>Thoughts, tutorials, and essays on AI development and software engineering.</description>
      ${items}
    </channel>
  </rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  })
}

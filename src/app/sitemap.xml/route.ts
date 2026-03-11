import fs from 'fs'
import path from 'path'

const siteUrl = 'https://evanpayne.space'

function getStaticPaths() {
  return ['/', '/about', '/projects', '/blog', '/contact']
}

function getContentPaths(directory: string, prefix: string) {
  const fullPath = path.join(process.cwd(), 'content', directory)

  if (!fs.existsSync(fullPath)) {
    return []
  }

  return fs
    .readdirSync(fullPath)
    .filter((file) => file.endsWith('.md'))
    .map((file) => `${prefix}/${file.replace(/\.md$/, '')}`)
}

export function GET() {
  const urls = [
    ...getStaticPaths(),
    ...getContentPaths('blog', '/blog'),
    ...getContentPaths('projects', '/projects'),
  ]
    .map(
      (route) => `
        <url>
          <loc>${siteUrl}${route}</loc>
        </url>`
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${urls}
  </urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}

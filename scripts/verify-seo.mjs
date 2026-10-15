import assert from 'node:assert/strict'

const origin = new URL(process.argv[2] || 'http://127.0.0.1:3002')
const headers = { 'User-Agent': 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' }
const decode = (text) => text.replaceAll('&amp;', '&').replaceAll('&quot;', '"')
const tags = (html, tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map(([text]) => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name.toLowerCase(), decode(value)])))
const read = async (path, extraHeaders = {}) => {
  const url = new URL(path, origin)
  url.host = origin.host
  url.protocol = origin.protocol
  const response = await fetch(url, { headers: { ...headers, ...extraHeaders }, redirect: 'manual' })
  return { response, html: await response.text() }
}
const { response: sitemapResponse, html: sitemap } = await read('/sitemap.xml')
assert.equal(sitemapResponse.status, 200)
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, value]) => decode(value))
assert.ok(urls.length > 0)
assert.equal(new Set(urls).size, urls.length)
assert.match(sitemap, /xhtml:link/)
assert.doesNotMatch(sitemap, /1970-01-01/)
let checked = 0
for (let index = 0; index < urls.length; index += 4) {
  await Promise.all(urls.slice(index, index + 4).map(async (url) => {
    const expected = new URL(url)
    const language = expected.searchParams.get('lang')
    assert.ok(language === 'en' || language === 'zh', url)
    const { response, html } = await read(url)
    assert.equal(response.status, 200, url)
    const links = tags(html, 'link')
    assert.deepEqual(links.filter((link) => link.rel === 'canonical').map((link) => link.href), [url], url)
    for (const [hrefLang, lang] of [['en', 'en'], ['zh-CN', 'zh'], ['x-default', 'en']]) {
      const alternate = new URL(expected)
      alternate.searchParams.set('lang', lang)
      assert.ok(links.some((link) => link.hreflang === hrefLang && link.href === alternate.href), `${url}: ${hrefLang}`)
    }
    assert.equal(tags(html, 'html')[0].lang, language === 'zh' ? 'zh-CN' : 'en', url)
    assert.ok(!tags(html, 'meta').some((tag) => tag.name === 'robots' && tag.content?.includes('noindex')), url)
    assert.match(html, /<h1\b/, url)
    assert.match(html, /<title>[^<]+<\/title>/, url)
    checked++
  }))
}
// Explicit language must win even when cookies, geography and a spoofed header disagree.
for (const language of ['en', 'zh']) {
  const other = language === 'en' ? 'zh' : 'en'
  const { html } = await read(`/blog/loop-engineering-agent-feedback-loops?lang=${language}`, {
    Cookie: `evan-site-language=${other}; evan-site-language-source=manual`,
    'x-vercel-ip-country': other === 'zh' ? 'CN' : 'US',
    'x-evan-request-language': other,
  })
  assert.equal(tags(html, 'html')[0].lang, language === 'zh' ? 'zh-CN' : 'en')
  const graph = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(([, value]) => JSON.parse(value))
  const article = graph.find((entity) => entity['@type'] === 'BlogPosting')
  assert.ok(article)
  assert.equal(article.inLanguage, language === 'zh' ? 'zh-CN' : 'en-US')
  assert.equal(new URL(article.url).searchParams.get('lang'), language)
  assert.ok(html.includes(language === 'zh' ? '设计让 Agent 自己前进的循环' : 'Designing Feedback Loops That Keep AI Agents Moving'))
  assert.ok(html.includes(language === 'zh' ? '最近几天' : 'In recent days'))
}
for (const path of ['/blog/seo-check-missing', '/projects/seo-check-missing', '/blog/tags/seo-check-missing']) {
  const { response, html } = await read(path)
  assert.equal(response.status, 404, path)
  assert.ok(tags(html, 'meta').some((tag) => tag.name === 'robots' && tag.content.includes('noindex')), path)
}
const { html: robots } = await read('/robots.txt')
assert.match(robots, /User-Agent: Bingbot\s+Allow: \/\s/)
console.log(`PASS: ${checked} sitemap URLs; reciprocal languages, canonical, status, HTML language, headings and indexability; conflicting preferences; BlogPosting JSON-LD; 3 real 404s; Bingbot policy.`)

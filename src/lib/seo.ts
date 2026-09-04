import { contactEmail, profileLinks } from '@/lib/profile'
import { siteUrl } from '@/lib/site'

export const authorName = 'Evan Payne'
export const authorPath = '/author/evan-payne'
export const authorUrl = `${siteUrl}${authorPath}`

export const authorSameAs = [
  profileLinks.github,
  profileLinks.x,
  profileLinks.linkedin,
].filter(Boolean)

export function getPersonJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${authorUrl}#person`,
    name: authorName,
    alternateName: '裴云丞',
    url: authorUrl,
    email: contactEmail,
    sameAs: authorSameAs,
    jobTitle: 'AI Engineer and Developer Tool Builder',
    knowsAbout: [
      'AI agents',
      'RAG systems',
      'developer tools',
      'software engineering',
      'automation',
      'AI research',
      'product thinking',
    ],
  }
}

export function getWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}#website`,
    name: 'Evan Payne',
    alternateName: '裴云丞',
    url: siteUrl,
    author: {
      '@id': `${authorUrl}#person`,
    },
    inLanguage: ['en-US', 'zh-CN'],
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/blog?query={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }
}

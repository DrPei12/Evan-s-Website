import type { MetadataRoute } from 'next';

import { siteUrl } from '@/lib/site';

const publicDisallow = ['/admin', '/api/admin/', '/api/github'];
// Default policy: allow search/user-triggered fetchers, block model-training controls.

export default function robots(): MetadataRoute.Robots {
  const searchAndUserAgentBots = [
    'Googlebot',
    'Bingbot',
    'Baiduspider',
    'OAI-SearchBot',
    'ChatGPT-User',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: publicDisallow,
      },
      ...searchAndUserAgentBots.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: publicDisallow,
      })),
      {
        userAgent: 'GPTBot',
        disallow: '/',
      },
      {
        userAgent: 'ClaudeBot',
        disallow: '/',
      },
      {
        userAgent: 'Google-Extended',
        disallow: '/',
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

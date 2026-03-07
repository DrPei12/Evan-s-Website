import type { MetadataRoute } from 'next';

import { getBlogPosts } from '@/lib/blog';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/about',
    '/blog',
    '/contact',
    '/projects',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const blogRoutes = getBlogPosts().map((post) => ({
    url: post.url,
    lastModified: new Date(post.date),
  }));

  return [...staticRoutes, ...blogRoutes];
}

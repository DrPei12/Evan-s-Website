import type { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';

import { getBlogPosts } from '@/lib/blog';
import { siteUrl } from '@/lib/site';

function getProjectSlugs() {
  const contentDir = path.join(process.cwd(), 'content', 'projects');

  if (!fs.existsSync(contentDir)) {
    return [];
  }

  return fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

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

  const projectRoutes = getProjectSlugs().map((slug) => ({
    url: `${siteUrl}/projects/${slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...blogRoutes, ...projectRoutes];
}

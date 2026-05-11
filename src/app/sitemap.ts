import type { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';

import { getBlogPosts } from '@/lib/blog';
import { siteUrl } from '@/lib/site';

const fallbackLastModified = new Date('2026-02-03T00:00:00.000Z');

function getNewestFileModified(filePaths: string[]) {
  const timestamps = filePaths
    .map((filePath) => {
      try {
        return fs
          .statSync(path.join(/*turbopackIgnore: true*/ process.cwd(), filePath))
          .mtime.getTime();
      } catch {
        return null;
      }
    })
    .filter((timestamp): timestamp is number => typeof timestamp === 'number');

  if (timestamps.length === 0) {
    return fallbackLastModified;
  }

  return new Date(Math.max(...timestamps));
}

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
    {
      route: '',
      files: ['src/app/page.tsx', 'src/components/HomePageContent.tsx'],
    },
    { route: '/about', files: ['src/app/about/page.tsx'] },
    {
      route: '/blog',
      files: ['src/app/blog/page.tsx', 'src/components/BlogPageContent.tsx'],
    },
    { route: '/blog/tags', files: ['src/app/blog/tags/page.tsx'] },
    { route: '/contact', files: ['src/app/contact/page.tsx'] },
    {
      route: '/projects',
      files: ['src/app/projects/page.tsx', 'src/components/ProjectsPageContent.tsx'],
    },
  ].map(({ route, files }) => ({
    url: `${siteUrl}${route}`,
    lastModified: getNewestFileModified(files),
  }));

  const blogRoutes = getBlogPosts().map((post) => ({
    url: post.url,
    lastModified: new Date(post.lastModified),
  }));

  const tagRoutes = Array.from(
    new Set(getBlogPosts().flatMap((post) => post.tags))
  ).map((tag) => ({
    url: `${siteUrl}/blog/tags/${encodeURIComponent(tag)}`,
    lastModified: getNewestFileModified(['content/blog']),
  }));

  const projectRoutes = getProjectSlugs().map((slug) => ({
    url: `${siteUrl}/projects/${slug}`,
    lastModified: getNewestFileModified([
      `content/projects/${slug}.md`,
      `content/projects-cn/${slug}.md`,
    ]),
  }));

  return [...staticRoutes, ...blogRoutes, ...tagRoutes, ...projectRoutes];
}

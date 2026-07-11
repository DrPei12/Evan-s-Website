import type { MetadataRoute } from 'next';
import path from 'path';

import { getBlogPosts } from '@/lib/blog';
import { getNewestLastModified } from '@/lib/fileModified';
import { getProjectSummaries } from '@/lib/projects';
import { siteUrl } from '@/lib/site';
import { KNOWLEDGE_TOPICS } from '@/lib/topics';

const fallbackLastModified = new Date('2026-02-03T00:00:00.000Z');

function getNewestFileModified(
  filePaths: string[],
  fallback: string | Date | null = fallbackLastModified
) {
  return getNewestLastModified(
    filePaths.map((filePath) =>
      path.join(/*turbopackIgnore: true*/ process.cwd(), filePath)
    ),
    fallback
  );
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
    { route: '/archive', files: ['src/app/archive/page.tsx'] },
    { route: '/topics', files: ['src/app/topics/page.tsx'] },
    {
      route: '/author/evan-payne',
      files: ['src/app/author/evan-payne/page.tsx'],
    },
    { route: '/contact', files: ['src/app/contact/page.tsx'] },
    {
      route: '/projects',
      files: ['src/app/projects/page.tsx', 'src/components/ProjectsPageContent.tsx'],
    },
    {
      route: '/knowledge',
      files: ['src/app/knowledge/page.tsx', 'src/components/knowledge-atlas/KnowledgeAtlasPage.tsx'],
    },
    {
      route: '/knowledge/judgments',
      files: ['src/app/knowledge/judgments/page.tsx', 'src/lib/atlasClaims.ts'],
    },
    {
      route: '/knowledge/ai-research',
      files: ['src/app/knowledge/ai-research/page.tsx', 'src/lib/knowledge-worlds/frontierStationProjection.ts'],
    },
    {
      route: '/knowledge/ai-agents',
      files: ['src/app/knowledge/ai-agents/page.tsx', 'src/lib/knowledge-worlds/agentResearchProjection.ts'],
    },
    {
      route: '/knowledge/rag',
      files: ['src/app/knowledge/rag/page.tsx', 'src/lib/knowledge-worlds/libraryAtriumProjection.ts'],
    },
    {
      route: '/knowledge/developer-tools',
      files: ['src/app/knowledge/developer-tools/page.tsx', 'src/lib/knowledge-worlds/developerGreenhouseProjection.ts'],
    },
    {
      route: '/knowledge/product-judgment',
      files: ['src/app/knowledge/product-judgment/page.tsx', 'src/lib/knowledge-worlds/productMuseumProjection.ts'],
    },
    {
      route: '/knowledge/personal-systems',
      files: ['src/app/knowledge/personal-systems/page.tsx', 'src/lib/knowledge-worlds/personalRuinsProjection.ts'],
    },
  ].map(({ route, files }) => ({
    url: `${siteUrl}${route}`,
    lastModified: getNewestFileModified(files),
  }));

  const posts = getBlogPosts();

  const blogRoutes = posts.map((post) => ({
    url: post.url,
    lastModified: new Date(post.lastModified),
  }));

  const latestPostModified =
    posts.length > 0
      ? new Date(
          Math.max(...posts.map((post) => new Date(post.lastModified).getTime()))
        )
      : fallbackLastModified;

  const tagRoutes = Array.from(new Set(posts.flatMap((post) => post.tags))).map(
    (tag) => ({
      url: `${siteUrl}/blog/tags/${encodeURIComponent(tag)}`,
      lastModified: latestPostModified,
    })
  );

  const topicRoutes = KNOWLEDGE_TOPICS.map((topic) => ({
    url: `${siteUrl}/topics/${topic.slug}`,
    lastModified: latestPostModified,
  }));

  const projectRoutes = getProjectSummaries().map((project) => ({
    url: `${siteUrl}${project.url}`,
    lastModified: getNewestFileModified(
      [
        `content/projects/${project.slug}.md`,
        `content/projects-cn/${project.slug}.md`,
      ],
      project.date
    ),
  }));

  return [
    ...staticRoutes,
    ...blogRoutes,
    ...tagRoutes,
    ...topicRoutes,
    ...projectRoutes,
  ];
}

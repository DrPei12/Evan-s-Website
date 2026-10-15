import type { MetadataRoute } from 'next';
import path from 'path';

import { getBlogPosts } from '@/lib/blog';
import { getNewestLastModified } from '@/lib/fileModified';
import { getProjectSummaries } from '@/lib/projects';
import { siteUrl } from '@/lib/site';
import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls';
import { getTopicPosts, KNOWLEDGE_TOPICS } from '@/lib/topics';

function getNewestFileModified(
  filePaths: string[],
  fallback: string | Date | null = null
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
      route: '/knowledge/space',
      files: ['src/app/knowledge/space/page.tsx', 'src/components/knowledge-space/KnowledgeSpacePage.tsx'],
    },
  ].map(({ route, files }) => ({
    url: `${siteUrl}${route}`,
    lastModified: (() => {
      const modified = getNewestFileModified(files);
      return modified.getTime() > 0 ? modified : undefined;
    })(),
  }));

  const posts = getBlogPosts();

  const blogRoutes = posts.map((post) => ({
    url: post.url,
    lastModified: new Date(post.lastModified),
  }));

  const tagRoutes = Array.from(new Set(posts.flatMap((post) => post.tags))).map(
    (tag) => ({
      url: `${siteUrl}/blog/tags/${encodeURIComponent(tag)}`,
      lastModified: new Date(Math.max(...posts
        .filter((post) => post.tags.includes(tag))
        .map((post) => new Date(post.lastModified).getTime()))),
    })
  );

  const topicRoutes = KNOWLEDGE_TOPICS.map((topic) => ({
    url: `${siteUrl}/topics/${topic.slug}`,
    lastModified: (() => {
      const matches = getTopicPosts(topic, posts);
      return matches.length ? new Date(Math.max(...matches.map((post) => new Date(post.lastModified).getTime()))) : undefined;
    })(),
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
  ].flatMap((entry) => (['en', 'zh'] as const).map((language) => ({
    ...entry,
    url: getLanguageUrl(entry.url, language),
    alternates: { languages: getLanguageAlternates(entry.url, language).languages },
  })));
}

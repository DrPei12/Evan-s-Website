import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

import { siteUrl } from '@/lib/site';

const blogDirectory = path.join(process.cwd(), 'content', 'blog');

interface BlogFrontmatter {
  title?: string;
  date?: string;
  tags?: string[] | string;
  category?: string;
  excerpt?: string;
  cover_image?: string;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
  excerpt: string;
  coverImage?: string;
  url: string;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

function normalizeTags(tags: BlogFrontmatter['tags']): string[] {
  if (Array.isArray(tags)) {
    return tags.filter(Boolean);
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\|/g, ' ')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function createExcerpt(markdown: string, fallback = 'Click to read more...') {
  const plainText = stripMarkdown(markdown);

  if (!plainText) {
    return fallback;
  }

  if (plainText.length <= 180) {
    return plainText;
  }

  return `${plainText.slice(0, 177).trim()}...`;
}

function parseMarkdownFile(filePath: string) {
  const raw = fs.readFileSync(filePath, 'utf8');

  try {
    return matter(raw);
  } catch {
    const frontmatterMatch = raw.match(/^---\n([\s\S]*?)\n---/);
    const body = raw.replace(/^---\n[\s\S]*?\n---\n?/, '');
    const data: Record<string, string | string[]> = {};

    if (frontmatterMatch) {
      for (const line of frontmatterMatch[1].split('\n')) {
        const colonIndex = line.indexOf(':');
        if (colonIndex <= 0) {
          continue;
        }

        const key = line.slice(0, colonIndex).trim();
        const value = line.slice(colonIndex + 1).trim();

        if (key === 'tags') {
          data.tags =
            value.match(/"([^"]+)"/g)?.map((tag) => tag.replace(/"/g, '')) || [];
          continue;
        }

        data[key] = value.replace(/^"|"$/g, '');
      }
    }

    return {
      content: body,
      data,
    };
  }
}

function buildPostSummary(slug: string, filePath: string): BlogPostSummary {
  const parsed = parseMarkdownFile(filePath);
  const frontmatter = parsed.data as BlogFrontmatter;
  const title = frontmatter.title || slug;
  const content = parsed.content.trim();

  return {
    slug,
    title,
    date: frontmatter.date || new Date().toISOString().split('T')[0],
    tags: normalizeTags(frontmatter.tags),
    category: frontmatter.category || 'Uncategorized',
    excerpt: frontmatter.excerpt || createExcerpt(content),
    coverImage: frontmatter.cover_image,
    url: `${siteUrl}/blog/${slug}`,
  };
}

export function getBlogSlugs(): string[] {
  if (!fs.existsSync(blogDirectory)) {
    return [];
  }

  return fs
    .readdirSync(blogDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => fileName.replace(/\.md$/, ''));
}

export function getBlogPosts(): BlogPostSummary[] {
  return getBlogSlugs()
    .map((slug) =>
      buildPostSummary(slug, path.join(blogDirectory, `${slug}.md`))
    )
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime()
    );
}

export function getBlogPost(slug: string): BlogPost | null {
  const filePath = path.join(blogDirectory, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const parsed = parseMarkdownFile(filePath);
  const content = stripLeadingMarkdownTitle(
    parsed.content.trim(),
    String((parsed.data as BlogFrontmatter).title || slug)
  );

  return {
    ...buildPostSummary(slug, filePath),
    content,
  };
}

export function stripLeadingMarkdownTitle(markdown: string, title: string) {
  const normalizedTitle = title.trim();
  const lines = markdown.split(/\r?\n/);
  const firstMeaningfulLine = lines.findIndex((line) => line.trim().length > 0);

  if (firstMeaningfulLine === -1) {
    return markdown;
  }

  const headingMatch = lines[firstMeaningfulLine].match(/^#\s+(.+)$/);

  if (!headingMatch) {
    return markdown;
  }

  if (headingMatch[1].trim() !== normalizedTitle) {
    return markdown;
  }

  const nextLineIndex = firstMeaningfulLine + 1;
  const remainingLines = lines.slice(nextLineIndex);

  while (remainingLines[0]?.trim() === '') {
    remainingLines.shift();
  }

  return remainingLines.join('\n');
}

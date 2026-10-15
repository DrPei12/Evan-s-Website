import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

import { getBlogCategoryKey } from './blogCategories.ts';
import { getNewestLastModified } from './fileModified.ts';
import { siteUrl } from './site.ts';

const blogDirectory = path.join(process.cwd(), 'content', 'blog');
const blogEnglishDirectory = path.join(process.cwd(), 'content', 'blog-en');
export const DEFAULT_BLOG_COVER_IMAGE = '/images/blog/default-cover.svg';

interface BlogFrontmatter {
  title?: string;
  title_en?: string;
  date?: string;
  updated?: string;
  tags?: string[] | string;
  category?: string;
  excerpt?: string;
  excerpt_en?: string;
  cover_image?: string;
  cover_image_en?: string;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  titleEn?: string;
  date: string;
  lastModified: string;
  tags: string[];
  category: string;
  excerpt: string;
  excerptEn?: string;
  coverImage: string;
  coverImageEn?: string;
  readingTimeMinutes: number;
  url: string;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
  contentEn?: string;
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

function estimateReadingTimeMinutes(markdown: string) {
  const plainText = stripMarkdown(markdown);
  const cjkCharacterCount = plainText.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const latinWordCount =
    plainText.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g)?.length ?? 0;
  const estimatedWordCount = latinWordCount + Math.ceil(cjkCharacterCount / 2);

  return Math.max(1, Math.ceil(estimatedWordCount / 225));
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
  const date = frontmatter.date || new Date().toISOString().split('T')[0];
  const modifiedAt = getNewestLastModified(
    [filePath, path.join(blogEnglishDirectory, `${slug}.md`)],
    frontmatter.updated || date
  ).toISOString();

  return {
    slug,
    title,
    titleEn: frontmatter.title_en,
    date,
    lastModified: modifiedAt,
    tags: normalizeTags(frontmatter.tags),
    category: frontmatter.category || 'Uncategorized',
    excerpt: frontmatter.excerpt || createExcerpt(content),
    excerptEn: frontmatter.excerpt_en,
    coverImage: frontmatter.cover_image || DEFAULT_BLOG_COVER_IMAGE,
    coverImageEn: frontmatter.cover_image_en,
    readingTimeMinutes: estimateReadingTimeMinutes(content),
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
  const frontmatter = parsed.data as BlogFrontmatter;
  const content = stripLeadingMarkdownTitle(
    parsed.content.trim(),
    String(frontmatter.title || slug)
  );
  const englishFilePath = path.join(blogEnglishDirectory, `${slug}.md`);
  const contentEn = fs.existsSync(englishFilePath)
    ? stripLeadingMarkdownTitle(
        fs.readFileSync(englishFilePath, 'utf8').trim(),
        String(frontmatter.title_en || frontmatter.title || slug)
      )
    : undefined;

  return {
    ...buildPostSummary(slug, filePath),
    content,
    contentEn,
  };
}

export function getAllBlogTags(posts = getBlogPosts()) {
  return Array.from(new Set(posts.flatMap((post) => post.tags))).sort((left, right) =>
    left.localeCompare(right, 'en')
  );
}

export function getBlogPostFilePath(slug: string) {
  return path.join(blogDirectory, `${slug}.md`);
}

export function getRelatedBlogPosts(post: BlogPostSummary, limit = 3) {
  return getBlogPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      const sharedTags = candidate.tags.filter((tag) => post.tags.includes(tag));
      const categoryScore =
        getBlogCategoryKey(candidate.category) === getBlogCategoryKey(post.category)
          ? 3
          : 0;

      return {
        post: candidate,
        score: categoryScore + sharedTags.length * 2,
      };
    })
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => {
      if (left.score !== right.score) {
        return right.score - left.score;
      }

      return (
        new Date(right.post.date).getTime() - new Date(left.post.date).getTime()
      );
    })
    .slice(0, limit)
    .map((candidate) => candidate.post);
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

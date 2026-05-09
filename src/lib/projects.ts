import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const projectsDirectory = path.join(process.cwd(), 'content', 'projects');
const projectTranslationsDirectory = path.join(
  process.cwd(),
  'content',
  'projects-cn'
);

type ProjectFrontmatter = {
  title?: string;
  date?: string;
  tags?: string[] | string;
  category?: string;
  description?: string;
  githubUrl?: string;
  demoUrl?: string;
  featured?: boolean | string;
};

type ProjectTranslationFrontmatter = {
  title?: string;
  category?: string;
  description?: string;
};

type ProjectTranslation = {
  title?: string;
  category?: string;
  description?: string;
  content?: string;
};

export type ProjectSummary = {
  slug: string;
  title: string;
  titleZh?: string;
  date: string;
  tags: string[];
  category: string;
  categoryZh?: string;
  description: string;
  descriptionZh?: string;
  githubUrl?: string;
  demoUrl?: string;
  featured: boolean;
  url: string;
};

export type Project = ProjectSummary & {
  content: string;
  contentZh?: string;
};

function normalizeTags(tags: ProjectFrontmatter['tags']): string[] {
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

function normalizeFeatured(featured: ProjectFrontmatter['featured']) {
  if (typeof featured === 'boolean') {
    return featured;
  }

  return featured === 'true';
}

function buildProjectSummaryFromParsed(
  slug: string,
  frontmatter: ProjectFrontmatter,
  translation?: ProjectTranslation | null
): ProjectSummary {
  return {
    slug,
    title: frontmatter.title || slug,
    titleZh: translation?.title,
    date: frontmatter.date || new Date().toISOString().split('T')[0],
    tags: normalizeTags(frontmatter.tags),
    category: frontmatter.category || 'Projects',
    categoryZh: translation?.category,
    description: frontmatter.description || '',
    descriptionZh: translation?.description,
    githubUrl: frontmatter.githubUrl,
    demoUrl: frontmatter.demoUrl,
    featured: normalizeFeatured(frontmatter.featured),
    url: `/projects/${slug}`,
  };
}

function readProjectFile(slug: string) {
  const filePath = path.join(projectsDirectory, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const parsed = matter(fs.readFileSync(filePath, 'utf8'));

  return {
    content: parsed.content.trim(),
    frontmatter: parsed.data as ProjectFrontmatter,
  };
}

function readProjectTranslationFile(slug: string): ProjectTranslation | null {
  const filePath = path.join(projectTranslationsDirectory, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const parsed = matter(fs.readFileSync(filePath, 'utf8'));
  const frontmatter = parsed.data as ProjectTranslationFrontmatter;

  return {
    title: frontmatter.title,
    category: frontmatter.category,
    description: frontmatter.description,
    content: parsed.content.trim(),
  };
}

function buildProjectSummary(fileName: string): ProjectSummary {
  const slug = fileName.replace(/\.md$/, '');
  const project = readProjectFile(slug);

  if (!project) {
    throw new Error(`Project file not found: ${fileName}`);
  }

  return buildProjectSummaryFromParsed(
    slug,
    project.frontmatter,
    readProjectTranslationFile(slug)
  );
}

export function getProjectSlugs(): string[] {
  if (!fs.existsSync(projectsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(projectsDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => fileName.replace(/\.md$/, ''));
}

export function getProjectSummaries(): ProjectSummary[] {
  if (!fs.existsSync(projectsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(projectsDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map(buildProjectSummary)
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime()
    );
}

export function getFeaturedProjects(limit = 3): ProjectSummary[] {
  const projects = getProjectSummaries();
  const featured = projects.filter((project) => project.featured);

  return (featured.length > 0 ? featured : projects).slice(0, limit);
}

export function getProject(slug: string): Project | null {
  const project = readProjectFile(slug);

  if (!project) {
    return null;
  }

  const translation = readProjectTranslationFile(slug);

  return {
    ...buildProjectSummaryFromParsed(slug, project.frontmatter, translation),
    content: project.content,
    contentZh: translation?.content,
  };
}

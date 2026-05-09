import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const projectsDirectory = path.join(process.cwd(), 'content', 'projects');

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

export type ProjectSummary = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
  description: string;
  githubUrl?: string;
  demoUrl?: string;
  featured: boolean;
  url: string;
};

export type Project = ProjectSummary & {
  content: string;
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
  frontmatter: ProjectFrontmatter
): ProjectSummary {
  return {
    slug,
    title: frontmatter.title || slug,
    date: frontmatter.date || new Date().toISOString().split('T')[0],
    tags: normalizeTags(frontmatter.tags),
    category: frontmatter.category || 'Projects',
    description: frontmatter.description || '',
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

function buildProjectSummary(fileName: string): ProjectSummary {
  const slug = fileName.replace(/\.md$/, '');
  const project = readProjectFile(slug);

  if (!project) {
    throw new Error(`Project file not found: ${fileName}`);
  }

  return buildProjectSummaryFromParsed(slug, project.frontmatter);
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

  return {
    ...buildProjectSummaryFromParsed(slug, project.frontmatter),
    content: project.content,
  };
}

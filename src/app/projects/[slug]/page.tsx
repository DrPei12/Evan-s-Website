import fs from 'fs';
import matter from 'gray-matter';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft, Calendar, ExternalLink, Github } from 'lucide-react';
import MarkdownContent from '@/components/MarkdownContent';

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface ProjectFrontmatter {
  title?: string;
  date?: string;
  tags?: string[];
  category?: string;
  githubUrl?: string;
  demoUrl?: string;
  description?: string;
}

interface GitHubRepository {
  owner: string;
  repo: string;
}

interface GitHubReadme {
  markdown: string;
  branch: string;
  path: string;
}

function parseGitHubRepository(url?: string): GitHubRepository | null {
  if (!url) {
    return null;
  }

  const match = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/)?$/i);
  if (!match) {
    return null;
  }

  return { owner: match[1], repo: match[2] };
}

function stripLeadingTitle(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const titleIndex = lines.findIndex((line, index) => index < 40 && line.trim().startsWith('# '));

  if (titleIndex !== -1) {
    lines.splice(titleIndex, 1);

    while (lines[titleIndex] !== undefined && lines[titleIndex].trim() === '') {
      lines.splice(titleIndex, 1);
    }
  }

  return lines.join('\n').trim();
}

async function fetchGitHubReadme(repository: GitHubRepository): Promise<GitHubReadme | null> {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${repository.owner}/${repository.repo}/readme`, {
      headers,
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return null;
    }

    const readme = await response.json();
    const markdown = Buffer.from(readme.content, 'base64').toString('utf-8');
    const downloadUrl = typeof readme.download_url === 'string' ? readme.download_url : '';
    const branchMatch = downloadUrl.match(
      new RegExp(`raw\\.githubusercontent\\.com/${repository.owner}/${repository.repo}/([^/]+)/`)
    );

    return {
      markdown,
      branch: branchMatch?.[1] || 'main',
      path: typeof readme.path === 'string' ? readme.path : 'README.md',
    };
  } catch {
    return null;
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const contentDir = path.join(process.cwd(), 'content', 'projects');
  const filePath = path.join(contentDir, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 dark:bg-gray-900">
        <div className="mx-auto max-w-4xl px-4 py-20">
          <Link
            href="/projects"
            className="mb-8 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={20} />
            Back to Projects
          </Link>
          <h1 className="mb-4 text-4xl font-bold">404 - Project Not Found</h1>
          <p className="text-gray-600 dark:text-gray-300">The project &quot;{slug}&quot; was not found.</p>
        </div>
      </div>
    );
  }

  const file = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(file);
  const frontmatter = data as ProjectFrontmatter;
  const repository = parseGitHubRepository(frontmatter.githubUrl);
  const readme = repository ? await fetchGitHubReadme(repository) : null;
  const markdown = stripLeadingTitle(readme?.markdown || content);

  return (
    <article className="min-h-screen bg-gray-50 pt-20 dark:bg-gray-900">
      <section className="border-b border-gray-200 bg-white/90 py-16 dark:border-gray-800 dark:bg-gray-800/90">
        <div className="mx-auto max-w-5xl px-4">
          <Link
            href="/projects"
            className="mb-8 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={20} />
            Back to Projects
          </Link>

          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            {frontmatter.date && (
              <span className="inline-flex items-center gap-2">
                <Calendar size={16} />
                {frontmatter.date}
              </span>
            )}
            {frontmatter.category && (
              <span className="rounded-full bg-accent-50 px-3 py-1 text-accent-600 dark:bg-accent-900/20 dark:text-accent-400">
                {frontmatter.category}
              </span>
            )}
            {readme && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300">
                README Rendered
              </span>
            )}
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-5xl">
            {frontmatter.title || slug}
          </h1>

          {frontmatter.description && (
            <p className="mb-8 max-w-3xl text-lg leading-8 text-gray-600 dark:text-gray-300">
              {frontmatter.description}
            </p>
          )}

          <div className="mb-8 flex flex-wrap gap-3">
            {frontmatter.githubUrl && (
              <a
                href={frontmatter.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gray-950 px-4 py-3 font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-100"
              >
                <Github size={18} />
                GitHub
              </a>
            )}
            {frontmatter.demoUrl && (
              <a
                href={frontmatter.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-4 py-3 font-medium text-white transition-colors hover:bg-accent-600"
              >
                <ExternalLink size={18} />
                Live Demo
              </a>
            )}
          </div>

          {frontmatter.tags && frontmatter.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {frontmatter.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-5xl px-4">
          <div className="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900/80 sm:p-10">
            <MarkdownContent
              markdown={markdown}
              githubContext={
                repository && readme
                  ? {
                      owner: repository.owner,
                      repo: repository.repo,
                      branch: readme.branch,
                      readmePath: readme.path,
                    }
                  : undefined
              }
            />
          </div>
        </div>
      </section>
    </article>
  );
}

export async function generateStaticParams() {
  const contentDir = path.join(process.cwd(), 'content', 'projects');

  if (!fs.existsSync(contentDir)) {
    return [];
  }

  return fs
    .readdirSync(contentDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({
      slug: file.replace('.md', ''),
    }));
}

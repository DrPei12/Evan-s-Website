import Link from 'next/link'
import { BookOpen, Boxes } from 'lucide-react'

import type { BlogPostSummary } from '@/lib/blog'
import type { AtlasEntry } from '@/lib/knowledgeAtlasTypes'
import type { ProjectSummary } from '@/lib/projects'

export function RelatedEvidence({
  entry,
  posts,
  projects,
  language,
}: {
  entry: AtlasEntry
  posts: BlogPostSummary[]
  projects: ProjectSummary[]
  language: 'en' | 'zh'
}) {
  const relatedPosts = entry.relatedPostSlugs
    .map((slug) => posts.find((post) => post.slug === slug))
    .filter((post): post is BlogPostSummary => Boolean(post))
  const relatedProjects = entry.relatedProjectSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is ProjectSummary => Boolean(project))

  return (
    <div className="grid gap-4">
      <EvidenceGroup
        title={language === 'zh' ? '相关文章' : 'Related Posts'}
        icon={<BookOpen size={16} aria-hidden="true" />}
      >
        {relatedPosts.length > 0 ? (
          relatedPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block rounded-md border border-neutral-200 px-3 py-2 text-sm transition hover:border-neutral-400 dark:border-white/10 dark:hover:border-white/30"
            >
              <span className="block font-medium text-neutral-950 dark:text-white">
                {language === 'zh' ? post.title : post.titleEn ?? post.title}
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {post.date}
              </span>
            </Link>
          ))
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {language === 'zh' ? '暂无关联文章。' : 'No related posts yet.'}
          </p>
        )}
      </EvidenceGroup>

      <EvidenceGroup
        title={language === 'zh' ? '相关项目' : 'Related Projects'}
        icon={<Boxes size={16} aria-hidden="true" />}
      >
        {relatedProjects.length > 0 ? (
          relatedProjects.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="block rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm transition hover:border-neutral-400 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/30"
            >
              <span className="block font-medium text-neutral-950 dark:text-white">
                {language === 'zh'
                  ? project.titleZh ?? project.title
                  : project.title}
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {language === 'zh'
                  ? project.descriptionZh ?? project.description
                  : project.description}
              </span>
            </Link>
          ))
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {language === 'zh' ? '暂无关联项目。' : 'No related projects yet.'}
          </p>
        )}
      </EvidenceGroup>
    </div>
  )
}

function EvidenceGroup({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white">
        {icon}
        {title}
      </h3>
      <div className="grid gap-2">{children}</div>
    </section>
  )
}

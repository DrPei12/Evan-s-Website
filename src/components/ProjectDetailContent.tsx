'use client'

import Link from 'next/link'
import { ArrowLeft, Calendar, ExternalLink, Github } from 'lucide-react'

import MarkdownContent from '@/components/MarkdownContent'
import ProjectReadme from '@/components/ProjectReadme'
import { useLanguage } from '@/components/LanguageProvider'
import {
  getLocalizedProjectCategory,
  getLocalizedProjectDescription,
  getLocalizedProjectTitle,
} from '@/lib/projectLocalization'
import type { Language } from '@/lib/i18n'
import type { Project } from '@/lib/projects'

const copy = {
  en: {
    back: 'Back to Projects',
    featured: 'Featured case study',
    liveDemo: 'Live Demo',
    caseStudy: 'Case Study',
  },
  zh: {
    back: '返回项目',
    featured: '精选案例',
    liveDemo: '在线演示',
    caseStudy: '案例复盘',
  },
} satisfies Record<Language, Record<string, string>>

function stripLeadingTitle(markdown: string, title: string) {
  const normalizedTitle = title.trim()
  const lines = markdown.split(/\r?\n/)
  const firstMeaningfulLine = lines.findIndex((line) => line.trim().length > 0)

  if (firstMeaningfulLine === -1) {
    return markdown
  }

  const headingMatch = lines[firstMeaningfulLine].match(/^#\s+(.+)$/)

  if (!headingMatch || headingMatch[1].trim() !== normalizedTitle) {
    return markdown
  }

  const remainingLines = lines.slice(firstMeaningfulLine + 1)

  while (remainingLines[0]?.trim() === '') {
    remainingLines.shift()
  }

  return remainingLines.join('\n').trim()
}

export default function ProjectDetailContent({ project }: { project: Project }) {
  const { language } = useLanguage()
  const text = copy[language]
  const title = getLocalizedProjectTitle(project, language)
  const description = getLocalizedProjectDescription(project, language)
  const category = getLocalizedProjectCategory(project, language)
  const content =
    language === 'zh' && project.contentZh ? project.contentZh : project.content
  const markdown = stripLeadingTitle(content, title)

  return (
    <article className="min-h-screen bg-gray-50 pt-20 dark:bg-gray-900">
      <section className="border-b border-gray-200 bg-white/90 py-16 dark:border-gray-800 dark:bg-gray-800/90">
        <div className="mx-auto max-w-5xl px-4">
          <Link
            href="/projects"
            className="mb-8 inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={20} />
            {text.back}
          </Link>

          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-2">
              <Calendar size={16} />
              {project.date}
            </span>
            <span className="rounded-full bg-accent-50 px-3 py-1 text-accent-600 dark:bg-accent-900/20 dark:text-accent-400">
              {category}
            </span>
            {project.featured && (
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                {text.featured}
              </span>
            )}
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-5xl">
            {title}
          </h1>

          {description && (
            <p className="mb-8 max-w-3xl text-lg leading-8 text-gray-600 dark:text-gray-300">
              {description}
            </p>
          )}

          <div className="mb-8 flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gray-950 px-4 py-3 font-medium text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-100"
              >
                <Github size={18} />
                GitHub
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-4 py-3 font-medium text-white transition-colors hover:bg-accent-600"
              >
                <ExternalLink size={18} />
                {text.liveDemo}
              </a>
            )}
          </div>

          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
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
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
              {text.caseStudy}
            </p>
          </div>
          <div className="rounded-[28px] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900/80 sm:p-10">
            <MarkdownContent markdown={markdown} />
          </div>
        </div>
      </section>

      <ProjectReadme slug={project.slug} githubUrl={project.githubUrl} />
    </article>
  )
}

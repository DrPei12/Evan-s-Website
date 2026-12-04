'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowUpRight, Calendar, Github } from 'lucide-react'

import MarkdownContent from '@/components/MarkdownContent'
import ProjectReadme from '@/components/ProjectReadme'
import ProjectFilm from '@/components/ProjectFilm'
import ProjectShowcase, { projectBrandAssets, SHOWCASE_SLUGS } from '@/components/ProjectShowcase'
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
    back: 'All Projects',
    featured: 'Featured',
    liveDemo: 'Live Demo',
    caseStudy: 'Case Study',
    sourceCode: 'View on GitHub',
  },
  zh: {
    back: '返回项目列表',
    featured: '精选案例',
    liveDemo: '在线演示',
    caseStudy: '项目复盘',
    sourceCode: '查看源码',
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
  const isZh = language === 'zh'
  const text = copy[language]
  const title = getLocalizedProjectTitle(project, language)
  const description = getLocalizedProjectDescription(project, language)
  const category = getLocalizedProjectCategory(project, language)
  const content =
    language === 'zh' && project.contentZh ? project.contentZh : project.content
  const markdown = stripLeadingTitle(content, title)
  const film = isZh ? project.filmZh : project.film
  const hasShowcase = SHOWCASE_SLUGS.has(project.slug)

  return (
    <article className="inner-page case-page">
      <header className="case-hero">
        <div className="case-shell">
          <Link href="/projects" className="back-link">
            <ArrowLeft size={16} />
            <span>{text.back}</span>
          </Link>

          <div className="case-meta-row">
            <span className="work-category">{category}</span>
            <span className="meta-dot" aria-hidden="true">·</span>
            <span className="case-date">
              <Calendar size={13} />
              {project.date}
            </span>
            {project.featured && (
              <span className="featured-chip">{text.featured}</span>
            )}
          </div>

          <div className="case-title-row">
            {projectBrandAssets[project.slug] && (
              <Image
                className={`project-brand-logo ${
                  projectBrandAssets[project.slug].wide
                    ? 'project-brand-logo--wide'
                    : ''
                }`}
                src={projectBrandAssets[project.slug].src}
                alt={`${project.title} logo`}
                width={projectBrandAssets[project.slug].wide ? 120 : 52}
                height={52}
              />
            )}
            <h1 className="case-title">{title}</h1>
          </div>

          {description && <p className="case-lead">{description}</p>}

          <div className="case-action-row">
            <div className="case-buttons">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary-link"
                >
                  <Github size={16} />
                  {text.sourceCode}
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="secondary-pill-link"
                >
                  {text.liveDemo}
                  <ArrowUpRight size={15} />
                </a>
              )}
            </div>

            {project.tags.length > 0 && (
              <div className="case-tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {film ? (
        <section className="case-shell case-showcase-wrap">
          <ProjectFilm key={film.src} film={film} language={language} />
        </section>
      ) : hasShowcase && (
        <section className="case-shell case-showcase-wrap">
          <ProjectShowcase slug={project.slug} title={title} isZh={isZh} />
        </section>
      )}

      <section className="case-shell case-body-section">
        <div className="case-panel">
          <div className="case-panel-head">
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {text.caseStudy}
            </p>
          </div>
          <MarkdownContent markdown={markdown} />
        </div>
      </section>

      {project.showReadme !== false && (
        <ProjectReadme slug={project.slug} githubUrl={project.githubUrl} />
      )}
    </article>
  )
}

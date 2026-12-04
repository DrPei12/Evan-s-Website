'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ExternalLink, Github } from 'lucide-react'

import ProjectShowcase, { projectBrandAssets, SHOWCASE_SLUGS } from '@/components/ProjectShowcase'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'
import { profileLinks } from '@/lib/profile'
import {
  getLocalizedProjectCategory,
  getLocalizedProjectDescription,
  getLocalizedProjectTitle,
} from '@/lib/projectLocalization'
import type { ProjectSummary } from '@/lib/projects'

const ALL_FILTER = 'all'

export default function ProjectsPageContent({
  projects,
}: {
  projects: ProjectSummary[]
}) {
  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER)
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const t = messages[language].projects

  const categories = useMemo(
    () => [
      ALL_FILTER,
      ...Array.from(new Set(projects.map((project) => project.category))).sort(),
    ],
    [projects]
  )

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { [ALL_FILTER]: projects.length }
    for (const p of projects) {
      map[p.category] = (map[p.category] || 0) + 1
    }
    return map
  }, [projects])

  const visibleProjects =
    selectedCategory === ALL_FILTER
      ? projects
      : projects.filter((project) => project.category === selectedCategory)

  const allLabel = isZh ? '全部' : 'All'
  const featuredLabel = isZh ? '精选' : 'Featured'
  const caseStudyLabel = isZh ? '阅读案例' : 'Read case study'

  return (
    <div className="inner-page">
      <section className="page-header section-shell">
        <motion.div
          className="page-header-grid"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
        >
          <div>
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {isZh ? '项目索引' : 'Work & Systems'}
            </p>
            <h1 className="page-title">{t.title}</h1>
            <p className="section-lead">
              {isZh
                ? '这里放着我做过的产品、开发者工具与自动化系统——从真实工作流里长出来，注重稳定与长期可用。'
                : 'Shipped products, developer tools, and AI automation systems—built from real workflows and designed to hold up in daily use.'}
            </p>
          </div>

          <div className="page-stat-pill">
            <span className="page-stat-num">{String(projects.length).padStart(2, '0')}</span>
            <span className="page-stat-label">
              {isZh ? '已收录项目' : 'Shipped Projects'}
            </span>
          </div>
        </motion.div>
      </section>

      <section className="section-shell filter-bar-wrap">
        <div className="filter-bar" role="tablist" aria-label={isZh ? '项目分类筛选' : 'Filter projects by category'}>
          {categories.map((category) => {
            const isActive = selectedCategory === category
            const label =
              category === ALL_FILTER
                ? allLabel
                : getLocalizedProjectCategory(category, language)

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`filter-pill${isActive ? ' is-active' : ''}`}
              >
                <span>{label}</span>
                <span className="filter-pill-count">{categoryCounts[category] ?? 0}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="section-shell projects-gallery-section">
        {visibleProjects.length === 0 ? (
          <div className="empty-state-card">
            <p>{t.empty}</p>
            <Link href="/admin" className="text-link">
              {t.emptyCta}
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="projects-editorial-grid">
            {visibleProjects.map((project, index) => {
              const title = getLocalizedProjectTitle(project, language)
              const hasShowcase = SHOWCASE_SLUGS.has(project.slug)
              const isLeadCard =
                selectedCategory === ALL_FILTER && index === 0 && (project.galleryLead || project.featured)
              const isGalleryLead = isLeadCard && project.galleryLead

              return (
                <motion.article
                  key={project.slug}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.36, delay: Math.min(index * 0.05, 0.25) }}
                  className={`work-tile project-archive-card${
                    isLeadCard ? ' project-archive-card--lead' : ''
                  }${isGalleryLead ? ' project-archive-card--gallery-lead' : ''}`}
                >
                  {hasShowcase && (
                    <Link
                      href={project.url}
                      aria-label={title}
                      className="work-visual-link"
                    >
                      <ProjectShowcase slug={project.slug} title={title} isZh={isZh} />
                    </Link>
                  )}

                  <div className="work-body">
                    <div className="work-meta">
                      <div className="project-meta-left">
                        <span className="work-category">
                          {getLocalizedProjectCategory(project, language)}
                        </span>
                        {project.featured && (
                          <span className="featured-chip">{featuredLabel}</span>
                        )}
                      </div>

                    {!isGalleryLead && (project.githubUrl || project.demoUrl) && (
                      <div className="work-meta-links">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub`}
                            className="work-icon-link"
                          >
                            <Github size={15} />
                          </a>
                        )}
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="work-icon-link"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}
                      </div>
                    )}
                    </div>

                    <div className="project-identity">
                      {!isGalleryLead && projectBrandAssets[project.slug] && (
                        <Image
                          className={`project-brand-logo ${
                            projectBrandAssets[project.slug].wide
                              ? 'project-brand-logo--wide'
                              : ''
                          }`}
                          src={projectBrandAssets[project.slug].src}
                          alt={`${project.title} logo`}
                          width={projectBrandAssets[project.slug].wide ? 110 : 42}
                          height={42}
                        />
                      )}
                      <h2>
                        <Link href={project.url}>{title}</Link>
                      </h2>
                    </div>

                    <p className="work-description">
                      {getLocalizedProjectDescription(project, language) ||
                        t.fallbackDescription}
                    </p>

                    {!isGalleryLead && project.tags.length > 0 && (
                      <div className="work-tags">
                        {project.tags.slice(0, 4).map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    )}

                    <div className="work-actions">
                      <Link href={project.url} className="text-link">
                        {isGalleryLead ? (isZh ? '查看项目' : 'Explore project') : caseStudyLabel}
                        <ArrowRight size={15} />
                      </Link>
                      {!isGalleryLead && <span className="project-date-stamp">{project.date}</span>}
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}
      </section>

      <section className="closing-note">
        <div className="section-shell">
          <div className="closing-note-card">
            <div className="closing-note-inner">
              <div>
                <p className="section-kicker">
                  <span className="kicker-index">02</span>
                  {isZh ? '开源与实验' : 'Open Source'}
                </p>
                <h2>{t.githubTitle}</h2>
                <p>
                  {isZh
                    ? '除了这里整理成案例的项目，更多脚本、CLI 小工具和实验性代码都在 GitHub 上持续更新。'
                    : t.githubDescription}
                </p>
              </div>
              <a
                href={profileLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-link"
              >
                <Github size={16} />
                {t.githubButton}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

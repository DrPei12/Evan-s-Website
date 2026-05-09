'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ExternalLink, Github } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'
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
  const t = messages[language].projects

  const categories = useMemo(
    () => [
      ALL_FILTER,
      ...Array.from(new Set(projects.map((project) => project.category))).sort(),
    ],
    [projects]
  )

  const visibleProjects =
    selectedCategory === ALL_FILTER
      ? projects
      : projects.filter((project) => project.category === selectedCategory)

  const allLabel = language === 'zh' ? '全部' : 'All'
  const featuredLabel = language === 'zh' ? '精选' : 'Featured'
  const caseStudyLabel = language === 'zh' ? '查看案例' : 'View case study'

  return (
    <div className="pt-20">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">{t.title}</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {t.description}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => {
              const isActive = selectedCategory === category

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 hover:bg-accent-500 hover:text-white'
                  }`}
                  aria-pressed={isActive}
                >
                  {category === ALL_FILTER
                    ? allLabel
                    : getLocalizedProjectCategory(category, language)}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {visibleProjects.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 mb-4">{t.empty}</p>
              <Link href="/admin" className="text-accent-500 hover:underline">
                {t.emptyCta} &rarr;
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleProjects.map((project, index) => (
                <motion.article
                  key={project.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <Link href={project.url} className="group">
                      <h2 className="text-xl font-bold transition-colors group-hover:text-accent-500">
                        {getLocalizedProjectTitle(project, language)}
                      </h2>
                    </Link>
                    {project.featured && (
                      <span className="shrink-0 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-600 dark:bg-accent-900/20 dark:text-accent-400">
                        {featuredLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <span>{getLocalizedProjectCategory(project, language)}</span>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                        aria-label={`${project.title} GitHub repository`}
                      >
                        <Github size={14} />
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 hover:text-gray-900 dark:hover:text-white"
                        aria-label={`${project.title} live demo`}
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                    {getLocalizedProjectDescription(project, language) ||
                      t.fallbackDescription}
                  </p>

                  {project.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href={project.url}
                    className="inline-flex text-sm font-semibold text-accent-500 hover:text-accent-600"
                  >
                    {caseStudyLabel} &rarr;
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">{t.githubTitle}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {t.githubDescription}
          </p>
          <a
            href="https://github.com/DrPei12"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
          >
            <Github size={24} />
            {t.githubButton}
            <ExternalLink size={20} />
          </a>
        </div>
      </section>
    </div>
  )
}

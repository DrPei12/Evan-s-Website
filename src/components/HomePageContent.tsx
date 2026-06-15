'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ExternalLink, Github } from 'lucide-react'

import Hero from '@/components/Hero'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'
import {
  getLocalizedProjectCategory,
  getLocalizedProjectDescription,
  getLocalizedProjectTitle,
} from '@/lib/projectLocalization'
import type { ProjectSummary } from '@/lib/projects'

export default function HomePageContent({
  featuredProjects,
}: {
  featuredProjects: ProjectSummary[]
}) {
  const { language } = useLanguage()
  const t = messages[language].home
  const isZh = language === 'zh'

  const knowledgeSignals = [
    {
      title: isZh ? '我的认知星轨' : 'Six Knowledge Planets',
      description: isZh
        ? '用星球与大洲组织 AI、Agent、RAG、开发工具、产品判断和个人系统。'
        : 'Browse AI, agents, RAG, developer tools, product judgment, and personal systems as planets and continents.',
    },
    {
      title: isZh ? '证据卡片' : 'Evidence Cards',
      description: isZh
        ? '每个条目保留状态、来源、相关文章、相关项目和修订记录。'
        : 'Each entry keeps status, sources, related posts, related projects, and revision notes attached.',
    },
    {
      title: isZh ? '搜索与索引' : 'Search and Index',
      description: isZh
        ? '不依赖 3D，也可以通过搜索、最近更新和列表模式进入内容。'
        : 'Search, recent updates, and list mode keep the atlas usable without 3D.',
    },
    {
      title: isZh ? '开放问题' : 'Open Questions',
      description: isZh
        ? '未验证假设会被明确标记，而不是包装成确定结论。'
        : 'Unverified hypotheses stay visibly marked instead of being presented as settled claims.',
    },
  ]

  return (
    <>
      <Hero />

      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-10">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-500 mb-3">
                {t.featuredEyebrow}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mb-3">
                {t.featuredTitle}
              </h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-2xl">
                {t.featuredDescription}
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-500 hover:text-accent-600"
            >
              {t.featuredCta}
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <article
                key={project.slug}
                className="flex h-full flex-col rounded-xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl dark:bg-gray-800"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-600 dark:bg-accent-900/20 dark:text-accent-400">
                    {getLocalizedProjectCategory(project, language)}
                  </span>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} GitHub repository`}
                        className="hover:text-gray-950 dark:hover:text-white"
                      >
                        <Github size={18} />
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live demo`}
                        className="hover:text-gray-950 dark:hover:text-white"
                      >
                        <ExternalLink size={18} />
                      </a>
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-3">
                  {getLocalizedProjectTitle(project, language)}
                </h3>
                <p className="text-sm leading-6 text-gray-600 dark:text-gray-300 mb-5">
                  {getLocalizedProjectDescription(project, language)}
                </p>

                <div className="mt-auto">
                  <div className="mb-5 flex flex-wrap gap-2">
                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium dark:bg-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={project.url}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-accent-500 hover:text-accent-600"
                  >
                    {t.caseStudyCta}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white dark:bg-gray-950 border-y border-gray-100 dark:border-gray-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center self-start gap-1.5 px-3 py-1 rounded-lg bg-accent-500/10 text-accent-600 dark:text-accent-400 text-xs font-bold uppercase tracking-wide">
                {isZh ? '知识星图' : 'Knowledge Atlas'}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {isZh ? '知识星图' : 'Knowledge Atlas'}
              </h2>
              <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-300">
                {isZh
                  ? '以星轨为序，收纳我正在生长的认知碎片。'
                  : 'A living map of my writing, projects, principles, and open questions.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                {knowledgeSignals.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-lg border border-gray-100 dark:border-gray-800"
                  >
                    <h4 className="font-bold text-sm mb-1">{item.title}</h4>
                    <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                href="/knowledge"
                className="inline-flex items-center justify-center self-start gap-2 px-6 py-3.5 bg-accent-500 hover:bg-accent-600 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                {isZh ? '进入知识星图' : 'Open Knowledge Atlas'}
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-gray-200/70 bg-[#f5ead3] shadow-2xl shadow-amber-950/10 dark:border-gray-800/80 dark:bg-gray-900">
              <Image
                src="/images/knowledge-atlas/knowledge-star-chart-v1.png"
                alt={
                  isZh
                    ? '以星轨和星图组织知识网络的概念图'
                    : 'A star chart illustration of knowledge nodes organized by orbit trails'
                }
                width={1672}
                height={941}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="aspect-[16/9] h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/45 dark:ring-white/10" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              {t.techTitle}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              {t.techDescription}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              'TypeScript',
              'Python',
              'React',
              'Next.js',
              'Node.js',
              'FastAPI',
              'RAG',
              'Agent Systems',
              'OpenAI',
              'PostgreSQL',
              'Docker',
              'codex',
            ].map((tech) => (
              <span
                key={tech}
                className="px-6 py-3 bg-white dark:bg-gray-800 rounded-full shadow-md text-sm font-medium hover:shadow-lg transition-shadow"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-accent-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t.ctaTitle}</h2>
          <p className="text-xl opacity-90 mb-8">{t.ctaDescription}</p>
          <Link
            href="/contact"
            className="inline-flex items-center px-8 py-4 bg-white text-accent-500 font-bold rounded-lg hover:bg-gray-100 transition-colors"
          >
            {t.ctaButton}
          </Link>
        </div>
      </section>
    </>
  )
}

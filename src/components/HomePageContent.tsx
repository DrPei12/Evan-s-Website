'use client'

import Link from 'next/link'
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
      title: isZh ? '主题入口' : 'Topic Console',
      description: isZh
        ? '按 Agent、RAG、产品思考等主题进入公开知识索引。'
        : 'Enter the public index through agents, RAG, product thinking, and systems.',
    },
    {
      title: isZh ? '阅读路径' : 'Reading Paths',
      description: isZh
        ? '把文章、专题和项目串成渐进路线。'
        : 'Follow structured routes across posts, topics, and projects.',
    },
    {
      title: isZh ? '带引用回答' : 'Cited Answers',
      description: isZh
        ? '对话结果保留来源与下一步跳转。'
        : 'Assistant replies keep sources and next-step links attached.',
    },
    {
      title: isZh ? '只读探索' : 'Read-only Scope',
      description: isZh
        ? '帮助跳转、筛选、总结和推荐，不执行写操作。'
        : 'Navigate, filter, summarize, and recommend without write actions.',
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
                {isZh ? '知识库 Beta' : 'Knowledge Beta'}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {isZh
                  ? '知识控制台与个人智能助理'
                  : 'Knowledge Console & AI Copilot'}
              </h2>
              <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-300">
                {isZh
                  ? '从这里进入 Evan 的公开知识索引：浏览主题、串联文章与项目，并用带引用的对话窗口生成下一步阅读路径。'
                  : "A public operating surface for Evan's writing and shipped work: browse topic maps, connect articles to projects, and ask a citation-backed assistant for a next reading path."}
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
                {isZh ? '进入知识库 Beta' : 'Launch Knowledge Beta'}
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="relative p-6 sm:p-8 bg-gray-50 dark:bg-gray-900/60 rounded-lg border border-gray-200/70 dark:border-gray-800/80 overflow-hidden shadow-inner flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-gray-800/80 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-xs font-mono text-gray-500 dark:text-gray-400">
                    knowledge.evan.payne / console
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-accent-500/10 text-[10px] font-bold font-mono text-accent-500 uppercase">
                  Beta V1
                </span>
              </div>

              <div className="flex flex-col gap-4 font-sans">
                <div className="self-end max-w-[85%] bg-accent-500 text-white text-xs px-3.5 py-2.5 rounded-lg shadow-sm">
                  {isZh
                    ? '帮我理解 Ouroboros 如何让 Agent 自我演化。'
                    : 'How does Ouroboros enable self-evolving agents?'}
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-accent-500/10 dark:bg-accent-500/20 flex items-center justify-center text-[10px] font-black text-accent-500 shrink-0">
                    E
                  </div>
                  <div className="flex flex-col gap-2 max-w-[85%]">
                    <div className="bg-white dark:bg-gray-900 text-xs px-3.5 py-2.5 rounded-lg border border-gray-100 dark:border-gray-800 text-gray-800 dark:text-gray-200 shadow-sm leading-relaxed">
                      {isZh
                        ? '可以从 Agent 运行时、评估沙箱和 ErrorPare 项目三处串联理解。先读 Harness Engineering，再看 Ouroboros 的递归闭环，最后进入项目实现。'
                        : 'Start with the agent harness, then read the Ouroboros runtime, then inspect how the same loop appears in ErrorPare. The path moves from evaluation to runtime to shipped tooling.'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[9px] px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-mono">
                        blog:ouroboros-self-evolving-agent
                      </span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-mono">
                        project:errorpare
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200/40 dark:border-gray-800/40 pt-4 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                  {isZh ? '当前知识连接' : 'Active Knowledge Path'}
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-accent-500 ring-4 ring-accent-500/20" />
                  <div className="h-0.5 bg-accent-500 flex-1 max-w-[80px]" />
                  <div className="text-[10px] font-mono font-bold bg-accent-500/10 text-accent-500 px-2 py-0.5 rounded border border-accent-500/25">
                    AI Agents
                  </div>
                  <div className="h-0.5 bg-gray-300 dark:bg-gray-700 flex-1 max-w-[40px]" />
                  <div className="text-[10px] font-mono text-gray-500 px-2 py-0.5 rounded border border-gray-300 dark:border-gray-700">
                    Developer Tools
                  </div>
                </div>
              </div>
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

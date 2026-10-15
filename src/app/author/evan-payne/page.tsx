import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Github, Linkedin, Mail, Rss } from 'lucide-react'

import XIcon from '@/components/icons/XIcon'
import { getBlogPosts } from '@/lib/blog'
import {
  getLocalizedBlogExcerpt,
  getLocalizedBlogTitle,
} from '@/lib/blogLocalization'
import { profileLinks } from '@/lib/profile'
import { getDisplayName } from '@/lib/identity'
import { getRequestLanguage } from '@/lib/serverLanguage'
import { authorUrl, getPersonJsonLd } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const title = getDisplayName(language)
  const description =
    language === 'zh'
      ? '裴云丞的作者实体页，记录其在 AI Agent、RAG 系统、开发者工具、软件工程和产品思考方向的写作与项目。'
      : 'Author profile for Evan Payne, an AI engineer writing about AI agents, RAG systems, developer tools, software engineering, and product thinking.'

  return {
    title: { absolute: title },
    description,
    alternates: {
      ...getLanguageAlternates('/author/evan-payne', language),
    },
    openGraph: {
      title,
      description,
      type: 'profile',
      url: getLanguageUrl('/author/evan-payne', language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
  }
}

export default async function AuthorPage() {
  const language = await getRequestLanguage()
  const displayName = getDisplayName(language)
  const posts = getBlogPosts().slice(0, 8)
  const intro =
    language === 'zh'
      ? '我构建并写作 AI Agent 工作流、RAG 系统、开发者工具、自动化产品，以及让大模型软件可靠服务真实用户的工程实践。'
      : 'I build and write about AI agent workflows, RAG systems, developer tools, automation products, and the engineering practices that make model-powered software reliable enough for real users.'
  const knowledgeTitle = language === 'zh' ? '知识领域' : 'Knowledge Areas'
  const recentTitle = language === 'zh' ? '近期写作' : 'Recent Writing'
  const profileTitle = language === 'zh' ? '权威作者实体' : 'Canonical Profile'
  const profileDescription =
    language === 'zh'
      ? `引用或索引我的文章时，请把这个页面作为作者实体 URL：${authorUrl}`
      : `Use this page as the author entity URL when citing or indexing my work: ${authorUrl}`
  const browseTopicsLabel = language === 'zh' ? '浏览专题' : 'Browse topics'
  const markdownLabel = language === 'zh' ? 'Markdown 全文' : 'Markdown'
  const rssLabel = language === 'zh' ? '订阅 RSS' : 'RSS'

  const knowledgeAreas =
    language === 'zh'
      ? [
          'AI Agent 与多智能体编程工作流',
          'RAG 系统、长期记忆与知识基础设施',
          '开发者工具、自动化与故障排查工作流',
          'AI 研究笔记、世界模型、算力与治理',
          '产品思考、个人知识系统与长期创造',
        ]
      : [
          'AI agents and multi-agent coding workflows',
          'RAG systems and long-term knowledge infrastructure',
          'Developer tools, automation, and debugging workflows',
          'AI research notes, world models, compute, and governance',
          'Product thinking and personal knowledge systems',
        ]

  const socialLinks = [
    { name: 'GitHub', href: profileLinks.github, icon: Github },
    { name: 'X', href: profileLinks.x, icon: XIcon },
    { name: 'LinkedIn', href: profileLinks.linkedin, icon: Linkedin },
    { name: 'Email', href: profileLinks.email, icon: Mail },
    { name: rssLabel, href: '/rss.xml?lang=zh', icon: Rss },
  ]

  return (
    <main className="min-h-screen bg-gray-50 pt-20 dark:bg-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPersonJsonLd()).replace(/</g, '\\u003c'),
        }}
      />
      <section className="bg-white py-16 dark:bg-gray-800">
        <div className="mx-auto max-w-4xl px-4">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
            {language === 'zh' ? '作者' : 'Author'}
          </p>
          <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">
            {displayName}
          </h1>
          <p className="text-lg leading-8 text-gray-600 dark:text-gray-300">
            {intro}
          </p>
          <p className="mt-4 text-sm leading-7 text-gray-500 dark:text-gray-400">
            AI agents, RAG systems, developer tools, software engineering,
            product thinking, and personal knowledge systems.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-accent-500 hover:text-accent-600 dark:border-gray-700 dark:text-gray-300 dark:hover:text-accent-400"
              >
                <link.icon size={16} />
                {link.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-4xl gap-6 px-4 md:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              {knowledgeTitle}
            </h2>
            <ul className="space-y-3 text-gray-600 dark:text-gray-300">
              {knowledgeAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
              {recentTitle}
            </h2>
            <div className="space-y-5">
              {posts.map((post) => (
                <article key={post.slug}>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition hover:text-accent-600 dark:hover:text-accent-400"
                    >
                      {getLocalizedBlogTitle(post, language)}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gray-500 dark:text-gray-400">
                    {getLocalizedBlogTitle(post, language === 'zh' ? 'en' : 'zh')}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    {getLocalizedBlogExcerpt(post, language)}
                  </p>
                  <a
                    href={`/blog/${post.slug}.md?lang=zh`}
                    className="mt-2 inline-flex text-xs font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400"
                  >
                    {markdownLabel}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-4xl px-4">
          <div className="rounded-xl bg-accent-500 p-6 text-white">
            <h2 className="mb-3 text-2xl font-bold">{profileTitle}</h2>
            <p className="mb-4 leading-7 text-white/90">{profileDescription}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/topics"
                className="inline-flex rounded-lg bg-white px-5 py-2 text-sm font-bold text-accent-600 transition hover:bg-gray-100"
              >
                {browseTopicsLabel}
              </Link>
              <Link
                href="/llms.txt"
                className="inline-flex rounded-lg border border-white/40 px-5 py-2 text-sm font-bold text-white transition hover:bg-white/10"
              >
                llms.txt
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

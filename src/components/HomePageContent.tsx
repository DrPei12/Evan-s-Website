'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ExternalLink, Github } from 'lucide-react'
import Hero from '@/components/Hero'
import ProjectShowcase, { projectBrandAssets } from '@/components/ProjectShowcase'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'
import { getLocalizedProjectCategory, getLocalizedProjectDescription, getLocalizedProjectTitle } from '@/lib/projectLocalization'
import type { ProjectSummary } from '@/lib/projects'

export default function HomePageContent({ featuredProjects }: { featuredProjects: ProjectSummary[] }) {
  const { language } = useLanguage()
  const t = messages[language].home
  const isZh = language === 'zh'
  const signals = isZh
    ? [ ['六个知识世界', 'AI、Agent、RAG、开发工具、产品判断与个人系统，各有自己的探索路径。'], ['证据与来源', '文章、项目、原则和修订记录，保留思考的来路。'], ['搜索与索引', '空间探索之外，也可以用搜索和列表直接进入内容。'], ['开放问题', '把未验证的假设与确定的结论分开。'] ]
    : [ ['Six knowledge worlds', 'AI, agents, RAG, developer tools, product judgment, and personal systems.'], ['Evidence & sources', 'Writing, projects, principles, and revision notes keep the reasoning visible.'], ['Search & index', 'Alongside spatial exploration, find content directly through search and lists.'], ['Open questions', 'Unverified hypotheses stay separate from settled conclusions.'] ]

  return (
    <>
      <Hero />
      <section className="home-work section-shell">
        <div className="home-section-head">
          <div>
            <p className="section-kicker">{t.featuredEyebrow}</p>
            <h2 className="section-heading">{t.featuredTitle}</h2>
            <p>{t.featuredDescription}</p>
          </div>
          <Link href="/projects" className="text-link">{t.featuredCta}<ArrowRight size={18} /></Link>
        </div>
        <div className="work-selection">
          {featuredProjects.map(project => (
            <article className="work-tile" key={project.slug}>
              <Link href={project.url} aria-label={getLocalizedProjectTitle(project, language)}><ProjectShowcase slug={project.slug} title={getLocalizedProjectTitle(project, language)} isZh={isZh} /></Link>
              <div className="work-meta">
                <span>{getLocalizedProjectCategory(project, language)}</span>
                <div className="work-meta-links">
                  {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={project.title + ' GitHub'}><Github size={16} /></a>}
                  {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={project.title + ' demo'}><ExternalLink size={16} /></a>}
                </div>
              </div>
              <div className="project-identity">
                {projectBrandAssets[project.slug] && <Image className={`project-brand-logo ${projectBrandAssets[project.slug].wide ? 'project-brand-logo--wide' : ''}`} src={projectBrandAssets[project.slug].src} alt={`${project.title} logo`} width={projectBrandAssets[project.slug].wide ? 110 : 48} height={48} />}
                <h3><Link href={project.url}>{getLocalizedProjectTitle(project, language)}</Link></h3>
              </div>
              <p>{getLocalizedProjectDescription(project, language)}</p>
              <div className="work-tags">{project.tags.slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}</div>
              <Link href={project.url} className="text-link">{t.caseStudyCta}<ArrowRight size={16} /></Link>
              {project.slug === 'clothingrecycler' && <a className="project-original-link" href="/images/projects/clothingrecycler-desktop.webp" target="_blank" rel="noopener noreferrer">{isZh ? '查看高清截图' : 'Full-size screenshot'}<ExternalLink size={13} /></a>}
              {project.slug === 'aitexttool' && <a className="project-original-link" href="/images/projects/aitexttool-interaction.webp" target="_blank" rel="noopener noreferrer">{isZh ? '查看完整示意图' : 'Full interaction concept'}<ExternalLink size={13} /></a>}
            </article>
          ))}
        </div>
      </section>
      <section className="atlas-portal">
        <div className="section-shell atlas-portal-inner">
          <div>
            <p className="section-kicker">{isZh ? '持续生长的认知' : 'An evolving body of knowledge'}</p>
            <h2 className="section-heading">{isZh ? '知识，自成宇宙。' : 'A universe of ideas.'}</h2>
            <p>{isZh ? '以星轨为序，连接我的文章、项目、原则，以及那些还没有答案的问题。' : 'Follow the connections between my writing, projects, principles, and questions still waiting for an answer.'}</p>
            <Link href="/knowledge" className="text-link" style={{ marginTop: '1.6rem' }}>{isZh ? '进入知识星图' : 'Explore the Knowledge Atlas'}<ArrowRight size={18} /></Link>
          </div>
          <div className="atlas-signals">{signals.map(([title, description]) => <div key={title}><h3>{title}</h3><p>{description}</p></div>)}</div>
        </div>
      </section>
      <section className="section-shell tool-directory">
        <div><p className="section-kicker">{isZh ? '构建的工具' : 'Tools of the practice'}</p><h2 className="section-heading">{t.techTitle}</h2><p>{t.techDescription}</p></div>
        <div className="tool-list">{['TypeScript', 'Python', 'React', 'Next.js', 'Node.js', 'FastAPI', 'RAG', 'Agent Systems', 'OpenAI', 'PostgreSQL', 'Docker', 'Codex'].map(tech => <span key={tech}>{tech}</span>)}</div>
      </section>
      <section className="closing-note">
        <div className="section-shell closing-note-inner"><div><h2>{t.ctaTitle}</h2><p>{t.ctaDescription}</p></div><Link href="/contact" className="primary-link">{t.ctaButton}<ArrowRight size={18} /></Link></div>
      </section>
    </>
  )
}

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
    ? [
      ['恒星系统', '从银河全景进入太阳系和其他恒星系统。'],
      ['行星与卫星', '近距离观察地球、月球、土星环和其他天体。'],
      ['星云、星团与彗星', '用天体选择器定位目标，观察轨道和动态场景。'],
      ['写作与索引', '网站原有的文章、专题和归档仍可从页眉或页脚打开。'],
    ]
    : [
      ['Star systems', 'Travel from the galaxy view to the Solar System and other star systems.'],
      ['Planets and moons', 'Explore Earth, the Moon, Saturn’s rings and other objects up close.'],
      ['Nebulae, clusters and comets', 'Find objects in the catalog and watch orbits and scenes in motion.'],
      ['Writing and topics', 'The site’s articles, topics and archive remain available in its navigation and footer.'],
    ]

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
            <h2 className="section-heading">Universe</h2>
            <p>{isZh ? '从银河全景出发，探索恒星系统、行星、卫星、星云和彗星。' : 'Explore star systems, planets, moons, nebulae and comets from an interactive galaxy view.'}</p>
            <Link href="/knowledge" className="text-link" style={{ marginTop: '1.6rem' }}>{isZh ? '进入 Universe' : 'Explore Universe'}<ArrowRight size={18} /></Link>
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

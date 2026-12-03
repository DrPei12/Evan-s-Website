'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import Hero from '@/components/Hero'
import ProjectShowcase, { projectBrandAssets } from '@/components/ProjectShowcase'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'
import {
  getLocalizedProjectCategory,
  getLocalizedProjectDescription,
  getLocalizedProjectTitle,
} from '@/lib/projectLocalization'
import type { ProjectSummary } from '@/lib/projects'

const TECH_STACK = [
  { name: 'TypeScript', domain: 'Language' },
  { name: 'Python', domain: 'AI / Backend' },
  { name: 'React', domain: 'Interface' },
  { name: 'Next.js', domain: 'App Router' },
  { name: 'Node.js', domain: 'Runtime' },
  { name: 'FastAPI', domain: 'API Engine' },
  { name: 'RAG', domain: 'Retrieval' },
  { name: 'Agent Systems', domain: 'Orchestration' },
  { name: 'OpenAI', domain: 'Models' },
  { name: 'PostgreSQL', domain: 'Data Layer' },
  { name: 'Docker', domain: 'Deployment' },
  { name: 'Codex', domain: 'Dev Workflow' },
]

export default function HomePageContent({
  featuredProjects,
}: {
  featuredProjects: ProjectSummary[]
}) {
  const { language } = useLanguage()
  const t = messages[language].home
  const isZh = language === 'zh'

  const signals = isZh
    ? [
        ['01', '恒星系统', '从银河全景切入太阳系与其他恒星系统。'],
        ['02', '行星与卫星', '近距离查看地球、月球、土星环等天体细节。'],
        ['03', '星云与彗星', '通过天体目录快速定位目标，观察轨道运动。'],
        ['04', '文章与专题', '技术笔记可从博客入口浏览，站点底部也提供专题索引。'],
      ]
    : [
        ['01', 'Star systems', 'Travel from the galaxy view to the Solar System and other star systems.'],
        ['02', 'Planets and moons', 'Explore Earth, the Moon, Saturn’s rings and other objects up close.'],
        ['03', 'Nebulae, clusters and comets', 'Find objects in the catalog and watch orbits and scenes in motion.'],
        ['04', 'Writing and topics', 'The site’s articles and topics remain available in its navigation and footer.'],
      ]

  return (
    <>
      <Hero />

      {/* Seamless optical horizon bridge from #000000 Hero into obsidian/paper content */}
      <div className="hero-horizon-bridge" aria-hidden="true" />

      <section className="home-work section-shell">
        <div className="home-section-head">
          <div>
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {t.featuredEyebrow}
            </p>
            <h2 className="section-heading">{t.featuredTitle}</h2>
            <p className="section-lead">{t.featuredDescription}</p>
          </div>
          <Link href="/projects" className="text-link">
            {t.featuredCta}
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="work-selection">
          {featuredProjects.map((project, index) => (
            <article
              className={`work-tile${index === 0 ? ' work-tile--featured' : ''}`}
              key={project.slug}
            >
              <Link
                href={project.url}
                aria-label={getLocalizedProjectTitle(project, language)}
                className="work-visual-link"
              >
                <ProjectShowcase
                  slug={project.slug}
                  title={getLocalizedProjectTitle(project, language)}
                  isZh={isZh}
                />
              </Link>

              <div className="work-body">
                <div className="work-meta">
                  <span className="work-category">
                    {getLocalizedProjectCategory(project, language)}
                  </span>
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
                        aria-label={`${project.title} demo`}
                        className="work-icon-link"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="project-identity">
                  {projectBrandAssets[project.slug] && (
                    <Image
                      className={`project-brand-logo ${
                        projectBrandAssets[project.slug].wide
                          ? 'project-brand-logo--wide'
                          : ''
                      }`}
                      src={projectBrandAssets[project.slug].src}
                      alt={`${project.title} logo`}
                      width={projectBrandAssets[project.slug].wide ? 110 : 44}
                      height={44}
                    />
                  )}
                  <h3>
                    <Link href={project.url}>
                      {getLocalizedProjectTitle(project, language)}
                    </Link>
                  </h3>
                </div>

                <p className="work-description">
                  {getLocalizedProjectDescription(project, language)}
                </p>

                <div className="work-tags">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <div className="work-actions">
                  <Link href={project.url} className="text-link">
                    {t.caseStudyCta}
                    <ArrowRight size={15} />
                  </Link>
                  {project.slug === 'clothingrecycler' && (
                    <a
                      className="project-original-link"
                      href="/images/projects/clothingrecycler-desktop.webp"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {isZh ? '查看高清截图' : 'Full-size screenshot'}
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                  {project.slug === 'aitexttool' && (
                    <a
                      className="project-original-link"
                      href="/images/projects/aitexttool-interaction.webp"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {isZh ? '查看完整示意图' : 'Full interaction concept'}
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="atlas-portal" data-galaxy-stage="true">
        <div className="section-shell">
          <div className="atlas-portal-card">
            <div className="atlas-portal-inner">
              <div className="atlas-portal-copy">
                <p className="section-kicker">
                  <span className="kicker-index">02</span>
                  {isZh ? '交互实验' : 'Interactive'}
                </p>
                <h2 className="section-heading">Universe</h2>
                <p className="atlas-portal-lead">
                  {isZh
                    ? '一个基于 WebGL 的交互式宇宙视图，可以从银河全景一路缩放到太阳系、行星、卫星与星云。'
                    : 'Explore star systems, planets, moons, nebulae and comets from an interactive galaxy view.'}
                </p>
                <Link href="/Universe" className="atlas-cta-link">
                  {isZh ? '进入 Universe' : 'Explore Universe'}
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="atlas-signals">
                {signals.map(([idx, title, description]) => (
                  <div className="atlas-signal-item" key={title}>
                    <span className="atlas-signal-index">{idx}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell tool-directory">
        <div className="tool-directory-head">
          <p className="section-kicker">
            <span className="kicker-index">03</span>
            {isZh ? '技术栈' : 'Stack'}
          </p>
          <h2 className="section-heading">{t.techTitle}</h2>
          <p className="section-lead">{t.techDescription}</p>
        </div>

        <div className="kinetic-marquee-wrap" aria-label={t.techTitle}>
          <div className="kinetic-track kinetic-track--left">
            {[...TECH_STACK.slice(0, 6), ...TECH_STACK.slice(0, 6)].map((tech, idx) => (
              <div className="kinetic-chip" key={`r1-${tech.name}-${idx}`}>
                <i className="kinetic-chip-dot" aria-hidden="true" />
                <strong>{tech.name}</strong>
                <span>{tech.domain}</span>
              </div>
            ))}
          </div>
          <div className="kinetic-track kinetic-track--right">
            {[...TECH_STACK.slice(6), ...TECH_STACK.slice(6)].map((tech, idx) => (
              <div className="kinetic-chip" key={`r2-${tech.name}-${idx}`}>
                <i className="kinetic-chip-dot" aria-hidden="true" />
                <strong>{tech.name}</strong>
                <span>{tech.domain}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-note">
        <div className="section-shell">
          <div className="closing-note-card">
            <div className="closing-note-inner">
              <div>
                <p className="section-kicker">
                  <span className="kicker-index">04</span>
                  {isZh ? '联系' : 'Contact'}
                </p>
                <h2>{t.ctaTitle}</h2>
                <p>{t.ctaDescription}</p>
              </div>
              <Link href="/contact" className="primary-link">
                {t.ctaButton}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

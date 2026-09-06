'use client'

import Link from 'next/link'
import { ArrowRight, Github, Linkedin } from 'lucide-react'

import EvanPayneStarfield from '@/components/EvanPayneStarfield'
import XIcon from '@/components/icons/XIcon'
import { useLanguage } from '@/components/LanguageProvider'
import { getDisplayName } from '@/lib/identity'
import { messages } from '@/lib/i18n'
import { profileLinks } from '@/lib/profile'

import styles from './Hero.module.css'

export default function Hero() {
  const { language } = useLanguage()
  const t = messages[language].hero

  return (
    <section
      className={styles.hero}
      aria-labelledby="home-hero-title"
      data-evan-hero="true"
    >
      <div className={styles.stage}>
        <EvanPayneStarfield language={language} />

        <h1 id="home-hero-title" className="sr-only">
          {getDisplayName(language)}
        </h1>

        <div className={styles.interface}>
          <div className={styles.title} aria-hidden="true">
            <span className={styles.namePart}>Evan</span>
            <span className={styles.namePart}>Payne</span>
          </div>

          <div className={styles.meta}>
            <div className={styles.positioning}>
              <p className={styles.tagline}>{t.tagline}</p>
              <p className={styles.subtitle}>{t.subtitle}</p>
            </div>

            <div className={styles.actions}>
              <Link href="/projects" className={styles.primaryAction}>
                {t.viewProjects}
                <ArrowRight aria-hidden="true" size={17} strokeWidth={1.8} />
              </Link>
              <Link href="/contact" className={styles.secondaryAction}>
                {t.contactMe}
              </Link>
            </div>

            <div
              className={styles.socials}
              role="group"
              aria-label={language === 'zh' ? '社交链接' : 'Social links'}
            >
              <a
                href={profileLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="GitHub"
              >
                <Github aria-hidden="true" size={19} strokeWidth={1.7} />
              </a>
              <a
                href={profileLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="LinkedIn"
              >
                <Linkedin aria-hidden="true" size={19} strokeWidth={1.7} />
              </a>
              <a
                href={profileLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="X"
              >
                <XIcon aria-hidden="true" width={18} height={18} />
              </a>
            </div>
          </div>
        </div>
      </div>

    </section>
  )
}

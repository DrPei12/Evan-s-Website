'use client'

import Link from 'next/link'
import { useState, type CSSProperties } from 'react'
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
  const [nameVisible, setNameVisible] = useState(false)

  return (
    <section
      className={styles.hero}
      aria-labelledby="home-hero-title"
      data-evan-hero="true"
      data-name-visible={nameVisible}
    >
      <div className={styles.stage}>
        <EvanPayneStarfield language={language} onNameVisible={setNameVisible} />

        <h1 id="home-hero-title" className="sr-only">
          {getDisplayName(language)}
        </h1>

        <div className={styles.interface}>
          <div className={styles.title} aria-hidden="true">
            {['Evan', 'Payne'].map((word, wordIndex) => (
              <span key={word} className={styles.namePart}>
                {Array.from(word).map((letter, index) => (
                  <span key={index} className={styles.letter} style={{ '--letter-delay': `${(wordIndex * 4 + index) * 48}ms` } as CSSProperties}>{letter}</span>
                ))}
              </span>
            ))}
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

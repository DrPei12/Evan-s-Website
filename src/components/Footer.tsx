'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Github, Linkedin, Mail } from 'lucide-react'
import XIcon from '@/components/icons/XIcon'
import { messages } from '@/lib/i18n'
import { useLanguage } from '@/components/LanguageProvider'
import { getDisplayName } from '@/lib/identity'
import { getLanguagePath } from '@/lib/localizedUrls'
import { profileLinks } from '@/lib/profile'

export default function Footer() {
  const pathname = usePathname()
  const currentYear = new Date().getFullYear()
  const { language } = useLanguage()
  const t = messages[language].footer

  const socialLinks = [
    { name: 'GitHub', href: profileLinks.github, icon: Github },
    { name: 'X', href: profileLinks.x, icon: XIcon },
    { name: 'LinkedIn', href: profileLinks.linkedin, icon: Linkedin },
    { name: 'Email', href: profileLinks.email, icon: Mail },
  ]

  const utilityLinks =
    language === 'zh'
      ? [
          { name: '项目', href: '/projects' },
          { name: '博客', href: '/blog' },
          { name: '专题', href: '/topics' },
          { name: '作者', href: '/author/evan-payne' },
          { name: 'RSS', href: '/rss.xml?lang=zh' },
          { name: 'llms.txt', href: '/llms.txt' },
        ]
      : [
          { name: 'Projects', href: '/projects' },
          { name: 'Blog', href: '/blog' },
          { name: 'Topics', href: '/topics' },
          { name: 'Author', href: '/author/evan-payne' },
          { name: 'RSS', href: '/rss.xml?lang=en' },
          { name: 'llms.txt', href: '/llms.txt' },
        ]

  return (
    <footer className="site-footer">
      <div className="section-shell">
        <div className="footer-signature">
          <Link href="/" className="footer-wordmark">
            Evan Payne
          </Link>
          <p className="footer-tagline">
            {t.role}
            <br />
            {language === 'zh' ? '写代码，做用得住的工具。' : 'Writing code. Shipping tools that last.'}
          </p>
        </div>

        <div className="footer-links">
          <nav aria-label={language === 'zh' ? '页脚导航' : 'Footer navigation'}>
            <a
              href={getLanguagePath(pathname, 'en')}
              hrefLang="en"
              lang="en"
              className={language === 'en' ? 'is-current-lang' : undefined}
            >
              English
            </a>
            <a
              href={getLanguagePath(pathname, 'zh')}
              hrefLang="zh-CN"
              lang="zh-CN"
              className={language === 'zh' ? 'is-current-lang' : undefined}
            >
              中文
            </a>
            <span className="footer-sep" aria-hidden="true">/</span>
            {utilityLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="footer-social">
            {socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.name}
                className="footer-social-btn"
              >
                <link.icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {currentYear} {getDisplayName(language)}. {t.rights}
          </p>
          <span>SHANGHAI</span>
        </div>
      </div>
    </footer>
  )
}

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
  const isHome = pathname === '/'
  const currentYear = new Date().getFullYear()
  const { language } = useLanguage()
  const t = messages[language].footer

  const socialLinks = [
    { name: 'GitHub', href: profileLinks.github, icon: Github },
    { name: 'X', href: profileLinks.x, icon: XIcon },
    {
      name: 'LinkedIn',
      href: profileLinks.linkedin,
      icon: Linkedin,
    },
    { name: 'Email', href: profileLinks.email, icon: Mail },
  ]
  const utilityLinks =
    language === 'zh'
      ? [
          { name: '专题', href: '/topics' },
          { name: '归档', href: '/archive' },
          { name: '作者', href: '/author/evan-payne' },
          { name: 'RSS', href: '/rss.xml?lang=zh' },
          { name: 'llms.txt', href: '/llms.txt' },
        ]
      : [
          { name: 'Topics', href: '/topics' },
          { name: 'Archive', href: '/archive' },
          { name: 'Author', href: '/author/evan-payne' },
          { name: 'RSS', href: '/rss.xml?lang=en' },
          { name: 'llms.txt', href: '/llms.txt' },
        ]

  const languageLinks = (
    <>
      <a href={getLanguagePath(pathname, 'en')} hrefLang="en" lang="en">English</a>
      <a href={getLanguagePath(pathname, 'zh')} hrefLang="zh-CN" lang="zh-CN">中文</a>
    </>
  )

  if (!isHome) {
  return (
    <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0 text-center md:text-left">
            <Link href="/" className="text-xl font-bold">
              Evan<span className="text-accent-500">.</span>
            </Link>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {t.role}
            </p>
          </div>

          <div className="flex items-center space-x-6">
            {socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-accent-500 dark:text-gray-400 dark:hover:text-accent-400 transition-colors"
                aria-label={link.name}
              >
                <link.icon size={20} />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800">
          <nav
            aria-label="Footer"
            className="mb-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm"
          >
            {languageLinks}
            {utilityLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-500 transition-colors hover:text-accent-500 dark:text-gray-400 dark:hover:text-accent-400"
              >
                {link.name}
              </Link>
            ))}
          </nav>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            &copy; {currentYear} {getDisplayName(language)}. {t.rights}
          </p>
        </div>
      </div>
    </footer>
  )
  }

  return (
    <footer className="site-footer">
      <div className="section-shell">
        <div className="footer-signature">
          <Link href="/">Evan Payne.</Link>
          <p>{t.role}<br />{language === 'zh' ? '探索想法，构建系统。' : 'Exploring ideas. Building systems.'}</p>
        </div>
        <div className="footer-links">
          <nav aria-label={language === 'zh' ? '页脚导航' : 'Footer navigation'}>
            {languageLinks}
            {utilityLinks.map(link => <Link key={link.href} href={link.href}>{link.name}</Link>)}
          </nav>
          <div className="footer-social">
            {socialLinks.map(link => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.name}><link.icon size={18} /></a>)}
          </div>
        </div>
        <div className="footer-bottom"><p>&copy; {currentYear} {getDisplayName(language)}. {t.rights}</p><span>DESIGNED TO EXPLORE</span></div>
      </div>
    </footer>
  )
}

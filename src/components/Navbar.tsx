'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sun, Moon, Monitor, Globe } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()
  const darkAtlasWorld =
    pathname.startsWith('/knowledge/ai-research') ||
    pathname.startsWith('/knowledge/ai-agents') ||
    pathname.startsWith('/knowledge/personal-systems')
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { language, toggleLanguage } = useLanguage()
  const t = messages[language]
  const navItems = [
    { name: t.navbar.home, href: '/' },
    { name: t.navbar.about, href: '/about' },
    { name: t.navbar.projects, href: '/projects' },
    { name: t.navbar.blog, href: '/blog' },
    { name: t.navbar.knowledge, href: '/knowledge', beta: true },
    { name: t.navbar.contact, href: '/contact' },
  ]

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system']
    const currentIndex = themes.indexOf(theme || 'system')
    const nextIndex = (currentIndex + 1) % themes.length
    setTheme(themes[nextIndex])
  }

  const getThemeIcon = () => {
    if (!mounted) {
      return <Sun size={20} className="theme-icon" />
    }

    return theme === 'system' ? (
      <Monitor size={20} className="theme-icon" />
    ) : resolvedTheme === 'dark' ? (
      <Moon size={20} className="theme-icon" />
    ) : (
      <Sun size={20} className="theme-icon" />
    )
  }

  const languageButtonClass =
    language === 'zh'
      ? darkAtlasWorld
        ? 'bg-teal-200/10 text-teal-50 hover:bg-teal-200/15'
        : 'bg-accent-50 text-accent-500 dark:bg-accent-900/20 dark:text-accent-400'
      : darkAtlasWorld
        ? 'text-teal-50 hover:bg-white/10'
        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
  const chromeButtonClass = darkAtlasWorld
    ? 'text-teal-50 hover:bg-white/10'
    : 'hover:bg-gray-100 dark:hover:bg-gray-800'

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        darkAtlasWorld ? 'text-teal-50' : ''
      } ${
        scrolled
          ? darkAtlasWorld
            ? 'bg-[#06171b]/90 backdrop-blur-md shadow-md shadow-black/20'
            : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-md'
          : darkAtlasWorld
            ? 'bg-[#06171b]/25 backdrop-blur-sm'
            : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold" suppressHydrationWarning>
            Evan<span className="text-accent-500">.</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-200 ${
                  pathname === item.href
                    ? 'text-accent-500'
                    : darkAtlasWorld
                      ? 'text-teal-50/75 hover:text-teal-50'
                      : 'text-gray-600 dark:text-gray-300 hover:text-accent-500 dark:hover:text-accent-400'
                }`}
              >
                {item.name}
                {item.beta && (
                  <span className="rounded-full bg-accent-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-accent-500 dark:bg-accent-500/15 dark:text-accent-300">
                    beta
                  </span>
                )}
                {pathname === item.href && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent-500"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </Link>
            ))}

            <button
              onClick={cycleTheme}
              className={`p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 transition-colors ${chromeButtonClass}`}
              aria-label={t.navbar.theme}
              title={t.navbar.theme}
            >
              {getThemeIcon()}
            </button>
            <button
              onClick={toggleLanguage}
              className={`p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 transition-colors ${languageButtonClass}`}
              aria-label={t.navbar.language}
              aria-pressed={language === 'zh'}
              title={t.navbar.language}
            >
              <Globe size={20} />
            </button>
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <button
              onClick={cycleTheme}
              className={`p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 transition-colors ${chromeButtonClass}`}
              aria-label={t.navbar.theme}
              title={t.navbar.theme}
            >
              {getThemeIcon()}
            </button>
            <button
              onClick={toggleLanguage}
              className={`p-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 transition-colors ${languageButtonClass}`}
              aria-label={t.navbar.language}
              aria-pressed={language === 'zh'}
              title={t.navbar.language}
            >
              <Globe size={20} />
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 rounded-lg transition-colors ${chromeButtonClass}`}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden border-t ${
              darkAtlasWorld
                ? 'bg-[#06171b] border-teal-100/10'
                : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800'
            }`}
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? 'bg-accent-50 dark:bg-accent-900/20 text-accent-500'
                      : darkAtlasWorld
                        ? 'text-teal-50/80 hover:bg-white/10 hover:text-teal-50'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {item.name}
                  {item.beta && (
                    <span className="rounded-full bg-accent-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-accent-500 dark:bg-accent-500/15 dark:text-accent-300">
                      beta
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

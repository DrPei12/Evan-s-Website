'use client'

import { useState, useEffect, useRef } from 'react'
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
  const [homeHeroActive, setHomeHeroActive] = useState(true)
  const scrollSentinelRef = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  const immersiveHome = pathname === '/' && homeHeroActive
  // Keep Orbit/Knowledge world navigation behavior from the release baseline;
  // the homepage is the only new immersive surface in this release.
  const darkAtlasWorld = pathname.startsWith('/knowledge/space')
  const onDarkSurface = darkAtlasWorld || immersiveHome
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
    const sentinel = scrollSentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (pathname !== '/') {
      setHomeHeroActive(false)
      return
    }

    const hero = document.querySelector('[data-evan-hero]')
    if (!hero) return

    const observer = new IntersectionObserver(
      ([entry]) => setHomeHeroActive(entry.isIntersecting),
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 }
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [pathname])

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
      ? onDarkSurface
        ? 'bg-teal-200/10 text-teal-50 hover:bg-teal-200/15'
        : 'bg-accent-50 text-accent-500 dark:bg-accent-900/20 dark:text-accent-400'
      : onDarkSurface
        ? 'text-teal-50 hover:bg-white/10'
        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
  const chromeButtonClass = onDarkSurface
    ? 'text-teal-50 hover:bg-white/10'
    : 'hover:bg-gray-100 dark:hover:bg-gray-800'

  return (
    <>
      <span
        ref={scrollSentinelRef}
        className="pointer-events-none absolute left-0 top-5 h-px w-px"
        aria-hidden="true"
      />
      <nav
        aria-label={language === 'zh' ? '主导航' : 'Main navigation'}
        data-immersive={onDarkSurface}
        data-scrolled={scrolled}
        className={`${pathname === '/' ? 'site-nav' : ''} fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          onDarkSurface ? 'text-teal-50' : ''
        } ${
          scrolled
            ? onDarkSurface
              ? 'bg-[#06171b]/90 backdrop-blur-md shadow-md shadow-black/20'
              : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-md'
            : darkAtlasWorld
              ? 'bg-[#06171b]/25 backdrop-blur-sm'
              : 'bg-transparent'
        }`}
      >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className={`${pathname === '/' ? 'site-wordmark' : ''} text-xl font-bold`} suppressHydrationWarning>
            {pathname === '/' ? <><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="9" /><ellipse cx="16" cy="16" rx="15" ry="5" transform="rotate(-35 16 16)" /><circle cx="16" cy="16" r="2" fill="currentColor" /></svg><span>Evan Payne<span className="text-accent-500">.</span></span></> : <>Evan<span className="text-accent-500">.</span></>}
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`)) ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-200 ${
                  pathname === item.href
                    ? 'text-accent-500'
                    : onDarkSurface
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
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden border-t ${
              onDarkSurface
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
                      : onDarkSurface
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
    </>
  )
}

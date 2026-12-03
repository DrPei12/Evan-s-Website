'use client'

import { useState, useEffect, useRef, useId } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useLanguage } from '@/components/LanguageProvider'
import { messages } from '@/lib/i18n'

/**
 * Bespoke isometric crystal EP monogram inscribed in a polyhedral lattice.
 * Vector-refined from the user's concept art for crisp legibility at 28px & dual-theme contrast.
 */
function EpCrystalMark() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="site-wordmark-ep"
    >
      <defs>
        <linearGradient id={`${uid}-e`} x1="5" y1="6" x2="18" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ep-hi)" />
          <stop offset="52%" stopColor="var(--ep-mid)" />
          <stop offset="100%" stopColor="var(--ep-lo)" />
        </linearGradient>
        <linearGradient id={`${uid}-p`} x1="17" y1="11" x2="31" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ep-hi)" />
          <stop offset="46%" stopColor="var(--ep-mid)" />
          <stop offset="100%" stopColor="var(--ep-lo)" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="18" y1="11" x2="30" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ep-hi)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--ep-accent)" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Outer precision polyhedral crystal lattice */}
      <polygon
        points="18,2.2 30.6,9.5 30.6,24.5 18,33.6 5.4,24.5 5.4,9.5"
        stroke="var(--ep-wire)"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* Subtle internal crystal tension ribs */}
      <path
        d="M18 2.2 L17.6 6.2 M30.6 9.5 L26.5 12.2 M30.6 24.5 L21.2 26.8 M5.4 24.5 L15.6 29.0"
        stroke="var(--ep-wire)"
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Isometric E (left crystal plane: upper & middle arms rise right, base arm descends along hex edge) */}
      <path
        d="M6.6 10.2 L17.4 5.8 L17.4 9.5 L10.2 12.5 V16.2 L16.9 13.4 L16.9 17.0 L10.2 19.8 V23.1 L16.3 25.8 L16.3 29.3 L6.6 24.8 Z"
        fill={`url(#${uid}-e)`}
        stroke="var(--ep-edge)"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />

      {/* Sculpted P (right folded crystal ribbon + tapered vertical spine down to bottom apex) */}
      <path
        d="M18.4 11.8 H25.0 C28.6 11.8 30.4 13.8 30.2 16.9 C30.0 19.8 28.0 21.8 24.4 23.0 L21.4 24.0 V29.5 L18.4 32.8 V21.2 L23.6 19.5 C25.7 18.8 26.8 17.7 26.8 16.3 C26.8 14.9 25.8 14.2 24.1 14.2 H18.4 Z"
        fill={`url(#${uid}-p)`}
        stroke="var(--ep-edge)"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />
      {/* Specular crest highlight along P's folded upper curve */}
      <path
        d="M18.8 12.2 H24.9 C27.8 12.2 29.5 13.5 29.7 15.6"
        stroke={`url(#${uid}-sheen)`}
        strokeWidth="1.05"
        strokeLinecap="round"
      />

      {/* Key starlight vertex nodes */}
      <circle cx="18" cy="2.2" r="1.25" fill="var(--ep-node)" />
      <circle cx="6.6" cy="10.2" r="1.0" fill="var(--ep-node)" opacity="0.88" />
      <circle cx="30.2" cy="15.8" r="1.05" fill="var(--ep-node)" opacity="0.92" />
      <circle cx="6.6" cy="24.8" r="1.0" fill="var(--ep-node)" opacity="0.85" />
      <circle cx="18.4" cy="33.2" r="1.25" fill="var(--ep-node)" />
    </svg>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [homeHeroActive, setHomeHeroActive] = useState(true)
  const scrollSentinelRef = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  const immersiveHome = pathname === '/' && homeHeroActive
  const darkUniverse = pathname === '/Universe'
  const onDarkSurface = darkUniverse || immersiveHome
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { language, toggleLanguage } = useLanguage()
  const t = messages[language]

  const navItems = [
    { name: t.navbar.home, href: '/' },
    { name: t.navbar.about, href: '/about' },
    { name: t.navbar.projects, href: '/projects' },
    { name: t.navbar.blog, href: '/blog' },
    { name: t.navbar.universe, href: '/Universe' },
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
    const themes = ['dark', 'light', 'system']
    const currentIndex = themes.indexOf(theme || 'dark')
    const nextIndex = (currentIndex + 1) % themes.length
    setTheme(themes[nextIndex])
  }

  const getThemeIcon = () => {
    if (!mounted) {
      return <Moon size={16} strokeWidth={1.75} className="theme-icon" />
    }

    return theme === 'system' ? (
      <Monitor size={16} strokeWidth={1.75} className="theme-icon" />
    ) : resolvedTheme === 'dark' ? (
      <Moon size={16} strokeWidth={1.75} className="theme-icon" />
    ) : (
      <Sun size={16} strokeWidth={1.75} className="theme-icon" />
    )
  }

  const isItemActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`)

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
        className="site-nav fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      >
        <div className="site-nav-inner">
          <Link href="/" className="site-wordmark" suppressHydrationWarning>
            <EpCrystalMark />
            <span className="site-wordmark-text">Evan Payne</span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            <div className="flex items-center gap-7">
              {navItems.map((item) => {
                const active = isItemActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`site-nav-link ${active ? 'is-active' : ''}`}
                  >
                    {item.name}
                    {active && (
                      <motion.span
                        layoutId="navbar-indicator"
                        className="site-nav-indicator"
                        initial={false}
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      />
                    )}
                  </Link>
                )
              })}
            </div>

            <div className="site-nav-controls">
              <button
                type="button"
                onClick={cycleTheme}
                className="site-chrome-btn"
                aria-label={t.navbar.theme}
                title={t.navbar.theme}
              >
                {getThemeIcon()}
              </button>
              <button
                type="button"
                onClick={toggleLanguage}
                className="site-lang-btn"
                aria-label={t.navbar.language}
                aria-pressed={language === 'zh'}
                title={t.navbar.language}
              >
                {language === 'zh' ? 'EN' : '中文'}
              </button>
            </div>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              className="site-chrome-btn"
              aria-label={t.navbar.theme}
              title={t.navbar.theme}
            >
              {getThemeIcon()}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="site-lang-btn"
              aria-label={t.navbar.language}
              aria-pressed={language === 'zh'}
              title={t.navbar.language}
            >
              {language === 'zh' ? 'EN' : '中文'}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="site-chrome-btn"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="site-mobile-nav md:hidden"
            >
              <div className="site-mobile-nav-inner">
                {navItems.map((item) => {
                  const active = isItemActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`site-mobile-link ${active ? 'is-active' : ''}`}
                    >
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  )
}

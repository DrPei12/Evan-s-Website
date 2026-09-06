'use client'

import { usePathname } from 'next/navigation'
import { useLanguage } from '@/components/LanguageProvider'

/** The new visual theme is deliberately isolated to the homepage. */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const isHome = usePathname() === '/'
  const { language } = useLanguage()
  return (
    <div className={`min-h-screen flex flex-col${isHome ? ' home-observatory' : ''}`}>
      {isHome && <a className="site-skip" href="#site-content">{language === 'zh' ? '跳转到主要内容' : 'Skip to content'}</a>}
      {children}
    </div>
  )
}

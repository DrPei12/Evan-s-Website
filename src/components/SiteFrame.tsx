'use client'

import { usePathname } from 'next/navigation'
import { useLanguage } from '@/components/LanguageProvider'
import AmbientSpaceBackdrop from '@/components/AmbientSpaceBackdrop'
import OpticalEffectsProvider from '@/components/OpticalEffectsProvider'

/** Unified site shell applied globally across all routes with flowing optical depth layers. */
export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const { language } = useLanguage()

  return (
    <div
      className={`site-shell min-h-screen flex flex-col${isHome ? ' is-home' : ''}`}
      data-route={isHome ? 'home' : 'inner'}
    >
      <a className="site-skip" href="#site-content">
        {language === 'zh' ? '跳转到主要内容' : 'Skip to content'}
      </a>
      <AmbientSpaceBackdrop />
      <OpticalEffectsProvider />
      {children}
    </div>
  )
}

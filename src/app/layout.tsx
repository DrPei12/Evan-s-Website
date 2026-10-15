import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import './observatory.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ThemeProvider from '@/components/ThemeProvider'
import LanguageProvider from '@/components/LanguageProvider'
import { getPersonJsonLd, getWebSiteJsonLd } from '@/lib/seo'
import { getHtmlLang, getRequestLanguage } from '@/lib/serverLanguage'
import { siteUrl } from '@/lib/site'
import { getDisplayName } from '@/lib/identity'
import SiteFrame from '@/components/SiteFrame'

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  const displayName = getDisplayName(language)
  const title =
    language === 'zh'
      ? `${displayName} - AI Agent 与开发者工具构建者`
      : 'Evan Payne - AI Agent and Developer Tool Builder'
  const description =
    language === 'zh'
      ? `${displayName}的作品集与文章，聚焦 AI Agent、RAG 系统、开发者工具和实用自动化产品。`
      : 'Portfolio and writing from Evan Payne, focused on AI agents, RAG systems, developer tools, and practical automation products.'

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${displayName}`,
    },
    description,
    keywords: [
      'AI Engineer',
      'AI Agents',
      'Developer Tools',
      'RAG',
      'Automation',
      'Next.js',
      'TypeScript',
    ],
    authors: [{ name: displayName }],
    alternates: {
      ...getLanguageAlternates('/', language),
      types: {
        'application/rss+xml': `${siteUrl}/rss.xml?lang=${language}`,
      },
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: getLanguageUrl('/', language),
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const initialLanguage = await getRequestLanguage()
  const structuredData = [getPersonJsonLd(), getWebSiteJsonLd()]

  return (
    <html lang={getHtmlLang(initialLanguage)} suppressHydrationWarning>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
        <ThemeProvider>
          <LanguageProvider initialLanguage={initialLanguage}>
            <SiteFrame>
              <Navbar />
              <main id="site-content" className="site-content flex-grow">{children}</main>
              <Footer />
            </SiteFrame>
          </LanguageProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}

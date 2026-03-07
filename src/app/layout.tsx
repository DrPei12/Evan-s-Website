import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ThemeProvider from '@/components/ThemeProvider'
import LanguageProvider from '@/components/LanguageProvider'
import { siteUrl } from '@/lib/site'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Evan Payne - AI Engineer & Developer',
    template: '%s | Evan Payne',
  },
  description: 'Personal portfolio website showcasing projects and thoughts on AI, development, and technology.',
  keywords: ['AI Engineer', 'Developer', 'Portfolio', 'Next.js', 'TypeScript'],
  authors: [{ name: 'Evan Payne' }],
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': `${siteUrl}/rss.xml`,
    },
  },
  openGraph: {
    title: 'Evan Payne - AI Engineer & Developer',
    description: 'Personal portfolio website showcasing projects and thoughts.',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'Evan Payne - AI Engineer & Developer',
    description: 'Personal portfolio website showcasing projects and thoughts.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow">{children}</main>
              <Footer />
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

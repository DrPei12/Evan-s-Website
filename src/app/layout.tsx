import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ThemeProvider from '@/components/ThemeProvider'
import LanguageProvider from '@/components/LanguageProvider'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Evan Payne - AI Agent and Developer Tool Builder',
    template: '%s | Evan Payne',
  },
  description:
    'Portfolio and writing from Evan Payne, focused on AI agents, RAG systems, developer tools, and practical automation products.',
  keywords: [
    'AI Engineer',
    'AI Agents',
    'Developer Tools',
    'RAG',
    'Automation',
    'Next.js',
    'TypeScript',
  ],
  authors: [{ name: 'Evan Payne' }],
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': `${siteUrl}/rss.xml`,
    },
  },
  openGraph: {
    title: 'Evan Payne - AI Agent and Developer Tool Builder',
    description:
      'Projects and writing on AI agents, RAG systems, developer tools, and practical automation.',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'Evan Payne - AI Agent and Developer Tool Builder',
    description:
      'Projects and writing on AI agents, RAG systems, developer tools, and practical automation.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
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

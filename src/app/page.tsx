import type { Metadata } from 'next'

import HomePageContent from '@/components/HomePageContent'
import { getFeaturedProjects } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'AI Agent and Developer Tool Builder',
  description:
    'Evan Payne builds AI agent workflows, RAG products, and developer tools that turn complex software work into usable systems.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Evan Payne - AI Agent and Developer Tool Builder',
    description:
      'AI agent workflows, RAG products, and developer tools for builders who need practical automation.',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'Evan Payne - AI Agent and Developer Tool Builder',
    description:
      'AI agent workflows, RAG products, and developer tools for practical automation.',
  },
}

export default function Home() {
  return <HomePageContent featuredProjects={getFeaturedProjects()} />
}

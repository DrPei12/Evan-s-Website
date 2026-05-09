import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore Evan Payne projects across AI agents, RAG systems, developer tooling, automation, and practical software products.',
  alternates: {
    canonical: '/projects',
  },
  openGraph: {
    title: 'Projects by Evan Payne',
    description:
      'AI agents, RAG systems, developer tooling, automation, and practical software products.',
    type: 'website',
    url: '/projects',
  },
  twitter: {
    card: 'summary',
    title: 'Projects by Evan Payne',
    description:
      'AI agents, RAG systems, developer tooling, automation, and practical software products.',
  },
}

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

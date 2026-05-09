import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about Evan Payne, an AI engineer focused on agent workflows, RAG systems, developer tools, and practical automation.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Evan Payne',
    description:
      'AI engineer focused on agent workflows, RAG systems, developer tools, and practical automation.',
    type: 'profile',
    url: '/about',
  },
  twitter: {
    card: 'summary',
    title: 'About Evan Payne',
    description:
      'AI engineer focused on agent workflows, RAG systems, developer tools, and practical automation.',
  },
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact Evan Payne about AI engineering, developer tools, automation systems, RAG products, and collaboration opportunities.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Evan Payne',
    description:
      'Reach out about AI engineering, developer tools, automation systems, RAG products, and collaboration opportunities.',
    type: 'website',
    url: '/contact',
  },
  twitter: {
    card: 'summary',
    title: 'Contact Evan Payne',
    description:
      'Reach out about AI engineering, developer tools, automation systems, RAG products, and collaboration opportunities.',
  },
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

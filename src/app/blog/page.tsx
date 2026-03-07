import type { Metadata } from 'next'

import BlogPageContent from '@/components/BlogPageContent'
import { getBlogPosts } from '@/lib/blog'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.',
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: 'Blog',
    description:
      'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.',
    type: 'website',
    url: '/blog',
  },
  twitter: {
    card: 'summary',
    title: 'Blog',
    description:
      'Thoughts, tutorials, and essays on AI development, software engineering, and the tools shaping how we build.',
  },
}

export default function BlogPage() {
  return <BlogPageContent posts={getBlogPosts()} />
}

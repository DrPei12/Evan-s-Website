import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import ProjectDetailContent from '@/components/ProjectDetailContent'
import { getProject, getProjectSlugs } from '@/lib/projects'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)

  if (!project) {
    return {
      title: 'Project Not Found',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: project.url,
    },
    openGraph: {
      title: project.title,
      description: project.description,
      type: 'article',
      url: project.url,
      publishedTime: project.date,
      tags: project.tags,
    },
    twitter: {
      card: 'summary',
      title: project.title,
      description: project.description,
    },
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const project = getProject(slug)

  if (!project) {
    notFound()
  }

  return <ProjectDetailContent project={project} />
}

export async function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({
    slug,
  }))
}

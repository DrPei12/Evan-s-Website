import { getLanguageAlternates, getLanguageUrl } from '@/lib/localizedUrls'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getRequestLanguage } from '@/lib/serverLanguage'
import { getLocalizedProjectTitle, getLocalizedProjectDescription } from '@/lib/projectLocalization'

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

  const language = await getRequestLanguage()
  const title = getLocalizedProjectTitle(project, language)
  const description = getLocalizedProjectDescription(project, language)

  return {
    title,
    description,
    alternates: {
      ...getLanguageAlternates(project.url, language),
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: getLanguageUrl(project.url, language),
      publishedTime: project.date,
      locale: language === 'zh' ? 'zh_CN' : 'en_US',
      tags: project.tags,
    },
    twitter: {
      card: 'summary',
      title,
      description,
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

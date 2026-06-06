import type { Metadata } from 'next'
import { getKnowledgeConsoleData } from '@/lib/knowledge'
import KnowledgeConsoleClient from '@/components/knowledge/KnowledgeConsoleClient'

export const metadata: Metadata = {
  title: "Evan's Public Wiki | Evan Payne",
  description:
    "A compiled public wiki over Evan Payne's writing, projects, research trails, and source notes across AI agents, RAG systems, developer tools, product thinking, and personal systems.",
  alternates: {
    canonical: '/knowledge',
  },
}

export default function KnowledgePage() {
  const data = getKnowledgeConsoleData()

  return (
    <main className="min-h-screen bg-white pt-16 text-gray-950 dark:bg-gray-950 dark:text-white">
      <KnowledgeConsoleClient initialData={data} />
    </main>
  )
}

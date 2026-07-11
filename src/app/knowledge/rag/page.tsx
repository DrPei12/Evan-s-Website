import type { Metadata } from 'next'

import LibraryAtriumWorld from '@/components/knowledge-worlds/library-atrium/LibraryAtriumWorld'
import { getLibraryAtriumProjection } from '@/lib/knowledge-worlds/libraryAtriumProjection'

export const metadata: Metadata = {
  title: 'RAG Library Atrium | Knowledge Atlas',
  description:
    'Explore indexing, evidence, knowledge compilation, and persistent memory.',
  alternates: { canonical: '/knowledge/rag' },
}

export default function RAGWorldPage() {
  return <LibraryAtriumWorld projection={getLibraryAtriumProjection()} />
}

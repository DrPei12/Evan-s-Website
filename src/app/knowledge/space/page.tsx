import { redirect } from 'next/navigation'

import { getRetiredKnowledgeSpaceDestination } from '@/lib/retiredKnowledgeSpace'

export default async function SpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  redirect(getRetiredKnowledgeSpaceDestination(await searchParams))
}

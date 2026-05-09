import path from 'path'

export type ContentType = 'blog' | 'projects'

const validContentTypes = new Set<ContentType>(['blog', 'projects'])
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/

export function parseContentType(value: string | null): ContentType | null {
  if (!value || !validContentTypes.has(value as ContentType)) {
    return null
  }

  return value as ContentType
}

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && slugPattern.test(slug)
}

export function resolveContentFilePath(directory: string, slug: unknown) {
  if (!isValidSlug(slug)) {
    throw new Error('Invalid slug.')
  }

  const baseDirectory = path.resolve(directory)
  const filePath = path.resolve(baseDirectory, `${slug}.md`)

  if (
    filePath !== path.join(baseDirectory, `${slug}.md`) ||
    !filePath.startsWith(`${baseDirectory}${path.sep}`)
  ) {
    throw new Error('Invalid content path.')
  }

  return filePath
}

export function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) {
    return []
  }

  return tags
    .filter((tag): tag is string => typeof tag === 'string')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 20)
}

export function normalizeFrontmatterString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value.trim().slice(0, 300) : fallback
}

export function normalizeDate(value: unknown) {
  if (typeof value === 'string' && datePattern.test(value)) {
    return value
  }

  return new Date().toISOString().split('T')[0]
}

export function buildMarkdownDocument(input: {
  title: unknown
  date: unknown
  tags: unknown
  category: unknown
  content: unknown
}) {
  const title = normalizeFrontmatterString(input.title)
  const category = normalizeFrontmatterString(input.category, 'Uncategorized')
  const date = normalizeDate(input.date)
  const tags = normalizeTags(input.tags)
  const content =
    typeof input.content === 'string' ? input.content.slice(0, 200_000) : ''

  if (!title) {
    throw new Error('Title is required.')
  }

  return `---
title: ${JSON.stringify(title)}
date: ${JSON.stringify(date)}
tags: [${tags.map((tag) => JSON.stringify(tag)).join(', ')}]
category: ${JSON.stringify(category)}
---

${content}`
}

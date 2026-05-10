import type { Language } from '@/lib/i18n'

export const ALL_BLOG_CATEGORY_FILTER = 'all'
export const IDEAS_BLOG_CATEGORY_KEY = 'ideas'

const CATEGORY_ALIASES: Record<string, string> = {
  idea: IDEAS_BLOG_CATEGORY_KEY,
  ideas: IDEAS_BLOG_CATEGORY_KEY,
  '想法': IDEAS_BLOG_CATEGORY_KEY,
  '想法/ideas': IDEAS_BLOG_CATEGORY_KEY,
}

const CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  [IDEAS_BLOG_CATEGORY_KEY]: {
    en: 'Ideas',
    zh: '想法',
  },
}

export function getBlogCategoryKey(category: string) {
  const normalizedCategory = category.trim().toLowerCase()

  return CATEGORY_ALIASES[normalizedCategory] ?? category.trim()
}

export function getLocalizedBlogCategory(
  category: string,
  language: Language
) {
  const categoryKey = getBlogCategoryKey(category)

  return CATEGORY_LABELS[categoryKey]?.[language] ?? category.trim()
}

export function compareBlogCategoryKeys(left: string, right: string) {
  if (left === IDEAS_BLOG_CATEGORY_KEY && right !== IDEAS_BLOG_CATEGORY_KEY) {
    return -1
  }

  if (right === IDEAS_BLOG_CATEGORY_KEY && left !== IDEAS_BLOG_CATEGORY_KEY) {
    return 1
  }

  return left.localeCompare(right)
}

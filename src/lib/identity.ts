import type { Language } from '@/lib/languagePreference'

export const englishDisplayName = 'Evan Payne'
export const chineseDisplayName = '裴云丞'

export function getDisplayName(language: Language) {
  return language === 'zh' ? chineseDisplayName : englishDisplayName
}

import { siteUrl } from './site.ts'
import type { Language } from './languagePreference.ts'

// Explicit URLs let crawlers and shared links select a language without cookies.
export function getLanguageUrl(path: string, language: Language) {
  const url = new URL(path, siteUrl)
  url.searchParams.set('lang', language)
  return url.toString()
}

export function getLanguagePath(path: string, language: Language) {
  const url = new URL(getLanguageUrl(path, language))
  return `${url.pathname}${url.search}${url.hash}`
}

export function getLanguageAlternates(path: string, language: Language) {
  return {
    canonical: getLanguageUrl(path, language),
    languages: {
      en: getLanguageUrl(path, 'en'),
      'zh-CN': getLanguageUrl(path, 'zh'),
      'x-default': getLanguageUrl(path, 'en'),
    },
  }
}

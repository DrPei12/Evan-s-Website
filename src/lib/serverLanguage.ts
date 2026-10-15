import { cookies, headers } from 'next/headers'

import {
  getLanguageForCountryCode,
  isSupportedLanguage,
  LANGUAGE_STORAGE_KEY,
  REQUEST_LANGUAGE_HEADER,
  type Language,
} from '@/lib/languagePreference'

export function getHtmlLang(language: Language) {
  return language === 'zh' ? 'zh-CN' : 'en'
}

export async function getRequestLanguage(): Promise<Language> {
  const headerStore = await headers()
  const explicitLanguage = headerStore.get(REQUEST_LANGUAGE_HEADER)
  if (isSupportedLanguage(explicitLanguage)) return explicitLanguage

  const cookieStore = await cookies()
  const cookieLanguage = cookieStore.get(LANGUAGE_STORAGE_KEY)?.value

  if (isSupportedLanguage(cookieLanguage)) {
    return cookieLanguage
  }

  const countryCode =
    headerStore.get('x-vercel-ip-country') || headerStore.get('cf-ipcountry')

  return getLanguageForCountryCode(countryCode)
}

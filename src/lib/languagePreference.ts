export type Language = 'en' | 'zh'
export type LanguageSource = 'manual'

export const REQUEST_LANGUAGE_HEADER = 'x-evan-request-language'

export const LANGUAGE_STORAGE_KEY = 'evan-site-language'
export const LANGUAGE_SOURCE_STORAGE_KEY = 'evan-site-language-source'
export const LANGUAGE_SOURCE_COOKIE_KEY = LANGUAGE_SOURCE_STORAGE_KEY
export const MANUAL_LANGUAGE_SOURCE: LanguageSource = 'manual'
export const LANGUAGE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

const CHINESE_REGION_COUNTRY_CODES = new Set(['CN', 'HK', 'MO', 'TW'])

export function isSupportedLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'zh'
}

export function getLanguageForCountryCode(countryCode?: string | null): Language {
  const normalizedCountryCode = countryCode?.trim().toUpperCase()

  if (!normalizedCountryCode) {
    return 'en'
  }

  return CHINESE_REGION_COUNTRY_CODES.has(normalizedCountryCode) ? 'zh' : 'en'
}

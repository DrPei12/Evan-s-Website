'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  isSupportedLanguage,
  LANGUAGE_COOKIE_MAX_AGE_SECONDS,
  LANGUAGE_SOURCE_COOKIE_KEY,
  LANGUAGE_SOURCE_STORAGE_KEY,
  LANGUAGE_STORAGE_KEY,
  MANUAL_LANGUAGE_SOURCE,
  type Language,
} from '@/lib/languagePreference'

type LanguageContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

function applyLanguage(language: Language) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'

  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    localStorage.setItem(LANGUAGE_SOURCE_STORAGE_KEY, MANUAL_LANGUAGE_SOURCE)
  } catch {
    // Browsers can block storage in strict privacy modes. The cookie keeps the
    // preference available for the next page load when storage is unavailable.
  }

  document.cookie = `${LANGUAGE_STORAGE_KEY}=${language}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
  document.cookie = `${LANGUAGE_SOURCE_COOKIE_KEY}=${MANUAL_LANGUAGE_SOURCE}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}

function getStoredLanguage(): Language | null {
  try {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)

    return isSupportedLanguage(storedLanguage) ? storedLanguage : null
  } catch {
    return null
  }
}

function getStoredLanguageSource() {
  try {
    return localStorage.getItem(LANGUAGE_SOURCE_STORAGE_KEY)
  } catch {
    return null
  }
}

function getCookieValue(name: string) {
  const languageCookie = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))

  if (!languageCookie) {
    return null
  }

  try {
    return decodeURIComponent(languageCookie.slice(name.length + 1))
  } catch {
    return null
  }
}

function getCookieLanguage(): Language | null {
  const cookieValue = getCookieValue(LANGUAGE_STORAGE_KEY)

  return isSupportedLanguage(cookieValue) ? cookieValue : null
}

function getPreferredLanguage(initialLanguage: Language): Language {
  const storedLanguage = getStoredLanguage()
  const storedLanguageSource = getStoredLanguageSource()
  const cookieLanguage = getCookieLanguage()

  if (storedLanguage && storedLanguageSource === MANUAL_LANGUAGE_SOURCE) {
    return storedLanguage
  }

  if (cookieLanguage) return cookieLanguage
  if (initialLanguage) return initialLanguage
  if (storedLanguage) return storedLanguage

  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

export default function LanguageProvider({
  children,
  initialLanguage = 'en',
}: {
  children: ReactNode
  initialLanguage?: Language
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage)

  useEffect(() => {
    const nextLanguage = getPreferredLanguage(initialLanguage)
    setLanguageState(nextLanguage)
    document.documentElement.lang = nextLanguage === 'zh' ? 'zh-CN' : 'en'
  }, [initialLanguage])

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage)
    applyLanguage(nextLanguage)
  }

  const toggleLanguage = () => {
    const nextLanguage = language === 'en' ? 'zh' : 'en'
    setLanguage(nextLanguage)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }

  return context
}

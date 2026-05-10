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
  LANGUAGE_STORAGE_KEY,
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
  } catch {
    // Browsers can block storage in strict privacy modes. The cookie keeps the
    // preference available for the next page load when storage is unavailable.
  }

  document.cookie = `${LANGUAGE_STORAGE_KEY}=${language}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}

function getStoredLanguage(): Language | null {
  try {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)

    return isSupportedLanguage(storedLanguage) ? storedLanguage : null
  } catch {
    return null
  }
}

function getCookieLanguage(): Language | null {
  const languageCookie = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${LANGUAGE_STORAGE_KEY}=`))

  if (!languageCookie) {
    return null
  }

  try {
    const cookieValue = decodeURIComponent(
      languageCookie.slice(LANGUAGE_STORAGE_KEY.length + 1)
    )

    return isSupportedLanguage(cookieValue) ? cookieValue : null
  } catch {
    return null
  }
}

function getPreferredLanguage(): Language {
  const storedLanguage = getStoredLanguage()
  const cookieLanguage = getCookieLanguage()

  if (storedLanguage) return storedLanguage
  if (cookieLanguage) return cookieLanguage

  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

export default function LanguageProvider({
  children,
}: {
  children: ReactNode
}) {
  const [language, setLanguageState] = useState<Language>('en')

  useEffect(() => {
    const nextLanguage = getPreferredLanguage()
    setLanguageState(nextLanguage)
    document.documentElement.lang = nextLanguage === 'zh' ? 'zh-CN' : 'en'
  }, [])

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

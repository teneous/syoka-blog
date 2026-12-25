'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { LANGUAGE_KEY, type SiteLanguage } from '@/lib/language'

type LanguageContextValue = {
  language: SiteLanguage
  setLanguage: (nextLanguage: SiteLanguage) => void
  isZh: boolean
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function saveLanguageCookie(next: SiteLanguage) {
  document.cookie = `${LANGUAGE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`
}

export function LanguageProvider({
  children,
  initialLanguage,
}: {
  children: ReactNode
  initialLanguage: SiteLanguage
}) {
  const router = useRouter()
  const [language, setLanguage] = useState(initialLanguage)

  useEffect(() => {
    function sync(value: string | null) {
      if (value !== 'zh' && value !== 'en') return
      setLanguage(value)
      if (value !== initialLanguage) {
        saveLanguageCookie(value)
        router.refresh()
      }
    }
    try {
      sync(localStorage.getItem(LANGUAGE_KEY))
    } catch {
      // Storage may be disabled. The server also reads the language cookie.
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === LANGUAGE_KEY) sync(event.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [initialLanguage, router])

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
  }, [language])

  const updateLanguage = useCallback(
    (next: SiteLanguage) => {
      setLanguage(next)
      saveLanguageCookie(next)
      try {
        localStorage.setItem(LANGUAGE_KEY, next)
      } catch {
        // Keep the language switch working without cross-tab sync.
      }
      router.refresh()
    },
    [router]
  )

  const value = useMemo(
    () => ({ language, setLanguage: updateLanguage, isZh: language === 'zh' }),
    [language, updateLanguage]
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage requires LanguageProvider')
  return context
}

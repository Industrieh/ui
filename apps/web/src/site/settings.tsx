import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { ACCENT_IDS } from './accents'

/** A choice of the visitor, kept for the next visit. */
function useSetting<T extends string>(key: string, initial: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(`ih-site-${key}`) as T | null
    return saved && allowed.includes(saved) ? saved : initial
  })
  const set = useCallback(
    (next: string) => {
      if (!allowed.includes(next as T)) return
      localStorage.setItem(`ih-site-${key}`, next)
      setValue(next as T)
    },
    [key, allowed],
  )
  return [value, set] as const
}

export const THEMES = ['dark', 'light'] as const
export const LOCALES = ['en-GB', 'fr-FR'] as const

export interface Settings {
  theme: (typeof THEMES)[number]
  /** bone, or one of `accents.json`. */
  accent: string
  locale: (typeof LOCALES)[number]
  setTheme: (theme: string) => void
  setAccent: (accent: string) => void
  setLocale: (locale: string) => void
}

const Context = createContext<Settings | null>(null)

/** Theme, accent and language of the site, which any page can change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useSetting('theme', 'dark', THEMES)
  const [accent, setAccent] = useSetting('accent', 'bone', ACCENT_IDS)
  const [locale, setLocale] = useSetting('locale', 'en-GB', LOCALES)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const settings = useMemo(
    () => ({ theme, accent, locale, setTheme, setAccent, setLocale }),
    [theme, accent, locale, setTheme, setAccent, setLocale],
  )
  return <Context value={settings}>{children}</Context>
}

export function useSettings(): Settings {
  const settings = useContext(Context)
  if (!settings) throw new Error('useSettings needs a SettingsProvider')
  return settings
}

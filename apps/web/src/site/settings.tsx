import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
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
  // A choice made around the phones reaches the page inside them, and the other tabs.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      if (e.key === `ih-site-${key}` && allowed.includes(e.newValue as T)) setValue(e.newValue as T)
    }
    addEventListener('storage', follow)
    return () => removeEventListener('storage', follow)
  }, [key, allowed])
  return [value, set] as const
}

export const THEMES = ['dark', 'light'] as const
export const LOCALES = ['en-GB', 'fr-FR'] as const
/** What the examples of the components run in. */
export const SCREENS = ['computer', 'phone'] as const

export interface Settings {
  theme: (typeof THEMES)[number]
  /** bone, or one of `accents.json`. */
  accent: string
  locale: (typeof LOCALES)[number]
  screen: (typeof SCREENS)[number]
  setTheme: (theme: string) => void
  setAccent: (accent: string) => void
  setLocale: (locale: string) => void
  setScreen: (screen: string) => void
}

const Context = createContext<Settings | null>(null)

/** Theme, accent, language and screen of the site, which any page can change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useSetting('theme', 'dark', THEMES)
  const [accent, setAccent] = useSetting('accent', 'bone', ACCENT_IDS)
  const [locale, setLocale] = useSetting('locale', 'en-GB', LOCALES)
  const [screen, setScreen] = useSetting('screen', 'computer', SCREENS)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const settings = useMemo(
    () => ({ theme, accent, locale, screen, setTheme, setAccent, setLocale, setScreen }),
    [theme, accent, locale, screen, setTheme, setAccent, setLocale, setScreen],
  )
  return <Context value={settings}>{children}</Context>
}

export function useSettings(): Settings {
  const settings = useContext(Context)
  if (!settings) throw new Error('useSettings needs a SettingsProvider')
  return settings
}

const wide = matchMedia('(min-width: 768px)')
const watchWide = (change: () => void) => {
  wide.addEventListener('change', change)
  return () => wide.removeEventListener('change', change)
}

/** Whether the examples go in a phone. Never on a phone, which already is one. */
export function useInPhone(): boolean {
  const { screen } = useSettings()
  return useSyncExternalStore(watchWide, () => wide.matches) && screen === 'phone'
}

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

import { ACCENT_CHOICES } from './accents'

/** What a visitor can choose. The first choice of a list is the default. */
type Choices<Id extends string> = readonly [{ id: Id }, ...{ id: Id }[]]

export const THEMES = [
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'light', label: 'Light', icon: 'sun' },
] as const

/** The language of the words that the components write. The site itself stays in English. */
export const LOCALES = [
  { id: 'en-GB', label: 'English', short: 'EN' },
  { id: 'fr-FR', label: 'French', short: 'FR' },
] as const

/** What the examples of the components run in. */
export const SCREENS = [
  { id: 'computer', label: 'Computer' },
  { id: 'phone', label: 'Phone' },
] as const

/** Choices, as a Segmented or a Select takes them. */
export const asOptions = (choices: readonly { id: string; label: string }[]) =>
  choices.map(({ id, label }) => ({ value: id, label }))

// A browser can refuse to keep anything, and says so with an error: a choice then only lasts
// until the page is closed.
function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nothing to do: the page still follows the choice.
  }
}

/** A choice of the visitor, kept for the next visit. `index.html` reads the theme before React. */
function useSetting<Id extends string>(name: string, choices: Choices<Id>) {
  const key = `ih-site-${name}`
  const find = useCallback(
    (id: string | null) => choices.find((choice) => choice.id === id)?.id,
    [choices],
  )
  const [value, setValue] = useState<Id>(() => find(load(key)) ?? choices[0].id)

  const choose = useCallback(
    (id: string) => {
      const next = find(id)
      if (next === undefined) return
      save(key, next)
      setValue(next)
    },
    [key, find],
  )

  // A choice made around the phones reaches the page inside them, and the other tabs.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      const next = e.key === key ? find(e.newValue) : undefined
      if (next !== undefined) setValue(next)
    }
    addEventListener('storage', follow)
    return () => removeEventListener('storage', follow)
  }, [key, find])

  return [value, choose] as const
}

export interface Settings {
  theme: (typeof THEMES)[number]['id']
  /** bone, or one of `accents.json`. */
  accent: string
  locale: (typeof LOCALES)[number]['id']
  screen: (typeof SCREENS)[number]['id']
  /** Takes an id of the list. Any other text changes nothing, here and below. */
  setTheme: (id: string) => void
  setAccent: (id: string) => void
  setLocale: (id: string) => void
  setScreen: (id: string) => void
}

const Context = createContext<Settings | null>(null)

/** Theme, accent, language and screen of the site, which any page can change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useSetting('theme', THEMES)
  const [accent, setAccent] = useSetting('accent', ACCENT_CHOICES)
  const [locale, setLocale] = useSetting('locale', LOCALES)
  const [screen, setScreen] = useSetting('screen', SCREENS)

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

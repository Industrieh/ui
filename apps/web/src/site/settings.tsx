import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'

// Not exported by the package: there, `ThemeSwitch` is what uses it. The cards of the home page do too.
import { useTheme } from '../../../../packages/ui-react/src/lib/theme'
import { ACCENTED } from '../theme/accented'
import { SHIPPED } from '../theme/shipped'
import { ACCENT_CHOICES, type AccentChoice, accentsOf } from './accents'
import { load, save } from './storage'

/** What a visitor can choose. The first choice of a list is the default. */
type Choices<Id extends string> = readonly [{ id: Id }, ...{ id: Id }[]]

/** The two sides of every theme. */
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

/** Whether the components move, with `@industrieh/ui-motion`. */
const MOTIONS = [{ id: 'on' }, { id: 'off' }] as const

/** Choices, as a Segmented or a Select takes them. */
export const asOptions = (choices: readonly { id: string; label: string }[]) =>
  choices.map(({ id, label }) => ({ value: id, label }))

/**
 * A choice of the visitor, kept for the next visit. `index.html` reads `look` before React, and what
 * `useTheme` keeps.
 */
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
  /** The theme that the site wears: `default`, or one of those to import. */
  look: string
  /** Its dark or its light side, as in `data-theme`. */
  theme: (typeof THEMES)[number]['id']
  /** bone, for the color of the theme itself, or one of `accents.json`: see `ownAccent`. */
  accent: string
  /** The accents to choose from, the one of the theme first. */
  accents: AccentChoice[]
  /** The theme keeps its own accent, which wins: some of the others could not be read on it. */
  ownAccent: boolean
  locale: (typeof LOCALES)[number]['id']
  screen: (typeof SCREENS)[number]['id']
  motion: (typeof MOTIONS)[number]['id']
  setTheme: (theme: Settings['theme']) => void
  /** Takes an id of the list. Any other text changes nothing, here and below. */
  setLook: (id: string) => void
  setAccent: (id: string) => void
  setLocale: (id: string) => void
  setScreen: (id: string) => void
  setMotion: (id: string) => void
}

const DEFAULT = SHIPPED[0].id

const Context = createContext<Settings | null>(null)

/** Theme, dark or light, accent, language and screen of the site, which any page can change. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useSetting('look', SHIPPED)
  const [theme = THEMES[0].id, setTheme] = useTheme()
  const [accent, setAccent] = useSetting('accent', ACCENT_CHOICES)
  const [locale, setLocale] = useSetting('locale', LOCALES)
  const [screen, setScreen] = useSetting('screen', SCREENS)
  const [motion, setMotion] = useSetting('motion', MOTIONS)

  useLayoutEffect(() => {
    const page = document.documentElement
    if (look === DEFAULT) delete page.dataset.look
    else page.dataset.look = look
  }, [look])

  const settings = useMemo(
    () => ({
      look,
      theme,
      accent,
      accents: accentsOf(look),
      ownAccent: ACCENTED[look] === undefined,
      locale,
      screen,
      motion,
      setLook,
      setTheme,
      setAccent,
      setLocale,
      setScreen,
      setMotion,
    }),
    [
      look,
      theme,
      accent,
      locale,
      screen,
      motion,
      setLook,
      setTheme,
      setAccent,
      setLocale,
      setScreen,
      setMotion,
    ],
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

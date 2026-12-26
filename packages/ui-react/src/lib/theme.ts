import * as React from 'react'

type Theme = 'dark' | 'light'

/** Where the browser keeps it. The apps that share a site share the choice. */
export const THEME_KEY = 'ih-theme'

const asTheme = (text: string | null | undefined): Theme | undefined =>
  text === 'dark' || text === 'light' ? text : undefined

// A browser can refuse to keep anything, and says so with an error: the choice then only lasts until
// the page is closed.
function load(): string | null {
  try {
    return localStorage.getItem(THEME_KEY)
  } catch {
    return null
  }
}

function save(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Nothing to do: the page has it on.
  }
}

/** What the computer asks for. A test of an app often runs without `matchMedia`. */
const askedForLight = () => globalThis.matchMedia?.('(prefers-color-scheme: light)')

/** The one that the page has on. Without a word on `<html>`, it follows the computer. */
const themeOn = (): Theme =>
  asTheme(document.documentElement.dataset.theme) ?? (askedForLight()?.matches ? 'light' : 'dark')

function putOn(text: string | null): void {
  const theme = asTheme(text)
  if (theme) document.documentElement.dataset.theme = theme
}

function watch(change: () => void): () => void {
  const page = new MutationObserver(change)
  page.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  const computer = askedForLight()
  computer?.addEventListener('change', change)
  return () => {
    page.disconnect()
    computer?.removeEventListener('change', change)
  }
}

/**
 * The theme of the page, and a way to change it, kept for the next visit. The page itself holds it, in
 * the `data-theme` of `<html>`: whoever changes it there, everything that shows it follows. On a server,
 * nobody knows it.
 *
 * `kept`: `false` when the app does all of this by itself.
 */
export function useTheme(kept = true): [Theme | undefined, (theme: Theme) => void] {
  const theme = React.useSyncExternalStore(watch, themeOn, () => undefined)

  // Before the first paint, for an app that is drawn in the browser.
  React.useLayoutEffect(() => {
    if (!kept) return
    putOn(load())
    // A choice made in another tab.
    const follow = (e: StorageEvent) => {
      if (e.key === THEME_KEY) putOn(e.newValue)
    }
    window.addEventListener('storage', follow)
    return () => window.removeEventListener('storage', follow)
  }, [kept])

  return [
    theme,
    (next) => {
      putOn(next)
      save(next)
    },
  ]
}

import { useEffect, useRef, useSyncExternalStore } from 'react'

/**
 * The pages of the site. The route lives in the hash (`#/components/button`): GitHub Pages
 * serves a single `index.html`, and a reload never asks it for a path it does not have.
 */
export type Route =
  | { page: 'home' }
  | { page: 'start' }
  | { page: 'foundations'; section?: string }
  | { page: 'components'; id?: string; section?: string }

export function parse(hash: string): Route {
  const [page, id, section] = hash.replace(/^#\/?/, '').split('/')
  switch (page) {
    case 'start':
      return { page: 'start' }
    case 'foundations':
      return { page: 'foundations', section: id }
    case 'components':
      return { page: 'components', id, section }
    default:
      return { page: 'home' }
  }
}

export const href = (route: Route): string => {
  if (route.page === 'home') return '#/'
  const id = route.page === 'components' ? route.id : undefined
  return `#/${[route.page, id, sectionOf(route)].filter(Boolean).join('/')}`
}

const sectionOf = (route: Route) => ('section' in route ? route.section : undefined)

const subscribe = (change: () => void) => {
  addEventListener('hashchange', change)
  return () => removeEventListener('hashchange', change)
}

/** Moves the reader, eyes and keyboard, to a place that is not a control. */
export function goTo(element: HTMLElement | null, scroll = true): void {
  if (!element) return
  element.tabIndex = -1
  element.focus({ preventScroll: true })
  if (scroll) element.scrollIntoView()
}

/**
 * What a browser does by itself between two pages: names the tab, starts at the top, and lets the
 * keyboard and screen readers start again from the title. A link to the page already shown, such as
 * the bar of a demo app that points to `#/`, leaves everything where it is.
 */
export function usePage(route: Route, title: string): void {
  const page = href('section' in route ? { ...route, section: undefined } : route)
  const section = sectionOf(route)
  const shown = useRef(page)
  useEffect(() => {
    document.title = title
  }, [title])
  useEffect(() => {
    if (shown.current === page) return
    shown.current = page
    // The page goes to its section by itself.
    if (section) return
    scrollTo(0, 0)
    goTo(document.querySelector('main h1'), false)
  }, [page, section])
}

/** The current route. */
export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, () => location.hash))
}

/**
 * The page that a phone of the site shows, alone: `?phone=button`. Not in the hash, which the
 * links of the examples change.
 */
export const phoneUrl = (screen: string): string => `?phone=${encodeURIComponent(screen)}`

/** What this page shows in a phone, or null: it is the site. */
export const phoneScreen = (): string | null => new URLSearchParams(location.search).get('phone')

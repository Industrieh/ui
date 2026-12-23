import { useSyncExternalStore } from 'react'

/**
 * The pages of the site. The route lives in the hash (`#/components/button`): GitHub Pages
 * serves a single `index.html`, and a reload never asks it for a path it does not have.
 */
export type Route =
  | { page: 'home' }
  | { page: 'start' }
  | { page: 'foundations' }
  | { page: 'components'; id?: string; section?: string }

export function parse(hash: string): Route {
  const [page, id, section] = hash.replace(/^#\/?/, '').split('/')
  switch (page) {
    case 'start':
      return { page: 'start' }
    case 'foundations':
      return { page: 'foundations' }
    case 'components':
      return { page: 'components', id, section }
    default:
      return { page: 'home' }
  }
}

export const href = (route: Route): string =>
  route.page === 'home'
    ? '#/'
    : route.page === 'components'
      ? `#/${['components', route.id, route.section].filter(Boolean).join('/')}`
      : `#/${route.page}`

const subscribe = (change: () => void) => {
  addEventListener('hashchange', change)
  return () => removeEventListener('hashchange', change)
}

// A new page starts at the top, like on any site. A link to the page already shown, such as
// the bar of a demo app that points to `#/`, leaves the scroll where it is.
let shown = href(parse(location.hash))
addEventListener('hashchange', () => {
  const next = href(parse(location.hash))
  if (next !== shown) scrollTo(0, 0)
  shown = next
})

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

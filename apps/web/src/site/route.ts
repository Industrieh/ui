/**
 * The pages of the site. The route lives in the hash (`#/components/button`): GitHub Pages
 * serves a single `index.html`, and a reload never asks it for a path it does not have.
 */
export type Route =
  | { page: 'home' }
  | { page: 'start' }
  | { page: 'foundations'; section?: string }
  | { page: 'components'; id?: string; section?: string }

/** The page at an address: `#/components/button/props`. An unknown one leads to the home page. */
export function parse(hash: string): Route {
  const [page, ...rest] = hash.replace(/^#\/?/, '').split('/')
  switch (page) {
    case 'start':
      return { page }
    case 'foundations':
      return { page, section: rest[0] }
    case 'components':
      return { page, id: rest[0], section: rest[1] }
    default:
      return { page: 'home' }
  }
}

/** The address of a page, for a link. */
export function href(route: Route): string {
  if (route.page === 'home') return '#/'
  const id = route.page === 'components' ? route.id : undefined
  return `#/${[route.page, id, sectionOf(route)].filter(Boolean).join('/')}`
}

/** The part of the page that the address points to. */
export function sectionOf(route: Route): string | undefined {
  return 'section' in route ? route.section : undefined
}

/**
 * The page that a phone of the site shows, alone: `?phone=button`. Not in the hash, which the
 * links of the examples change.
 */
export const phoneUrl = (screen: string): string => `?phone=${encodeURIComponent(screen)}`

/** What a page shows in a phone, from the end of its address, or null: it is the site. */
export const phoneScreen = (search: string): string | null =>
  new URLSearchParams(search).get('phone')

/**
 * The pages of the site. The route lives in the hash (`#/components/button`): GitHub Pages
 * serves a single `index.html`, and a reload never asks it for a path it does not have.
 */
export type Route =
  | { page: 'home' }
  | { page: 'start'; section?: string }
  | { page: 'foundations'; section?: string }
  | { page: 'components'; id?: string; section?: string }
  /** `shared`: a theme that someone sent, whole in its link. */
  | { page: 'theme'; shared?: string }

/** The page at an address: `#/components/button/props`. An unknown one leads to the home page. */
export function parse(hash: string): Route {
  const [page, ...rest] = hash.replace(/^#\/?/, '').split('/')
  switch (page) {
    case 'start':
    case 'foundations':
      return { page, section: rest[0] }
    case 'components':
      return { page, id: rest[0], section: rest[1] }
    case 'theme':
      return { page, shared: rest[0] }
    default:
      return { page: 'home' }
  }
}

/** The address of a page, for a link. */
export function href(route: Route): string {
  if (route.page === 'home') return '#/'
  return `#/${[route.page, detailOf(route), sectionOf(route)].filter(Boolean).join('/')}`
}

function detailOf(route: Route): string | undefined {
  if (route.page === 'components') return route.id
  return route.page === 'theme' ? route.shared : undefined
}

/** The page alone: neither its section, nor the theme that someone sent. */
export const pageOf = (route: Route): string =>
  href(route.page === 'components' ? { page: route.page, id: route.id } : { page: route.page })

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

/** The screen of the theme editor: it wears the theme being made, not the settings of the site. */
export const THEME_SCREEN = 'theme'

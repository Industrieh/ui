import * as React from 'react'

type Navigate = (path: string) => void

/** How the app changes pages by itself, when it has a client router. Given by `UiProvider`. */
export const NavigateContext: React.Context<Navigate | undefined> = React.createContext<
  Navigate | undefined
>(undefined)

/**
 * Internal: every link of the components. With a client router, the page changes without being loaded
 * again.
 */
export function Link({
  href,
  onClick,
  children,
  ...rest
}: React.ComponentProps<'a'>): React.JSX.Element {
  const navigate = React.useContext(NavigateContext)
  const follow = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (!navigate || !href || e.defaultPrevented || opensElsewhere(e)) return
    const route = routeOf(href)
    if (!route) return
    e.preventDefault()
    navigate(route)
  }
  return (
    <a {...rest} href={href} onClick={follow}>
      {children}
    </a>
  )
}

/** In a new tab, in a new window, or in a file. */
const opensElsewhere = (e: React.MouseEvent<HTMLAnchorElement>) => {
  const link = e.currentTarget
  // Not `link.target`: in a page shown inside another one, Firefox gives `_parent` to all of them.
  const target = link.getAttribute('target') || '_self'
  return (
    target !== '_self' ||
    link.hasAttribute('download') ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.altKey
  )
}

/**
 * The page that an address leads to, as the router of the app knows it: without its site. Nothing for
 * another site, or for a place in the page that is shown: the browser goes there.
 */
export const routeOf = (href: string): string | undefined => {
  const link = document.createElement('a')
  link.href = href
  // Not `origin`: the standard gives none to `tauri://localhost`, the site of a desktop app.
  const site = `${location.protocol}//${location.host}`
  const [page] = location.href.split('#')
  if (!link.href.startsWith(`${site}/`) || link.href.startsWith(`${page}#`)) return undefined
  return href.includes('//') ? link.href.slice(site.length) : href
}

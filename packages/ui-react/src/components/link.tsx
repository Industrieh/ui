import * as React from 'react'

import { NavigateContext, routeOf } from '../lib/navigate'

export interface LinkProps extends Omit<React.ComponentProps<'a'>, 'href'> {
  /** Where it leads: a page of the app, another site, or a place in the page. */
  href: string
}

/** A link in a text. With a client router, the page changes without being loaded again. */
export function Link({ href, onClick, children, ...rest }: LinkProps): React.JSX.Element {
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

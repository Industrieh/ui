import * as React from 'react'

import { cx } from '../lib/cx'
import { revealFocused, useCurrentInView } from '../lib/in-view'
import { type NavItem, NavItems } from './nav-items'

interface NavRowProps {
  label: string
  items: NavItem[]
  className?: string
}

/**
 * Internal: the pages of an AppBar or of a SubNav, side by side. The row scrolls when it is too long,
 * and the current page is in sight.
 */
export function NavRow({ label, items, className }: NavRowProps): React.JSX.Element | null {
  const row = React.useRef<HTMLElement>(null)
  useCurrentInView(
    row,
    items.findIndex((item) => item.current),
  )
  if (items.length === 0) return null
  return (
    <nav ref={row} className={cx('ih-nav', className)} aria-label={label} onFocus={revealFocused}>
      <NavItems items={items} />
    </nav>
  )
}

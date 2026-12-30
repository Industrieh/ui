import type * as React from 'react'

import type { IconName } from '../icons'
import { Counter } from './counter'
import { Icon } from './icon'
import { LinkOrButton } from './link-or-button'

/** A page of the app, in an AppBar, a TabBar or a SubNav. */
export interface NavItem {
  /** The name of the page. Unique in the bar. */
  label: string
  /** Where the tab goes. Without it, the tab is a button, and `onSelect` does the rest. */
  href?: string
  /** Before the name. In a TabBar, above it. */
  icon?: IconName
  /** A number after the name. Zero is not shown. */
  count?: number
  /** The page being shown. */
  current?: boolean
  /** Called on click, on top of following `href`. */
  onSelect?: () => void
}

interface NavItemsProps {
  items: NavItem[]
  /** In pixels. */
  iconSize?: number
}

/** Internal: the pages of a navigation, each one a link, or a button without an address. */
export function NavItems({ items, iconSize }: NavItemsProps): React.JSX.Element[] {
  return items.map(({ label, href, icon, count, current, onSelect }) => (
    <LinkOrButton key={label} href={href} current={current} onSelect={onSelect}>
      {icon && <Icon name={icon} size={iconSize} />}
      {label}
      {count ? <Counter>{count}</Counter> : null}
    </LinkOrButton>
  ))
}

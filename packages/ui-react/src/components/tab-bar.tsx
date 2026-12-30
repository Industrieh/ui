import * as React from 'react'

import { useRoom } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { type NavItem, NavItems } from './nav-items'

export interface TabBarProps {
  /** Three to five pages, each with an icon and a short name. Without any, nothing is shown. */
  items: NavItem[]
  /** Its name, for screen readers. "Pages" by default. */
  label?: string
}

/** The pages of an app at the bottom of a phone, under the thumb. It stays while the page scrolls. */
export function TabBar({ items, label }: TabBarProps): React.JSX.Element | null {
  const labels = useLabels()
  const bar = React.useRef<HTMLElement>(null)
  const shown = items.length > 0
  useRoom(bar, 'bottom', { active: shown, holds: true })
  if (!shown) return null
  return (
    <nav ref={bar} className="ih-tabbar" aria-label={label ?? labels.pages}>
      <div className="ih-tabbar__row">
        <NavItems items={items} iconSize={20} />
      </div>
    </nav>
  )
}

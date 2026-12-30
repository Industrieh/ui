import type * as React from 'react'

import type { NavItem } from './nav-items'
import { NavRow } from './nav-row'

export interface SubNavProps {
  /** What the pages are about, for screen readers: "Results". */
  label: string
  /** Two to six pages, in display order. Without any, nothing is shown. */
  items: NavItem[]
}

/** The pages under one page of the app, side by side. Each has its own address. */
export function SubNav({ label, items }: SubNavProps): React.JSX.Element {
  return <NavRow label={label} items={items} className="ih-nav--tabs" />
}

import * as React from 'react'

import { type IconName } from '../icons'
import { useCurrentInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Brand } from './brand'
import { Counter } from './counter'
import { Icon } from './icon'
import { SkipLink } from './skip-link'

export interface NavItem {
  /** The name of the page. */
  label: string
  /** Where the tab goes. */
  href?: string
  /** Before the name. */
  icon?: IconName
  /** A number after the name. Zero is not shown. */
  count?: number
  /** The page being shown. */
  current?: boolean
  /** Called on click, on top of following `href`. */
  onSelect?: () => void
}
export interface AppBarProps {
  /** The name of the app, next to the logo. */
  name?: string
  /**
   * Another logo in place of the skull, an `<svg>` or an `<img>`: it takes the height of the skull.
   * With `name` next to it, give it `alt=""` or `aria-hidden`. `null`: no logo.
   */
  logo?: React.ReactNode
  /** Where the logo goes. */
  homeHref?: string
  /** The pages of the app, as tabs below the name. */
  nav?: NavItem[]
  /** A single row, without the logo: below a WindowBar, which already has it. */
  compact?: boolean
  /** On the right: search, settings, the avatar. */
  children?: React.ReactNode
}

/** The header, the same in every app: logo, name, actions, then tabs. Its first Tab skips it. */
export function AppBar({
  name = 'industrieh',
  logo,
  homeHref = '/',
  nav,
  compact,
  children,
}: AppBarProps): React.JSX.Element {
  const labels = useLabels()
  const row = React.useRef<HTMLElement>(null)
  useCurrentInView(row, nav?.findIndex((n) => n.current) ?? -1)
  const links = nav !== undefined && nav.length > 0 && (
    <nav ref={row} className="ih-nav" aria-label={labels.main}>
      {nav.map((n) => (
        <a
          key={n.label}
          href={n.href ?? '#'}
          aria-current={n.current ? 'page' : undefined}
          onClick={n.onSelect}
        >
          {n.icon && <Icon name={n.icon} />}
          {n.label}
          {n.count ? <Counter>{n.count}</Counter> : null}
        </a>
      ))}
    </nav>
  )
  if (compact)
    return (
      <header className="ih-appbar ih-appbar--compact">
        {links}
        <div className="ih-appbar__actions">{children}</div>
      </header>
    )
  return (
    <header className="ih-appbar">
      <SkipLink />
      <div className="ih-appbar__top">
        <a href={homeHref} className="ih-appbar__home">
          <Brand size={26} name={name} logo={logo} />
        </a>
        <div className="ih-appbar__actions">{children}</div>
      </div>
      {links}
    </header>
  )
}

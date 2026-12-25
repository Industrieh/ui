import * as React from 'react'

import type { IconName } from '../icons'
import { revealFocused, useCurrentInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Brand } from './brand'
import { Counter } from './counter'
import { Icon } from './icon'
import { Link } from './link'
import { LinkOrButton } from './link-or-button'
import { SkipLink } from './skip-link'

/** A page of the app, as a tab of the bar. */
export interface NavItem {
  /** The name of the page. Unique in the bar. */
  label: string
  /** Where the tab goes. Without it, the tab is a button, and `onSelect` does the rest. */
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
  /** Where the logo leads. */
  homeHref?: string
  /** The pages of the app, as tabs below the name. */
  nav?: NavItem[]
  /** A single row, without the logo: below a WindowBar, which already has it. */
  compact?: boolean
  /** On the right: search, settings, the avatar. */
  children?: React.ReactNode
}

/**
 * The header, the same in every app: logo, name, actions, then tabs. Its first Tab skips it, but
 * when it is `compact`: the WindowBar above offers it already.
 */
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
  useCurrentInView(row, nav?.findIndex((item) => item.current) ?? -1)

  const pages = nav && nav.length > 0 && (
    <nav ref={row} className="ih-nav" aria-label={labels.main} onFocus={revealFocused}>
      {nav.map((item) => (
        <LinkOrButton
          key={item.label}
          href={item.href}
          current={item.current}
          onSelect={item.onSelect}
        >
          {item.icon && <Icon name={item.icon} />}
          {item.label}
          {item.count ? <Counter>{item.count}</Counter> : null}
        </LinkOrButton>
      ))}
    </nav>
  )
  const actions = <div className="ih-appbar__actions">{children}</div>

  if (compact)
    return (
      <header className="ih-appbar ih-appbar--compact">
        {pages}
        {actions}
      </header>
    )
  return (
    <header className="ih-appbar">
      <SkipLink />
      <div className="ih-appbar__top">
        <Link href={homeHref} className="ih-appbar__home">
          <Brand size={26} name={name} logo={logo} />
        </Link>
        {actions}
      </div>
      {pages}
    </header>
  )
}

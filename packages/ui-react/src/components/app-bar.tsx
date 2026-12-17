import * as React from 'react'

import { type IconName } from '../icons'
import { useLabels } from '../lib/labels'
import { Brand } from './brand'
import { Counter } from './counter'
import { Icon } from './icon'

export interface NavItem {
  label: string
  href?: string
  icon?: IconName
  count?: number
  current?: boolean
  onSelect?: () => void
}
export interface AppBarProps {
  name?: string
  /**
   * Another logo in place of the skull, an `<svg>` or an `<img>`: it takes the height of the skull.
   * With `name` next to it, give it `alt=""` or `aria-hidden`. `null`: no logo.
   */
  logo?: React.ReactNode
  homeHref?: string
  nav?: NavItem[]
  /** A single row, without the logo: below a WindowBar, which already has it. */
  compact?: boolean
  children?: React.ReactNode
}

/** The header, the same in every app: logo, name, actions, then tabs. */
export function AppBar({
  name = 'industrieh',
  logo,
  homeHref = '/',
  nav,
  compact,
  children,
}: AppBarProps): React.JSX.Element {
  const labels = useLabels()
  const links = nav !== undefined && nav.length > 0 && (
    <nav className="ih-nav" aria-label={labels.main}>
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

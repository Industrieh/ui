import * as React from 'react'

import { type IconName } from '../icons'
import { useLabels } from '../lib/labels'
import { Counter } from './counter'
import { Icon } from './icon'
import { Logo } from './logo'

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
  homeHref?: string
  nav?: NavItem[]
  /** Une seule ligne, sans logo : sous une WindowBar, qui le porte déjà. */
  compact?: boolean
  children?: React.ReactNode
}

/** L'en-tête, identique dans toutes les apps : logo, nom, actions, puis onglets. */
export function AppBar({
  name = 'industrieh',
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
          <Logo name={name} />
        </a>
        <div className="ih-appbar__actions">{children}</div>
      </div>
      {links}
    </header>
  )
}

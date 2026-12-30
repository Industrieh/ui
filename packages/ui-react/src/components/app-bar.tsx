import * as React from 'react'

import { cx } from '../lib/cx'
import { useRoom } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Brand } from './brand'
import { Link } from './link'
import type { NavItem } from './nav-items'
import { NavRow } from './nav-row'
import { SkipLink } from './skip-link'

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
  /** The pages of the app, as tabs below the name. On a phone, a TabBar takes their place. */
  nav?: NavItem[]
  /** A single row, without the logo: below a WindowBar, which already has it. */
  compact?: boolean
  /** Stays at the top of the window while the page scrolls. */
  sticky?: boolean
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
  sticky,
  children,
}: AppBarProps): React.JSX.Element {
  const labels = useLabels()
  const bar = React.useRef<HTMLElement>(null)
  useRoom(bar, 'top', { active: !!sticky })

  const pages = <NavRow label={labels.main} items={nav ?? []} />
  const actions = <div className="ih-appbar__actions">{children}</div>

  if (compact)
    return (
      <header
        ref={bar}
        className={cx('ih-appbar ih-appbar--compact', sticky && 'ih-appbar--sticky')}
      >
        {pages}
        {actions}
      </header>
    )
  return (
    <header ref={bar} className={cx('ih-appbar', sticky && 'ih-appbar--sticky')}>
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

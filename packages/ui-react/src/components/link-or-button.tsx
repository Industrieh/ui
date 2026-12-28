import * as React from 'react'

import { opensElsewhere } from '../lib/navigate'
import { Link } from './link'

interface LinkOrButtonProps {
  href?: string | undefined
  className?: string | undefined
  /** The page being shown, or the current one of something else. */
  current?: boolean | 'step' | 'true' | undefined
  onSelect?: (() => void) | undefined
  /** Once the reader has left for the page. Not when it opens in a new tab. */
  onLeave?: (() => void) | undefined
  children: React.ReactNode
}

/**
 * Internal: what leads to a page, to a step or to the details of a row. With an address, even an empty
 * one, a link: it opens in a new tab with a middle click. Without one, a button, and the app does the
 * rest.
 */
export function LinkOrButton({
  href,
  className,
  current,
  onSelect,
  onLeave,
  children,
}: LinkOrButtonProps): React.JSX.Element {
  const shared = {
    className,
    'aria-current': current === true ? ('page' as const) : current || undefined,
    onClick: (e: React.MouseEvent) => {
      onSelect?.()
      if (!opensElsewhere(e)) onLeave?.()
    },
  }
  if (typeof href === 'string')
    return (
      <Link href={href} {...shared}>
        {children}
      </Link>
    )
  return (
    <button type="button" {...shared}>
      {children}
    </button>
  )
}

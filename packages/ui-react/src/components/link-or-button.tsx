import * as React from 'react'

import { opensElsewhere } from '../lib/navigate'
import { Link } from './link'

interface LinkOrButtonProps {
  href?: string | undefined
  className?: string
  /** The page being shown. */
  current?: boolean | undefined
  onSelect?: (() => void) | undefined
  /** Once the reader has left for the page. Not when it opens in a new tab. */
  onLeave?: (() => void) | undefined
  children: React.ReactNode
}

/**
 * Internal: what leads to a page. With an address, even an empty one, a link: it opens in a new tab
 * with a middle click. Without one, a button, and the app does the rest.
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
    'aria-current': current ? ('page' as const) : undefined,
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

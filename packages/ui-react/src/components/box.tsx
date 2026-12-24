import * as React from 'react'

import { cx } from '../lib/cx'
import { LevelContext, useHeading } from '../lib/level'
import { Counter } from './counter'

export interface BoxProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** The header. Without `title` nor `aside`, there is none. */
  title?: React.ReactNode
  /**
   * The level of the title, for screen readers: one below what holds the box by default, 2 in a page.
   * Give it when the box is under a title of your own.
   */
  level?: 2 | 3 | 4 | 5 | 6
  /** A number next to the title: how many items it holds. */
  count?: React.ReactNode
  /** Right side of the header: a button, a link or a filter. */
  aside?: React.ReactNode
  /** Removes the inner padding, for a list or a table. */
  flush?: boolean
  /** Dashboard screen: stays dark in both themes. One per page. */
  screen?: boolean
  /** Below the content, behind a line: a link, a total. */
  footer?: React.ReactNode
}

/** The box: a thin line, a header, some content. */
export function Box({
  title,
  level,
  count,
  aside,
  flush,
  screen,
  footer,
  className,
  children,
  ...rest
}: BoxProps): React.JSX.Element {
  const { Heading, level: own } = useHeading(level)
  return (
    <section
      {...rest}
      {...(screen ? { 'data-theme': 'dark' } : {})}
      className={cx('ih-box', screen && 'ih-screen', className)}
    >
      {(title || aside) && (
        <div className="ih-box__head">
          {title ? (
            <Heading>
              {title}
              {count !== undefined && <Counter>{count}</Counter>}
            </Heading>
          ) : (
            <span />
          )}
          {aside}
        </div>
      )}
      {children !== undefined && (
        <div className={cx('ih-box__body', flush && 'ih-box__body--flush')}>
          {/* A box without a title adds no level: what it holds is still under the title above. */}
          {title ? <LevelContext value={own}>{children}</LevelContext> : children}
        </div>
      )}
      {footer && <div className="ih-box__foot">{footer}</div>}
    </section>
  )
}

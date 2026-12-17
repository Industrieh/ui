import * as React from 'react'

import { cx } from '../lib/cx'
import { Counter } from './counter'

export interface BoxProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode
  count?: React.ReactNode
  /** Right side of the header: a button, a link or a filter. */
  aside?: React.ReactNode
  /** Removes the inner padding, for a list or a table. */
  flush?: boolean
  /** Dashboard screen: stays dark in both themes. One per page. */
  screen?: boolean
  footer?: React.ReactNode
}

/** The box: a thin line, a header, some content. */
export function Box({
  title,
  count,
  aside,
  flush,
  screen,
  footer,
  className,
  children,
  ...rest
}: BoxProps): React.JSX.Element {
  return (
    <section
      {...rest}
      {...(screen ? { 'data-theme': 'dark' } : {})}
      className={cx('ih-box', screen && 'ih-screen', className)}
    >
      {(title || aside) && (
        <div className="ih-box__head">
          <h2>
            {title}
            {count !== undefined && <Counter>{count}</Counter>}
          </h2>
          {aside}
        </div>
      )}
      {children !== undefined && (
        <div className={cx('ih-box__body', flush && 'ih-box__body--flush')}>{children}</div>
      )}
      {footer && <div className="ih-box__foot">{footer}</div>}
    </section>
  )
}

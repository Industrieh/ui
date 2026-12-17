import * as React from 'react'

import { cx } from '../lib/cx'
import { Counter } from './counter'

export interface BoxProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode
  count?: React.ReactNode
  /** À droite de l'en-tête : un bouton, un lien ou un filtre. */
  aside?: React.ReactNode
  /** Retire la marge intérieure, pour une liste ou un tableau. */
  flush?: boolean
  /** Écran de bord : reste sombre dans les deux thèmes. Un par page. */
  screen?: boolean
  footer?: React.ReactNode
}

/** Le bloc : un trait fin, un en-tête, un contenu. */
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

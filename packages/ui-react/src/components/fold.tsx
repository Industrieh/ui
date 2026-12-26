import * as React from 'react'

import { cx } from '../lib/cx'
import { Icon } from './icon'

interface FoldProps {
  /** The id of the list, which goes on an element of the class `ih-fold__list`. */
  id: string
  /** What the button says. */
  name: React.ReactNode
  /** Only for the narrow place: in a column, the style shows the list whatever this says. */
  open: boolean
  onToggle: () => void
  /** The button. */
  ref?: React.Ref<HTMLButtonElement>
  children: React.ReactNode
}

/**
 * Internal: the list of a navigation. In a column it is simply there. Above a text, where it would push
 * the rest away, it is a box to open. Its own width tells which.
 */
export function Fold({ id, name, open, onToggle, ref, children }: FoldProps): React.JSX.Element {
  return (
    <div className="ih-fold">
      <div className={cx('ih-fold__box', open && 'ih-fold__box--open')}>
        <button
          ref={ref}
          type="button"
          className="ih-fold__button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
        >
          {name}
          <span className="ih-fold__mark">
            <Icon name="chevron-down" />
          </span>
        </button>
        {children}
      </div>
    </div>
  )
}

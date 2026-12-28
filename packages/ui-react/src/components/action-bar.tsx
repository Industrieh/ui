import * as React from 'react'

import { useReturnFocus } from '../lib/focus'
import { useRoom } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { BackButton, type BackProps } from './back-button'

export interface ActionBarProps extends BackProps {
  /** Where the reader is, in a few words: "5 of 6 selected". It is read each time it changes. */
  children?: React.ReactNode
  /** The one thing to do next, on the right: a `primary` Button. */
  action: React.ReactNode
}

/** The bottom of a screen that takes the whole window: what is done so far, and what to do next. */
export function ActionBar({ children, action, ...back }: ActionBarProps): React.JSX.Element {
  const labels = useLabels()
  const bar = React.useRef<HTMLDivElement>(null)
  useRoom(bar, 'bottom')
  // For the rows that are picked, it leaves with the button that was pressed.
  const returnFocus = useReturnFocus()
  return (
    <div
      ref={bar}
      role="region"
      aria-label={labels.actions}
      className="ih-actionbar"
      {...returnFocus}
    >
      <BackButton {...back} bar={bar} />
      {/* Even empty: a screen reader only reads what comes in a place that it knows. */}
      <output className="ih-actionbar__status">{children}</output>
      <div className="ih-actionbar__action">{action}</div>
    </div>
  )
}

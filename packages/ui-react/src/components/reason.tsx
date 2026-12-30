import type * as React from 'react'

interface ReasonProps {
  /** What the control gives to its `aria-describedby`. */
  id: string | undefined
  children: string
}

/** Internal: why a control is off, next to it. */
export function Reason({ id, children }: ReasonProps): React.JSX.Element {
  return (
    <span id={id} className="ih-reason">
      {children}
    </span>
  )
}

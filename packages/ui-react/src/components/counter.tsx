import * as React from 'react'

export interface CounterProps {
  /** The number. */
  children: React.ReactNode
}

/** A number next to a title or a tab. */
export function Counter({ children }: CounterProps): React.JSX.Element {
  return <span className="ih-counter">{children}</span>
}

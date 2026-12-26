import * as React from 'react'

import { useFormat } from '../lib/format'

export interface CounterProps {
  /** A number is written in the language of the app. A text is shown as is. */
  children: React.ReactNode
}

/** A number next to a title or a tab. */
export function Counter({ children }: CounterProps): React.JSX.Element {
  const { number } = useFormat()
  return (
    <span className="ih-counter">{typeof children === 'number' ? number(children) : children}</span>
  )
}

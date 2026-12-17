import * as React from 'react'

export function Counter({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <span className="ih-counter">{children}</span>
}

import * as React from 'react'

export interface KbdProps {
  children: React.ReactNode
}

/** A key or a shortcut. */
export function Kbd({ children }: KbdProps): React.JSX.Element {
  return <kbd className="ih-kbd">{children}</kbd>
}

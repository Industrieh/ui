import * as React from 'react'

export interface KbdProps {
  children: React.ReactNode
}

/** Une touche ou un raccourci. */
export function Kbd({ children }: KbdProps): React.JSX.Element {
  return <kbd className="ih-kbd">{children}</kbd>
}

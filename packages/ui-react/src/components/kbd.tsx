import * as React from 'react'

export interface KbdProps {
  /** The key as printed on the keyboard: "Esc", "z". */
  children: React.ReactNode
}

/** A key or a shortcut. */
export function Kbd({ children }: KbdProps): React.JSX.Element {
  return <kbd className="ih-kbd">{children}</kbd>
}

import * as React from 'react'

interface NamedMarkProps {
  /** Height of the mark in pixels: the gap and the letters follow it. */
  size: number
  name?: string | undefined
  /** The mark: a logo, or nothing. */
  children: React.ReactNode
}

/** Internal: a logo with the name of its app on the right. Without a name, the logo alone. */
export function NamedMark({ size, name, children }: NamedMarkProps): React.ReactNode {
  if (!name) return children
  return (
    <span className="ih-brand" style={{ gap: size * 0.38, fontSize: size * 0.65 }}>
      {children}
      {name}
    </span>
  )
}

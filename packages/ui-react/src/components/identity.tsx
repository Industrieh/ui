import * as React from 'react'

export interface IdentityProps {
  /** Which of the five identity colors, given in this order: 1 first, 5 last. */
  color: 1 | 2 | 3 | 4 | 5
  /** The name of the side, the team or the organization. Required: color never comes alone. */
  children: React.ReactNode
}

/** Who something belongs to: a side, a team, an organization. A swatch of its identity color, then its name. */
export function Identity({ color, children }: IdentityProps): React.JSX.Element {
  return (
    <span className={`ih-identity ih-identity--${color}`}>
      <span className="ih-identity__swatch" aria-hidden />
      {children}
    </span>
  )
}

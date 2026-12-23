import * as React from 'react'

/** The level of the title above: 1 is the one of the page. A Box sets it for what it holds. */
export const LevelContext: React.Context<number> = React.createContext(1)

/** The tag of the next title down: `h2` in a page, `h3` in a Box. */
export function useHeading(level?: number): {
  Heading: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  level: number
} {
  const above = React.useContext(LevelContext)
  const own = Math.min(6, Math.max(2, level ?? above + 1)) as 2 | 3 | 4 | 5 | 6
  return { Heading: `h${own}`, level: own }
}

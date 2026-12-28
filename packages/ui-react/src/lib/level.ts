import * as React from 'react'

import { hasContent } from './has-content'

/** The level of the title above: 1 is the one of the page. A Box sets it for what it holds. */
export const LevelContext: React.Context<number> = React.createContext(1)

/**
 * Set by a Page for what it holds. A document has one `<main>` and one `<h1>`: what is shown inside
 * another page, in a demo, has neither.
 */
export const InPageContext: React.Context<boolean> = React.createContext(false)

/**
 * The tag of a title, one level down: `h2` in a page, `h3` in a Box. `inside` is the level to hand
 * down, for a component that holds something under that title. Without a title, it is the one above.
 */
export function useHeading({ title, level }: { title?: React.ReactNode; level?: number } = {}): {
  Heading: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  inside: number
} {
  const above = React.useContext(LevelContext)
  const own = Math.min(6, Math.max(2, level ?? above + 1)) as 2 | 3 | 4 | 5 | 6
  return { Heading: `h${own}`, inside: hasContent(title) ? own : above }
}

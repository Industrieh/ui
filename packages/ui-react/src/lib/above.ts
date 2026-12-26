import * as React from 'react'

/**
 * Where a list, a calendar or a tooltip opens: at the end of the page, or in this element. An open
 * `Dialog` blocks everything outside of it, so what opens from it has to be in it.
 */
export const AboveContext: React.Context<HTMLElement | null> =
  React.createContext<HTMLElement | null>(null)

/**
 * What opens at the end of the page is out of the part that it opens from. It keeps the theme of that
 * part: a field in a `Box screen` is dark in the light theme, and so is its list.
 */
export function keepTheme(above: Element | null, opener: Element | null | undefined): void {
  const part = opener?.closest('[data-theme]')
  const theme = part?.getAttribute('data-theme')
  // When it is in that part too, like in the whole page, it follows it, even if it changes theme.
  if (above && theme && !part?.contains(above)) above.setAttribute('data-theme', theme)
}

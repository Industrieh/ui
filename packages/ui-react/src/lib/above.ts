import * as React from 'react'

/**
 * Where a list, a calendar or a tooltip opens: at the end of the page, or in this element. An open
 * `Dialog` blocks everything outside of it, so what opens from it has to be in it.
 */
export const AboveContext: React.Context<HTMLElement | null> =
  React.createContext<HTMLElement | null>(null)

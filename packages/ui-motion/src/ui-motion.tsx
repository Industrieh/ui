import * as React from 'react'

import { start } from './start'

/**
 * Makes the components move: what opens and closes, what is chosen, the rows and the cards that change
 * place. Once in the app, anywhere. It draws nothing, and nothing moves for a reader who asked for less
 * motion.
 */
export function UiMotion(): null {
  // In the page before the browser draws it: nothing changes unseen.
  React.useLayoutEffect(() => start(), [])
  return null
}

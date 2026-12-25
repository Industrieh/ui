import * as React from 'react'

/**
 * Whether React draws something for it, and so whether it gets its element. `n > 0 && n` gives `false`
 * when there is nothing to say, and that element would show, empty. `0` is a content.
 */
export const hasContent = (node: React.ReactNode): boolean =>
  React.Children.toArray(node).some((child) => child !== '')

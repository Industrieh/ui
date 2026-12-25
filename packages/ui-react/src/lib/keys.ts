import type * as React from 'react'

/**
 * Whether a key is pressed with Ctrl, Alt or Command: it belongs to the browser or to the app. Alt
 * and the left arrow, for example, go back to the page before.
 */
export function isShortcut(event: React.KeyboardEvent): boolean {
  return event.ctrlKey || event.altKey || event.metaKey
}

/**
 * Calls `close` for an Escape that nothing took yet. While a word is being composed, in Japanese for
 * example, Escape only takes the word back.
 */
export function closeOnEscape(event: React.KeyboardEvent | KeyboardEvent, close: () => void): void {
  const { key, defaultPrevented, isComposing } = 'nativeEvent' in event ? event.nativeEvent : event
  if (key !== 'Escape' || defaultPrevented || isComposing) return
  // One Escape closes one thing. When React runs on the whole document, as in Next.js, stopping the
  // event does not stop the other listeners of the document: `defaultPrevented` tells them.
  event.preventDefault()
  event.stopPropagation()
  close()
}

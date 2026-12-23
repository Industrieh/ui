import * as React from 'react'

/**
 * For what can disappear while the focus is inside, like a Toast or a Drawer: gives the focus back
 * to where it was before. Without it, the next Tab starts again at the top of the page. When the
 * focus has already gone elsewhere, it stays there.
 */
export function useReturnFocus(active = true): {
  onFocus: (e: React.FocusEvent) => void
  onBlur: () => void
} {
  const before = React.useRef<HTMLElement | null>(null)
  const last = React.useRef<EventTarget | null>(null)
  const inside = React.useRef(false)
  React.useLayoutEffect(() => {
    if (!active) return
    return () => {
      // Without scrolling: the page may have been scrolled since.
      if (inside.current && before.current?.isConnected)
        before.current.focus({ preventScroll: true })
      inside.current = false
    }
  }, [active])
  return {
    onFocus: (e) => {
      inside.current = true
      const from = e.relatedTarget as HTMLElement | null
      // A list opened from inside is elsewhere in the page: coming back from it is not coming in.
      if (from && from !== last.current && !e.currentTarget.contains(from)) before.current = from
      last.current = e.target
    },
    onBlur: () => {
      inside.current = false
    },
  }
}

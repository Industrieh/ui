import * as React from 'react'

/** Kept around an item: a piece of the next one shows that there is more. */
const ROOM = 24

/** Scrolls the box, and it alone: `scrollIntoView` would move the page too. */
function reveal(box: HTMLElement, item: Element): void {
  const around = box.getBoundingClientRect(),
    at = item.getBoundingClientRect()
  if (at.left - ROOM < around.left) box.scrollLeft -= around.left - at.left + ROOM
  else if (at.right + ROOM > around.right) box.scrollLeft += at.right - around.right + ROOM
  if (at.top - ROOM < around.top) box.scrollTop -= around.top - at.top + ROOM
  else if (at.bottom + ROOM > around.bottom) box.scrollTop += at.bottom - around.bottom + ROOM
}

/**
 * For what scrolls when it holds too much, like a board on a phone or in a page zoomed in: what the
 * keyboard reaches is shown whole. A browser stops as soon as a piece of it is in sight.
 */
export function useFocusInView(box: React.RefObject<HTMLElement | null>): void {
  React.useEffect(() => {
    const place = box.current
    if (!place) return
    const show = ({ target }: FocusEvent) => {
      // Only with the keyboard: under a finger or a mouse, what is being pressed would move away.
      if (target instanceof Element && target.matches(':focus-visible')) reveal(place, target)
    }
    place.addEventListener('focusin', show)
    return () => place.removeEventListener('focusin', show)
  }, [box])
}

/**
 * For a row that scrolls sideways, like the pages of an AppBar: its current item is in sight too, on
 * arrival and each time it changes. `index`: its place in the row.
 */
export function useCurrentInView(row: React.RefObject<HTMLElement | null>, index: number): void {
  useFocusInView(row)
  React.useEffect(() => {
    const item = row.current?.children[index]
    if (row.current && item) reveal(row.current, item)
  }, [row, index])
}

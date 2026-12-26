import * as React from 'react'

/** Kept around an item: a piece of the next one shows that there is more. */
const ROOM = 24

/** Scrolls the box, and it alone: `scrollIntoView` would move the page too. */
function reveal(box: HTMLElement, item: Element): void {
  const frame = box.getBoundingClientRect()
  const place = item.getBoundingClientRect()
  if (place.left - ROOM < frame.left) box.scrollLeft -= frame.left - place.left + ROOM
  else if (place.right + ROOM > frame.right) box.scrollLeft += place.right - frame.right + ROOM
  if (place.top - ROOM < frame.top) box.scrollTop -= frame.top - place.top + ROOM
  else if (place.bottom + ROOM > frame.bottom) box.scrollTop += place.bottom - frame.bottom + ROOM
}

/**
 * The `onFocus` of what scrolls when it holds too much, like a board on a phone or in a page zoomed
 * in: what the keyboard reaches is shown whole. A browser stops as soon as a piece of it is in sight.
 */
export function revealFocused({ currentTarget: box, target }: React.FocusEvent<HTMLElement>): void {
  // React also sends here what happens in a menu opened from the box, which is elsewhere in the page.
  if (!box.contains(target)) return
  // Only with the keyboard: under a finger or a mouse, what is being pressed would move away.
  if (target.matches(':focus-visible')) reveal(box, target)
}

/** The same for the current page of a list that has just opened. */
export function revealCurrent(box: HTMLElement | null): void {
  const item = box?.querySelector('[aria-current]')
  if (box && item) reveal(box, item)
}

/**
 * For a row that scrolls sideways, like the pages of an AppBar: its current item is in sight, on
 * arrival and each time it changes. `index`: its place in the row, -1 for none.
 */
export function useCurrentInView(row: React.RefObject<HTMLElement | null>, index: number): void {
  React.useEffect(() => {
    const item = row.current?.children[index]
    if (row.current && item) reveal(row.current, item)
  }, [row, index])
}

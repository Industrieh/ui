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

/**
 * Whether something is out of sight on the side of a box: after a turn of the phone, or with another
 * content. The keyboard then has to reach the box to scroll it.
 */
export function useScrolls(box: React.RefObject<HTMLElement | null>): boolean {
  const [scrolls, setScrolls] = React.useState(false)
  React.useEffect(() => {
    const { current: outside } = box
    // The tests of an app run without a layout, and without this observer.
    if (!outside?.firstElementChild || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => setScrolls(outside.scrollWidth > outside.clientWidth))
    watch.observe(outside)
    watch.observe(outside.firstElementChild)
    return () => watch.disconnect()
  }, [box])
  return scrolls
}

type Side = 'top' | 'bottom'

/** The bars at each edge of a page: a SaveBar can stand on a TabBar. */
const bars = new WeakMap<HTMLElement, Record<Side, Set<HTMLElement>>>()

/** Up to where the bars of a side go: the one that goes the furthest hides the most. */
function tellRoom(page: HTMLElement, side: Side): void {
  const rooms = [...(bars.get(page)?.[side] ?? [])].map((bar) => {
    const { position, [side]: away } = getComputedStyle(bar)
    // In a low window, a ScreenBar goes with the page: it hides nothing.
    return position === 'sticky' ? bar.offsetHeight + Number.parseFloat(away) : 0
  })
  const name = `--ih-room-${side}`
  if (rooms.length > 0) page.style.setProperty(name, `${Math.max(...rooms)}px`)
  else page.style.removeProperty(name)
}

/** What a TabBar takes alone: a SaveBar stops above it. */
const TABS = '--ih-room-tabs'

/**
 * For a bar that stays in sight while the page scrolls: tells the page how much room it takes on this
 * side, so that what gets the focus stops next to it, never under it, and a Toast above it. Only the
 * browser knows: a text can take two lines, and the app writes what it wants in a ScreenBar. `holds`:
 * another bar can stand on this one.
 */
export function useRoom(
  bar: React.RefObject<HTMLElement | null>,
  side: Side,
  { active = true, holds = false }: { active?: boolean; holds?: boolean } = {},
): void {
  React.useEffect(() => {
    const { current: element } = bar
    const page = element?.closest<HTMLElement>('.ih-root')
    if (!active || !element || !page || typeof ResizeObserver === 'undefined') return
    // Until then, and without React, `components/*.css` gives the one of a bar of one row.
    const known = bars.get(page) ?? { top: new Set(), bottom: new Set() }
    bars.set(page, known)
    known[side].add(element)
    const watch = new ResizeObserver(() => {
      if (holds) page.style.setProperty(TABS, `${element.offsetHeight}px`)
      tellRoom(page, side)
    })
    watch.observe(element)
    return () => {
      watch.disconnect()
      known[side].delete(element)
      if (holds) page.style.removeProperty(TABS)
      tellRoom(page, side)
    }
  }, [bar, side, active, holds])
}

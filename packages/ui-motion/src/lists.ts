import { copyOf, GHOST, removeAfter } from './ghost'
import { COME, GO, SLIDE } from './times'

/** What holds things that change place. */
export const LISTS = '.ih-list, .ih-board, .ih-sort'
const ITEMS = '.ih-list > :is(.ih-row, .ih-row-place), .ih-card-place, .ih-sort__row'
/** The ones whose rows follow each other, on a ground of their own. */
const ROWS = '.ih-list, .ih-sort'

/** Past that, a list is only drawn again: nobody follows two hundred rows. */
const MOST = 200

/** A row that slides, from how far, and what plays it. */
interface Slide {
  x: number
  y: number
  played: Animation
}

/** Where an item is in the page, without what is moving it. */
interface Spot {
  element: HTMLElement
  parent: Element | null
  x: number
  y: number
  width: number
  height: number
}

/** What was seen of a list the last time. */
interface Seen {
  /** By the id of a card: in another column, it is another element. By the element for a row. */
  spots: Map<unknown, Spot>
  height: number
}

/** The corner of an element, in the page. */
interface Corner {
  x: number
  y: number
}

const seen = new WeakMap<Element, Seen>()
const slides = new WeakMap<Element, Slide[]>()
const growing = new WeakMap<Element, Animation>()

/** The corner of what an element is placed from, in the page. Asked once for all that it holds. */
function cornerOf(parent: Element | null, corners: Map<Element, Corner>): Corner {
  if (!(parent instanceof HTMLElement)) return { x: 0, y: 0 }
  const known = corners.get(parent)
  if (known) return known
  const { x, y } = cornerOf(parent.offsetParent, corners)
  const corner = {
    x: x + parent.offsetLeft + parent.clientLeft,
    y: y + parent.offsetTop + parent.clientTop,
  }
  corners.set(parent, corner)
  return corner
}

/** The items of a list, where the page puts them. What scrolls or slides changes none of it. */
function look(list: HTMLElement): Seen {
  const corners = new Map<Element, Corner>()
  const from = cornerOf(list, corners)
  const spots = new Map<unknown, Spot>()
  const items = [...list.querySelectorAll<HTMLElement>(ITEMS)].filter(
    (item) => item.offsetWidth > 0 && !item.hasAttribute(GHOST) && item.closest(LISTS) === list,
  )
  if (items.length > MOST) return { spots, height: 0 }
  for (const element of items) {
    const corner = cornerOf(element.offsetParent, corners)
    spots.set(element.dataset.card ?? element, {
      element,
      parent: element.parentElement,
      x: corner.x + element.offsetLeft - from.x,
      y: corner.y + element.offsetTop - from.y,
      width: element.offsetWidth,
      height: element.offsetHeight,
    })
  }
  return { spots, height: growing.has(list) ? heightOf(list) : list.offsetHeight }
}

/** The height that a list has by itself, while it is still on its way there. */
function heightOf(list: HTMLElement): number {
  const running = growing.get(list)
  running?.cancel()
  growing.delete(list)
  return list.offsetHeight
}

/** Where everything is now. Nothing moves: a window that gets narrow is not a change. */
export function remember(list: Element): void {
  if (list instanceof HTMLElement && !growing.has(list)) seen.set(list, look(list))
}

/** Something came, left or changed place in this list. */
export function follow(list: HTMLElement, isDropped: boolean): void {
  const before = seen.get(list)
  const from = growing.has(list) ? list.getBoundingClientRect().height : before?.height
  const now = look(list)
  seen.set(list, now)
  // It has just come, or it is about something else.
  if (!before || ![...now.spots.keys()].some((key) => before.spots.has(key))) return
  // The reader has carried a row there, and the others have already made room for it.
  if (isDropped && list.matches('.ih-sort')) return

  const ground = groundOf(list)
  for (const [key, spot] of now.spots) {
    const was = before.spots.get(key)
    if (!was) come(spot.element)
    else if (goFrom(was, spot, isDropped) && ground)
      spot.element.animate({ backgroundColor: [ground, ground] }, SLIDE.duration)
  }
  for (const [key, spot] of before.spots) if (!now.spots.has(key)) go(list, spot)
  if (list.matches(ROWS)) grow(list, from ?? now.height, now.height)
}

/**
 * The color behind the rows, if nothing shows through it. A row has none: two that cross would be read
 * one through the other. A card has its own.
 */
function groundOf(list: HTMLElement): string | undefined {
  if (!list.matches(ROWS)) return undefined
  for (let box: Element | null = list; box; box = box.parentElement) {
    const { backgroundColor } = getComputedStyle(box)
    if (backgroundColor === 'rgba(0, 0, 0, 0)') continue
    // `rgba(…)`, or `color(… / 0.5)`.
    return /^rgba|\//.test(backgroundColor) ? undefined : backgroundColor
  }
  return undefined
}

/** What comes after the list follows it, instead of jumping. */
function grow(list: HTMLElement, from: number, to: number): void {
  if (Math.abs(from - to) < 1) return
  const played = list.animate({ height: [`${from}px`, `${to}px`] }, SLIDE)
  growing.set(list, played)
  const end = () => {
    if (growing.get(list) === played) growing.delete(list)
  }
  played.finished.then(end, end)
}

/** An item that was elsewhere starts from there. Says whether it was. */
function goFrom(was: Spot, spot: Spot, isDropped: boolean): boolean {
  const { element } = spot
  const isAnother = was.element !== element
  // The reader has just carried it there.
  if (isAnother && isDropped) return false
  // The element that was on its way is gone: this one goes on in its place.
  if (isAnother)
    for (const { x, y, played } of slides.get(was.element) ?? [])
      slide(element, x, y, Number(played.currentTime))
  const x = was.x - spot.x
  const y = was.y - spot.y
  const isElsewhere = x !== 0 || y !== 0
  if (isElsewhere) slide(element, x, y)
  // From a column to another, it goes over the other cards.
  if (isAnother) element.animate({ zIndex: [1, 1] }, SLIDE.duration)
  return isElsewhere
}

/**
 * From this far to its place. Added to what already moves it, which goes on until it ends: changed in
 * the middle, a move turns without a jolt.
 */
function slide(element: HTMLElement, x: number, y: number, since = 0): void {
  const played = element.animate(
    { translate: [`${x}px ${y}px`, '0px 0px'] },
    { ...SLIDE, composite: 'add' },
  )
  played.currentTime = since
  const one = { x, y, played }
  slides.set(element, [...(slides.get(element) ?? []), one])
  const end = () => {
    slides.set(
      element,
      (slides.get(element) ?? []).filter((other) => other !== one),
    )
  }
  played.finished.then(end, end)
}

/** The row in hand is let go: it goes from there to its place, the new one or the one that it had. */
export function letGo(row: HTMLElement): void {
  const from = row.getBoundingClientRect().top
  // React has moved it by then, and the browser has not drawn it yet.
  requestAnimationFrame(() => {
    const far = from - row.getBoundingClientRect().top
    if (!row.isConnected || Math.abs(far) < 1) return
    slide(row, 0, far)
    const list = row.closest<HTMLElement>(LISTS)
    const ground = list && groundOf(list)
    if (ground) row.animate({ backgroundColor: [ground, ground] }, SLIDE.duration)
  })
}

function come(element: HTMLElement): void {
  element.animate({ opacity: [0, 1], scale: [0.97, 1] }, COME)
}

/** Its copy leaves from where it was, and the others already take its place. */
function go(list: HTMLElement, { element, parent, x, y, width, height }: Spot): void {
  const { element: ghost, place } = copyOf(element)
  ghost.removeAttribute('data-card')
  Object.assign(ghost.style, {
    position: 'absolute',
    margin: '0',
    width: `${width}px`,
    height: `${height}px`,
  })
  // First: the last row of a list has no line below it, and has to stay the last one.
  const holder = parent?.isConnected ? parent : list
  holder.prepend(ghost)
  place()
  const corners = new Map<Element, Corner>()
  const from = cornerOf(list, corners)
  const corner = cornerOf(ghost.offsetParent, corners)
  ghost.style.left = `${from.x + x - corner.x}px`
  ghost.style.top = `${from.y + y - corner.y}px`
  const out = ghost.animate({ opacity: [1, 0], scale: [1, 0.97] }, { ...GO, fill: 'forwards' })
  removeAfter(ghost, [out])
}

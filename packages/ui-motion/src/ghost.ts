/*
 * What closes is gone at once: React takes it away, the focus goes back, the page answers. What the
 * reader sees leaving is a copy, that nothing can reach.
 */

/** On a copy. Its styles are in `styles.css`. */
export const GHOST = 'data-ih-ghost'
const LEAVING = 'data-ih-leaving'

/** What loads, or plays, again when it is copied. */
const LOADED = 'iframe, embed, object, video, audio'
/** What is not part of the picture. */
const APART = `script, dialog, [${GHOST}]`

const isElement = (node: Node): node is HTMLElement => node.nodeType === Node.ELEMENT_NODE

/** Where the reader scrolled to. A box that left the page no longer knows. */
const scrolled = new WeakMap<Element, { top: number; left: number }>()

/** Hears every box that scrolls. */
export function noteScroll({ target }: Event): void {
  if (target instanceof Element)
    scrolled.set(target, { top: target.scrollTop, left: target.scrollLeft })
}

/** Another element that looks the same, and what is left to do once it is in the page. */
export interface Copy {
  element: HTMLElement
  place: () => void
}

/** A picture of an element, as it is now, or as it was when it left. */
export function copyOf(original: HTMLElement): Copy {
  const element = original.cloneNode(true) as HTMLElement
  const originals = [original, ...original.querySelectorAll('*')]
  const copies = [element, ...element.querySelectorAll('*')]
  const boxes = copies.flatMap((box, i) => {
    const from = originals[i]
    const to = from && scrolled.get(from)
    if (from instanceof HTMLCanvasElement && from.width && from.height)
      (box as HTMLCanvasElement).getContext('2d')?.drawImage(from, 0, 0)
    return to && (to.top || to.left) ? [{ box, to }] : []
  })

  for (const part of element.querySelectorAll(APART)) part.remove()
  for (const part of element.querySelectorAll(LOADED))
    for (const name of ['src', 'srcdoc', 'data', 'autoplay']) part.removeAttribute(name)
  // Two radio buttons of the same name cannot both be on: the one of the page would go off. An image
  // that waits to be in sight would come too late.
  for (const part of copies)
    for (const name of ['name', 'autofocus', 'loading']) part.removeAttribute(name)

  outOfReach(element)
  return {
    element,
    place: () => {
      for (const { box, to } of boxes) box.scrollTo?.({ ...to, behavior: 'instant' })
    },
  }
}

/** Nobody reads it, clicks it or goes to it. */
function outOfReach(element: HTMLElement): void {
  element.setAttribute(GHOST, '')
  element.setAttribute('aria-hidden', 'true')
  element.inert = true
}

/** A box of the same look around other nodes. */
export function copyAround(box: HTMLElement, nodes: Node[]): Copy {
  const element = box.cloneNode(false) as HTMLElement
  const parts = nodes.map((node) => (isElement(node) ? copyOf(node) : node.cloneNode(true)))
  for (const part of parts) {
    if ('place' in part) part.element.removeAttribute(GHOST)
    element.append('place' in part ? part.element : part)
  }
  element.hidden = false
  outOfReach(element)
  return {
    element,
    place: () => {
      for (const part of parts) if ('place' in part) part.place()
    },
  }
}

/** Plays the way out that `styles.css` gives it, then takes it away. */
export function leave(ghost: HTMLElement): void {
  // Without this look at it, the browser would only know how it ends.
  void getComputedStyle(ghost).opacity
  ghost.setAttribute(LEAVING, '')
  // Only these: an icon that turns never stops.
  const out = (ghost.getAnimations?.({ subtree: true }) ?? []).filter(
    (one) => one instanceof CSSTransition,
  )
  removeAfter(ghost, out)
}

/** Takes it away once all of it is played, or cancelled. */
export function removeAfter(ghost: Element, played: Animation[]): void {
  if (played.length === 0) ghost.remove()
  else void Promise.allSettled(played.map((one) => one.finished)).then(() => ghost.remove())
}

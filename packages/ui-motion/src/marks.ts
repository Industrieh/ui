import { GHOST } from './ghost'
import { GLIDE } from './times'

/** What shows one choice among several, with a background or a line. */
const ROWS = '.ih-seg, .ih-nav, .ih-tabbar__row, .ih-side'
const ON = ':is([aria-pressed="true"], [aria-selected="true"], [aria-current])'

/** On the row while its mark is on its way: `read`, then `on`. See `styles.css`. */
export const GLIDING = 'data-ih-gliding'

const marks = new WeakMap<Element, HTMLElement>()

/** What draws the choice, and a mark takes over. */
const LOOK = [
  'backgroundColor',
  'boxShadow',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
  'borderRadius',
] as const

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/** Where a button is in its row, which can scroll. */
function placeIn(row: Element, button: Element): Rect {
  const around = row.getBoundingClientRect()
  const { left, top, width, height } = button.getBoundingClientRect()
  return {
    left: left - around.left - row.clientLeft + row.scrollLeft,
    top: top - around.top - row.clientTop + row.scrollTop,
    width,
    height,
  }
}

/** The buttons that were on, and no longer are, each in its row. */
export function turnedOff(records: MutationRecord[]): Map<Element, Element> {
  const rows = new Map<Element, Element>()
  for (const { target, attributeName, oldValue } of records) {
    // What opens is not a choice, like the button of a SideNav on a phone.
    if (!(target instanceof Element) || attributeName === 'aria-expanded') continue
    if (!oldValue || oldValue === 'false') continue
    const row = target.closest(ROWS)
    if (row && target.isConnected && !target.matches(ON)) rows.set(row, target)
  }
  return rows
}

/** The mark goes from the button that was on to the one that is. */
export function glide(row: Element, from: Element): void {
  const to = [...row.querySelectorAll(ON)].find((one) => one.closest(ROWS) === row)
  if (!to) return
  const running = marks.get(row)
  // The transitions of the button would show it half drawn.
  row.setAttribute(GLIDING, 'read')
  const style = getComputedStyle(to)
  const look = Object.fromEntries(LOOK.map((name) => [name, style[name]]))
  const end = placeIn(row, to)
  // From where the last one was going: what still moves it is added.
  const start = running ? placeOf(running) : placeIn(row, from)
  row.setAttribute(GLIDING, 'on')
  if (!start.width || !end.width) {
    stopMark(row)
    return
  }

  const mark = running ?? row.ownerDocument.createElement('i')
  if (!running) {
    mark.setAttribute(GHOST, '')
    mark.setAttribute('aria-hidden', 'true')
    marks.set(row, mark)
    row.append(mark)
  }
  Object.assign(mark.style, look, inPixels(end))
  for (const side of ['left', 'top', 'width', 'height'] as const) {
    const far = start[side] - end[side]
    if (Math.abs(far) > 0.1)
      mark.animate({ [side]: [`${far}px`, '0px'] }, { ...GLIDE, composite: 'add' })
  }
  const all = mark.getAnimations().map((one) => one.finished)
  const arrive = () => {
    // Unless it left again meanwhile.
    if (marks.get(row) === mark && mark.getAnimations().length === 0) stopMark(row)
  }
  void Promise.allSettled(all).then(arrive)
}

const inPixels = (rect: Rect) =>
  Object.fromEntries(Object.entries(rect).map(([side, value]) => [side, `${value}px`]))

const placeOf = ({ style }: HTMLElement): Rect => ({
  left: Number.parseFloat(style.left),
  top: Number.parseFloat(style.top),
  width: Number.parseFloat(style.width),
  height: Number.parseFloat(style.height),
})

/** The button draws itself again, at once: with its own transition, it would blink. */
export function stopMark(row: Element): void {
  marks.get(row)?.remove()
  marks.delete(row)
  row.setAttribute(GLIDING, 'read')
  void getComputedStyle(row).color
  row.removeAttribute(GLIDING)
}

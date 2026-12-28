import { copyAround, removeAfter } from './ghost'
import { FOLD } from './times'

/** What unfolds, or folds: from which height to which one. */
interface Fold {
  from: number
  to: number
  played: Animation
}

/** On the box of a list that is open. */
const OPEN = 'ih-fold__box--open'

/** By the button that opens it. */
const folds = new WeakMap<Element, Fold & { element: HTMLElement }>()

/** How tall it was when it was stopped. */
const heightNow = ({ from, to, played }: Fold): number =>
  from + (to - from) * (played.effect?.getComputedTiming().progress ?? 1)

/** What is inside keeps its place, and shows as the box gets taller. */
function play(element: HTMLElement, from: number, to: number): Animation {
  const { paddingTop, paddingBottom } = getComputedStyle(element)
  const open = { paddingTop, paddingBottom, opacity: 1 }
  const closed = { paddingTop: '0px', paddingBottom: '0px', opacity: 0 }
  const isClosing = to === 0
  return element.animate(
    [
      { height: `${from}px`, overflow: 'hidden', ...(isClosing || from > 0 ? open : closed) },
      { height: `${to}px`, overflow: 'hidden', ...(isClosing ? closed : open) },
    ],
    { ...FOLD, fill: isClosing ? 'forwards' : 'none' },
  )
}

/** The height that it is stopped at, and nothing plays any more. */
function interrupt(button: Element): number | undefined {
  const running = folds.get(button)
  if (!running || running.played.playState !== 'running') return undefined
  const height = heightNow(running)
  running.played.cancel()
  return height
}

function unfold(button: Element, element: HTMLElement): void {
  const from = interrupt(button) ?? 0
  const to = element.offsetHeight
  if (to === 0) return
  folds.set(button, { element, from, to, played: play(element, from, to) })
}

/** What React took out of a row that closes. */
const takenFrom = (body: Element, records: MutationRecord[]): Node[] =>
  records.flatMap(({ target, removedNodes }) => (target === body ? [...removedNodes] : []))

/** The button of an Accordion, or of a navigation that folds on a phone, was pressed. */
export function toggle(button: Element, records: MutationRecord[]): void {
  const isOpen = button.getAttribute('aria-expanded') === 'true'
  const next = button.nextElementSibling
  if (button.matches('.ih-accordion > li > button') && next instanceof HTMLElement) {
    if (isOpen) unfold(button, next)
    else foldRow(button, next, takenFrom(next, records))
  }
  if (button.matches('.ih-fold__button') && next instanceof HTMLElement) {
    if (isOpen) unfold(button, next)
    else foldList(button, next)
  }
}

function foldRow(button: Element, body: HTMLElement, taken: Node[]): void {
  const height = interrupt(button)
  if (taken.length === 0) return
  const { element, place } = copyAround(body, taken)
  // Its id is the one that the button names.
  element.removeAttribute('id')
  body.after(element)
  place()
  const from = height ?? element.offsetHeight
  const played = play(element, from, 0)
  folds.set(button, { element, from, to: 0, played })
  removeAfter(element, [played])
}

/** The list is still there, but its style hides it at once: it keeps the one that it had, and closes. */
function foldList(button: Element, list: HTMLElement): void {
  const height = interrupt(button)
  const box = list.parentElement
  box?.classList.add(OPEN)
  const { display } = getComputedStyle(list)
  box?.classList.remove(OPEN)
  list.style.display = display
  list.inert = true
  const from = height ?? list.offsetHeight
  const played = play(list, from, 0)
  folds.set(button, { element: list, from, to: 0, played })
  const end = () => {
    // It holds the height at zero. Open again meanwhile, it is stopped already.
    played.cancel()
    list.style.removeProperty('display')
    list.inert = false
  }
  played.finished.then(end, end)
}

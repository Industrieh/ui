import { copyAround, copyOf, GHOST, removeAfter } from './ghost'
import { FOLD } from './times'

/** What unfolds, or folds: from which height to which one. */
interface Fold {
  from: number
  to: number
  played: Animation
}

/** On the box of a list that is open. */
const OPEN = 'ih-fold__box--open'

/** By the button that opens it, or by itself when it stays in the page. */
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
function interrupt(key: Element): number | undefined {
  const running = folds.get(key)
  if (!running || running.played.playState !== 'running') return undefined
  const height = heightNow(running)
  running.played.cancel()
  return height
}

function unfold(key: Element, element: HTMLElement): void {
  const from = interrupt(key) ?? 0
  const to = element.offsetHeight
  if (to === 0) return
  folds.set(key, { element, from, to, played: play(element, from, to) })
}

/** What React took out of a row that closes. */
const takenFrom = (body: Element, records: MutationRecord[]): Node[] =>
  records.flatMap(({ target, removedNodes }) => (target === body ? [...removedNodes] : []))

/**
 * The button of an Accordion, of a navigation that folds on a phone, or of a Box, a Section or a row
 * that opens was pressed.
 */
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
  if (button.matches('.ih-folding__button, .ih-row__button')) {
    const body = document.getElementById(button.getAttribute('aria-controls') ?? '')
    if (body) turn(body, isOpen)
    // What the header says of it while it is closed.
    const summary = button.closest('.ih-folding')?.querySelector('.ih-folding__summary')
    if (summary instanceof HTMLElement) turn(summary, !isOpen)
  }
}

/** Something that stays in the page, and that React has just shown, or hidden. */
function turn(element: HTMLElement, isShown: boolean): void {
  if (isShown) unfold(element, element)
  else {
    element.hidden = false
    const { display } = getComputedStyle(element)
    element.hidden = true
    foldAway(element, element, display)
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

function foldList(button: Element, list: HTMLElement): void {
  const box = list.parentElement
  box?.classList.add(OPEN)
  const { display } = getComputedStyle(list)
  box?.classList.remove(OPEN)
  foldAway(button, list, display)
}

/** It is still there, but hidden at once: it is shown again, the way it was, and closes. */
function foldAway(key: Element, element: HTMLElement, display: string): void {
  const height = interrupt(key)
  // Tailwind hides what is `hidden` with more weight than a style of the element.
  element.style.setProperty('display', display, 'important')
  element.inert = true
  const from = height ?? element.offsetHeight
  const played = play(element, from, 0)
  folds.set(key, { element, from, to: 0, played })
  const end = () => {
    // It holds the height at zero. Open again meanwhile, it is stopped already.
    played.cancel()
    element.style.removeProperty('display')
    element.inert = false
  }
  played.finished.then(end, end)
}

const isReason = (node: Node | null | undefined): node is HTMLElement =>
  node instanceof HTMLElement && node.matches('.ih-reason') && !node.hasAttribute(GHOST)

/** Below a Segmented, the reason comes and goes with what is around the two. */
const around = (node: Node): HTMLElement | null =>
  node instanceof HTMLElement && node.matches('.ih-seg-off') ? node : null

/** A control was turned off, or on again: its reason makes room for itself, or gives it back. */
export function explain({ target, addedNodes, removedNodes, nextSibling }: MutationRecord): void {
  if (!target.isConnected) return
  const next = nextSibling?.parentNode === target ? nextSibling : null
  for (const node of addedNodes) {
    const reason = around(node)?.lastElementChild ?? node
    if (isReason(reason) && reason.isConnected) unfold(reason, reason)
  }
  for (const node of removedNodes) {
    if (node.isConnected) continue
    if (isReason(node)) leave(target, node, next)
    const group = around(node) && (next ? next.previousSibling : target.lastChild)
    if (group instanceof HTMLElement && group.matches('.ih-seg')) follow(group)
  }
}

function leave(from: Node, reason: HTMLElement, next: Node | null): void {
  const { element, place } = copyOf(reason)
  // Its id is the one that the next reason has.
  element.removeAttribute('id')
  from.insertBefore(element, next)
  place()
  removeAfter(element, [play(element, element.offsetHeight, 0)])
}

/** The line of a reason and what parts it from its group: what comes after goes up from there. */
const REASON = 25

/** Alone again, the group gives back the room of its reason, which is gone with what held them. */
function follow(group: HTMLElement): void {
  group.animate({ marginBottom: [`${REASON}px`, '0px'] }, FOLD)
}

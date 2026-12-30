import { forgetDialogs, noteOpen, noteSize, noteTyping, showDialogsOut, showOut } from './closing'
import { explain, toggle } from './folds'
import { GHOST, noteScroll } from './ghost'
import { follow, letGo, LISTS, remember } from './lists'
import { glide, GLIDING, stopMark, turnedOff } from './marks'

/** On `<html>`: `styles.css` does nothing without it. */
const ON = 'data-ih-motion'

/** What a component writes when it opens, or when something is chosen. */
const TOLD = ['open', 'aria-pressed', 'aria-selected', 'aria-current', 'aria-expanded']

/** How long after a drop the app has to move the card, in milliseconds. */
const DROPPED = 500

const isGhost = (node: Node): boolean => node instanceof Element && node.hasAttribute(GHOST)

/** What was added to the page, itself and what it holds. */
const allIn = (node: Node, selector: string): Element[] =>
  node instanceof Element && node.isConnected && !isGhost(node)
    ? [...(node.matches(selector) ? [node] : []), ...node.querySelectorAll(selector)]
    : []

/** The lists where something came, left or changed place. */
function changedLists(records: MutationRecord[]): Set<HTMLElement> {
  const lists = new Set<HTMLElement>()
  for (const { target, addedNodes, removedNodes } of records) {
    const list = target instanceof Element && target.closest<HTMLElement>(LISTS)
    // What we add to a list ourselves changes nothing in it.
    if (list && list.isConnected && ![...addedNodes, ...removedNodes].every(isGhost))
      lists.add(list)
  }
  return lists
}

/** The buttons that say whether something is open, once each. */
const toggled = (records: MutationRecord[]): Set<Element> =>
  new Set(
    records.flatMap(({ target, attributeName }) =>
      attributeName === 'aria-expanded' && target instanceof Element && target.isConnected
        ? [target]
        : [],
    ),
  )

/**
 * The components know nothing of it: it sees what React changes, before the browser draws it. That is
 * why an app without it, or a component on its own, works the same.
 */
function watch(): () => void {
  const page = document.documentElement
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  // The system paints what is on there, in its own way.
  const forced = matchMedia('(forced-colors: active)')
  let dropped = -Infinity

  const sizes = new ResizeObserver((entries) => {
    const lists = new Set(entries.map(({ target }) => target.closest(LISTS)))
    for (const list of lists) if (list) remember(list)
  })
  /** A list, and the columns of a board: a card that gets taller moves the ones below. */
  const learn = (list: Element) => {
    remember(list)
    sizes.observe(list)
    for (const column of list.querySelectorAll('.ih-board__col > ul')) sizes.observe(column)
  }
  /** What there is to follow in something new. */
  const meet = (node: Node) => {
    for (const one of allIn(node, `${LISTS}, dialog[open]`))
      if (one instanceof HTMLDialogElement) noteOpen(one)
      else learn(one)
  }

  const onChange = (records: MutationRecord[]) => {
    const moves = !calm.matches
    const moved = records.filter(({ type }) => type === 'childList')
    const told = records.filter(({ type }) => type === 'attributes')

    // First, while nothing of ours is in the way.
    for (const list of changedLists(moved)) {
      if (moves) follow(list, performance.now() - dropped < DROPPED)
      learn(list)
    }
    for (const { addedNodes } of moved) for (const node of addedNodes) meet(node)
    showDialogsOut(moves)
    for (const { target } of told) if (target instanceof HTMLDialogElement) noteOpen(target)
    if (!moves) return

    for (const record of moved) {
      showOut(record)
      explain(record)
    }
    if (!forced.matches) for (const [row, from] of turnedOff(told)) glide(row, from)
    for (const button of toggled(told)) toggle(button, moved)
  }

  const changes = new MutationObserver(onChange)
  changes.observe(page, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeOldValue: true,
    attributeFilter: TOLD,
  })
  const listening = new AbortController()
  const quietly = { capture: true, passive: true, signal: listening.signal }
  document.addEventListener('scroll', noteScroll, quietly)
  document.addEventListener('input', noteTyping, quietly)
  document.addEventListener('drop', () => (dropped = performance.now()), quietly)
  // A SortableList is not dragged by the browser.
  const onPointerUp = () => {
    const row = document.querySelector<HTMLElement>('.ih-sort__row--held')
    if (!row) return
    dropped = performance.now()
    if (!calm.matches) letGo(row)
  }
  document.addEventListener('pointerup', onPointerUp, quietly)
  window.addEventListener('resize', noteSize, quietly)
  meet(page)
  page.setAttribute(ON, '')

  return () => {
    changes.disconnect()
    sizes.disconnect()
    listening.abort()
    forgetDialogs()
    for (const row of document.querySelectorAll(`[${GLIDING}]`)) stopMark(row)
    for (const ghost of document.querySelectorAll(`[${GHOST}]`)) ghost.remove()
    page.removeAttribute(ON)
  }
}

let users = 0
let stop = () => {}

/** Watches the page. Gives what stops it. Asked twice, it only watches once. */
export function start(): () => void {
  users += 1
  if (users === 1) stop = watch()
  return () => {
    users -= 1
    if (users === 0) stop()
  }
}

import { type Copy, copyOf, GHOST, leave } from './ghost'

/** What leaves the page as it closes. What an app shows `inline` is a part of its page. */
const CLOSES = ['.ih-drawer', '.ih-toast', '.ih-savebar']
  .map((name) => `${name}:not(${name}--inline)`)
  .join()

/** What was taken away: a drawer, a toast, a bar. Its copy goes where it was. */
export function showOut({ target, removedNodes, nextSibling }: MutationRecord): void {
  if (!target.isConnected) return
  for (const node of removedNodes) {
    // Only moved, it is still there.
    if (!(node instanceof HTMLElement) || node.isConnected) continue
    if (!node.matches(CLOSES) || node.hasAttribute(GHOST)) continue
    const { element, place } = copyOf(node)
    target.insertBefore(element, nextSibling?.parentNode === target ? nextSibling : null)
    if (node.matches('.ih-savebar')) pin(element)
    place()
    leave(element)
  }
}

/** It is in the page, at the bottom of the window: the page takes its room back at once. */
function pin(bar: HTMLElement): void {
  const { top, left, width } = bar.getBoundingClientRect()
  Object.assign(bar.style, {
    position: 'fixed',
    bottom: 'auto',
    top: `${top}px`,
    left: `${left}px`,
    width: `${width}px`,
  })
}

/** An open dialog, and what it looked like the last time that something changed in it. */
interface Open {
  copy: Copy
  parent: Element | null
  changes: MutationObserver
}

const opened = new Map<HTMLDialogElement, Open>()

/** The app often empties a dialog as it closes it, "Delete ?": what leaves is what the reader read. */
function look(dialog: HTMLDialogElement): void {
  const known = opened.get(dialog)
  if (!known || !dialog.open || !dialog.isConnected) return
  known.copy = copyOf(dialog)
  known.parent = dialog.parentElement
  // The browser only centers a dialog that is really open.
  known.copy.element.style.margin = getComputedStyle(dialog).margin
}

/** The window has another size: they are elsewhere. */
export function noteSize(): void {
  for (const dialog of opened.keys()) look(dialog)
}

/** What is typed in a field changes nothing in the page that an observer sees. */
export function noteTyping({ target }: Event): void {
  const dialog = target instanceof Element && target.closest('dialog')
  if (dialog) look(dialog)
}

/** Follows a dialog from its opening. */
export function noteOpen(dialog: HTMLDialogElement): void {
  if (!dialog.matches('.ih-dialog[open]') || dialog.hasAttribute(GHOST) || opened.has(dialog))
    return
  const changes = new MutationObserver(() => look(dialog))
  changes.observe(dialog, { subtree: true, childList: true, characterData: true, attributes: true })
  opened.set(dialog, { copy: copyOf(dialog), parent: null, changes })
  look(dialog)
}

/** Shows out the dialogs that are closed, or gone. */
export function showDialogsOut(moves: boolean): void {
  for (const [dialog, { copy, parent, changes }] of opened) {
    if (dialog.open && dialog.isConnected) continue
    changes.disconnect()
    opened.delete(dialog)
    const { element, place } = copy
    // With its page, there is nothing left to come back to.
    if (!moves || !parent?.isConnected || !element.showPopover) continue
    parent.append(element)
    // Above everything, like the dialog itself, and blocking nothing.
    element.popover = 'manual'
    element.showPopover()
    place()
    leave(element)
  }
}

/** Nothing is followed any more. */
export function forgetDialogs(): void {
  for (const { changes } of opened.values()) changes.disconnect()
  opened.clear()
}

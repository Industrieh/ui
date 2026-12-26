import { cleanup, configure } from '@testing-library/react'
import { afterEach, expect } from 'vitest'

// `vitest.config.ts` runs the tests with it, and without.
configure({ reactStrictMode: import.meta.env.STRICT === 'yes' })

// React and React Aria complain in the console: two items with the same key, a control without a name.
// Here, it fails the test.
const complaints: unknown[][] = []
const complain = (...words: unknown[]) => complaints.push(words)
Object.assign(console, { error: complain, warn: complain })

afterEach(() => {
  cleanup()
  expect(complaints.splice(0)).toEqual([])
})

// jsdom knows `<dialog>`, but not how to open it above the page. A browser gives the focus to the
// first thing in it, and back to what had it once it is closed. The dialog can also have it itself.
const openers = new Map<HTMLDialogElement, HTMLElement>()
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
  const matches = (selector: string) =>
    selector === ':modal' ? this.open : Element.prototype.matches.call(this, selector)
  Object.assign(this, { matches, tabIndex: -1 })
  openers.set(this, this.ownerDocument.activeElement as HTMLElement)
  this.querySelector<HTMLElement>('button, input')?.focus()
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return
  this.open = false
  const opener = openers.get(this)
  openers.delete(this)
  opener?.focus({ preventScroll: true })
  // A browser says it a moment later, when the dialog may already be open again.
  setTimeout(() => this.dispatchEvent(new Event('close')))
}

// Nor `inert`: React Aria puts it on the rest of the page while a list is open.
Object.defineProperty(HTMLElement.prototype, 'inert', {
  get(this: HTMLElement) {
    return this.hasAttribute('inert')
  },
  set(this: HTMLElement, inert: boolean) {
    this.toggleAttribute('inert', inert)
  },
})
/** What a browser never gives the focus to: something closed, hidden, or `inert`. */
const isOutOfReach = (element: Element | null): boolean =>
  element !== null &&
  (element.matches('[hidden], [inert], dialog:not([open])') ||
    // What is `inert` around a dialog does not reach it.
    (!element.matches(':modal') && isOutOfReach(element.parentElement)))
/** Nor to what is behind a dialog, until it is closed. */
const isBehind = (element: Element): boolean => {
  const top = [...openers.keys()].findLast(({ isConnected }) => isConnected)
  return top?.ownerDocument === element.ownerDocument && !top.contains(element)
}
const { focus } = HTMLElement.prototype
HTMLElement.prototype.focus = function (this: HTMLElement, options) {
  if (!isOutOfReach(this) && !isBehind(this)) focus.call(this, options)
}

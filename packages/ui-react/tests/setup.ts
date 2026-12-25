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

// jsdom knows `<dialog>`, but not how to open it above the page.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return
  this.open = false
  // A browser says it a moment later, when the dialog may already be open again.
  setTimeout(() => this.dispatchEvent(new Event('close')))
}

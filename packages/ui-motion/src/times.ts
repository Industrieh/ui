import { spring } from 'motion'

/*
 * How long what changes place takes. What opens and closes is in `styles.css`: the browser does that
 * part alone.
 */

/** What the browser plays: a curve, and how long it lasts. */
export interface Pace {
  duration: number
  easing: string
}

/**
 * A spring of Motion, written as a curve of the browser, which plays it without the page. It arrives in
 * about this time, in milliseconds, then settles. It never goes past its place.
 */
function settleIn(time: number): Pace {
  const curve = spring({ keyframes: [0, 1], visualDuration: time / 1000, bounce: 0 }).toString()
  // "500ms linear(0, 0.13, …, 1)"
  const end = curve.indexOf(' ')
  return { duration: Number.parseFloat(curve), easing: curve.slice(end + 1) }
}

/** A row or a card that goes to another place. */
export const SLIDE: Pace = settleIn(260)
/** The mark of what is on. */
export const GLIDE: Pace = settleIn(220)
/**
 * What unfolds, and what folds. The same for both: in an Accordion, a row closes as another one opens,
 * and what is below goes straight to its place.
 */
export const FOLD: Pace = { duration: 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
/** A row that comes. */
export const COME: Pace = { duration: 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
/** Always shorter than `COME`: what leaves is no longer of interest. */
export const GO: Pace = { duration: 150, easing: 'cubic-bezier(0.4, 0, 1, 1)' }

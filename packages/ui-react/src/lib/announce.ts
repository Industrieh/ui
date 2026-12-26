import * as React from 'react'

import { topDialog } from './dialogs'

type Politeness = 'polite' | 'assertive'

/** The two places screen readers listen to, created on the first use. */
const places = new Map<Politeness, HTMLElement>()

function placeOf(politeness: Politeness): HTMLElement {
  const known = places.get(politeness)
  if (known) return known
  const place = document.createElement('div')
  place.className = 'ih-hidden'
  place.setAttribute('aria-live', politeness)
  // While a list is open, React Aria hides the rest of the page from screen readers, but not this.
  place.dataset['liveAnnouncer'] = 'true'
  places.set(politeness, place)
  return place
}

/** The place for a message, in what is being read. */
function listen(politeness: Politeness): HTMLElement {
  // Behind an open dialog, nothing is read: the place moves into it.
  const home = topDialog() ?? document.body
  const place = placeOf(politeness)
  if (place.parentElement !== home) home.append(place)
  return place
}

/**
 * Says something to screen readers, without moving the focus. `urgent` cuts what is being read.
 *
 * A message that arrives together with its live region, as a Toast does, is often not read at all:
 * these places are in the page before the words are.
 */
export function announce(text: string, urgent = false): void {
  if (!text.trim()) return
  const place = listen(urgent ? 'assertive' : 'polite')
  const line = document.createElement('div')
  // A moment later: a place that was just created is known by then.
  setTimeout(() => {
    line.textContent = text
    place.append(line)
    // It was read: out, so that nobody finds it at the end of the page.
    setTimeout(() => line.remove(), 7000)
  }, 100)
}

/** Says a text when it changes. What is there from the start is read with the page. */
export function useAnnounce(text: string | undefined): void {
  const last = React.useRef(text)
  React.useEffect(() => {
    if (text !== undefined && text !== last.current) announce(text)
    last.current = text
  }, [text])
}

/**
 * Says what these elements hold when they appear, then each time their text changes. For what shows
 * up away from where the reader is: a Toast, a SaveBar. `also` adds a few words at the end, and
 * nothing is said while `quiet`.
 */
export function useAnnounceContent(
  refs: React.RefObject<HTMLElement | null>[],
  { urgent, also, quiet }: { urgent?: boolean; also?: string | undefined; quiet?: boolean } = {},
): void {
  const last = React.useRef('')
  React.useEffect(() => {
    const text = quiet ? '' : refs.map((ref) => ref.current?.textContent ?? '').join('. ')
    if (text && text !== last.current) announce(also ? `${text}. ${also}` : text, urgent)
    last.current = text
  })
}

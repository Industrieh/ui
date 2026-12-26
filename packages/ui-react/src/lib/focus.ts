import * as React from 'react'

/*
 * What takes the focus when the element that has it leaves the page. Lost, no key answers any more,
 * and a screen reader loses its place.
 *
 * Giving it once is not enough. While a list is open, React Aria makes the rest of the page `inert`:
 * nothing there takes the focus until the last effects of React, when the list is gone too.
 *
 * And nothing of the app hears it come back, as the reader did not go there: a field that opens a
 * Dialog when it gets the focus would open it again each time it closes. What has to know is told.
 */

/** What goes on the element. */
export interface FocusHandlers {
  onFocus: (e: React.FocusEvent) => void
  onBlur: (e: React.FocusEvent) => void
}

/** An app can draw in a frame, or in a shadow root: each says what has the focus in it. */
type Page = Document | ShadowRoot

/** The one that an element was in when the focus came. Once it has left, it is in none. */
const pages = new WeakMap<Element, Page>()

/** What has the focus in the page of this element. */
const focusedNear = (element: Element): Element | null =>
  (pages.get(element) ?? (element.getRootNode() as Page)).activeElement

/** Whether it is on this element, or inside. */
export const holdsFocus = (element: Element): boolean => element.contains(focusedNear(element))

const nothingHasIt = ({ ownerDocument: { activeElement, body } }: Element): boolean =>
  activeElement === null || activeElement === body

/**
 * Whether the focus really left. When the reader goes to another window, it stays where it is. And
 * what the app disables loses it to nobody, like a button while it saves: the reader went nowhere.
 */
const hasLeft = ({ target, relatedTarget }: React.FocusEvent): boolean =>
  target !== focusedNear(target) && (relatedTarget !== null || !target.matches(':disabled'))

/** A mark drawn in a chart can have the focus too, and is no HTMLElement. */
const canHaveIt = (element: Element): element is Element & HTMLOrSVGElement => 'focus' in element

let giving = false

/** Whether the focus comes by itself. The reader did not ask to go there, nor for what opens then. */
export const isGiven = (): boolean => giving

/**
 * Gives it the focus, and says whether it took it. The page stays where it is, as the reader may have
 * scrolled it since, unless it `follows` what they do.
 */
export function giveFocus(element: Element | null | undefined, follows = false): boolean {
  if (!element || !canHaveIt(element)) return false
  const relatedTarget = focusedNear(element)
  giving = !follows
  element.focus({ preventScroll: !follows })
  const isTaken = element === focusedNear(element)
  // In a window that the reader has left, the browser says nothing before they are back.
  if (isTaken && !element.ownerDocument.hasFocus())
    element.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget }))
  giving = false
  return isTaken
}

/**
 * The way back from what opens above the page, or comes and goes in it: what had the focus before,
 * the last one first. More than one, because they can leave together: the button of a drawer goes
 * with the drawer.
 */
const waysBack = new WeakMap<Element, Element[]>()
const wayBackFrom = (place: Element): Element[] => waysBack.get(place) ?? []

/** Enough for any page. Without an end, a message that stays would keep all it was reached from. */
const LONGEST_WAY = 20

/** Gives the focus to what stands in for an item that left its list: the next tab, a card that moved. */
const standIns = new WeakMap<Element, () => boolean>()

/** What left the page never comes back, but something can stand in for it. */
const isOfUse = (stop: Element): boolean => stop.isConnected || standIns.has(stop)

/** To this element, to what it is in, then to where the focus was before. */
function wayTo(element: Element): Element[] {
  // The row of a list leaves with it, even when the list is still closing.
  const list = element.closest('.ih-pop')
  if (list) return wayBackFrom(list)
  const way = [element]
  for (let around: Element | null = element; around; around = around.parentElement) {
    const earlier = waysBack.get(around)
    // A drawer that is still open takes it itself, before what is behind.
    if (earlier || standIns.has(around)) way.push(around)
    if (earlier?.length) return [...way, ...earlier]
  }
  return way
}

/** Where the focus of what is leaving goes. What opens meanwhile, with nothing before, goes on there. */
let leaving: Element[] | undefined

/** The focus goes from this element to `place`. */
function noteWayBack(place: Element, from: Element | null): void {
  if (place.contains(from)) return
  const way = from && from !== from.ownerDocument.body ? wayTo(from) : (leaving ?? [])
  // What was known stays behind: the focus may come back from a dialog of the app, closed since.
  const stops = [...new Set([...way, ...wayBackFrom(place)])]
  waysBack.set(
    place,
    stops.filter((stop) => isOfUse(stop) && !place.contains(stop)).slice(0, LONGEST_WAY),
  )
}

/** For what is about to take the focus: its button still has it. */
export function noteOpener(place: Element): void {
  noteWayBack(place, focusedNear(place))
}

/** The last focus that one of these places heard of. The ones that did not hear it do not have it. */
let latest: Event | null = null

/** Remembers that the focus came in, for `isInside`. */
function noteFocus({ currentTarget, nativeEvent }: React.FocusEvent): Event {
  pages.set(currentTarget, currentTarget.getRootNode() as Page)
  latest = nativeEvent
  return nativeEvent
}

/** Whether the focus that came in with this event is still there, as far as React knows. */
const isInside = (came: Event | null): boolean => came !== null && came === latest

/** What a place does when the focus is back on `element`, inside it. By itself, it heard nothing. */
const told = new WeakMap<Element, (element: Element, came: Event) => void>()

/** Tells what this element is in that it has the focus again. */
function tell(element: Element): void {
  const came = new FocusEvent('focusin', { bubbles: true })
  latest = came
  giving = true
  for (let around: Element | null = element; around; around = around.parentElement)
    told.get(around)?.(element, came)
  giving = false
}

/** Whatever it does, the page stays where it is. */
function withoutScrolling(element: Element, act: () => void): void {
  const boxes: { box: Element; scrollTop: number; scrollLeft: number }[] = []
  for (let box: Element | null = element; box; box = box.parentElement)
    boxes.push({ box, scrollTop: box.scrollTop, scrollLeft: box.scrollLeft })
  act()
  for (const { box, ...was } of boxes) Object.assign(box, was)
}

/**
 * The `ref` of a field whose choices show while the focus stays in it. When it leaves the page, the
 * next Tab goes on from there: the browser knows the place. But Chromium goes on from the last thing
 * scrolled to since, a choice that is gone as well. It is told again.
 */
export const keepPlace = (field: HTMLElement | null) => (): void => {
  if (!field || !holdsFocus(field)) return
  withoutScrolling(field, () => field.scrollIntoView?.({ behavior: 'instant', block: 'nearest' }))
}

/**
 * The `onFocus` around a field of React Aria, which has to know that it has the focus again: its list
 * opens as the reader types, and it puts a day right when they leave. The app still hears nothing.
 */
export function hearBack(e: React.FocusEvent): void {
  if (giving) e.stopPropagation()
  else
    told.set(e.currentTarget, (element, came) =>
      // React Aria scrolls to a day that gets the focus.
      withoutScrolling(element, () => element.dispatchEvent(came)),
    )
}

const hush = (e: Event): void => e.stopPropagation()

/** What had the focus takes it back, once React listens again. */
function giveBackTo(stop: Element): boolean {
  const page = stop.ownerDocument
  page.addEventListener('focusin', hush, true)
  const isTaken = giveFocus(stop)
  page.removeEventListener('focusin', hush, true)
  if (isTaken) tell(stop)
  return isTaken
}

/**
 * Once `place` is gone. Says whether something has the focus. `given` got it while React was changing
 * the page, and React hears nothing then.
 */
function settle(place: Element, given: Element | null): boolean {
  // Nothing took it, or not for long. In what is closed or hidden, a button keeps it for a moment.
  if (nothingHasIt(place) || holdsFocus(place))
    return wayBackFrom(place).some((stop) => giveBackTo(stop) || standIns.get(stop)?.())
  if (given && given === focusedNear(place)) tell(given)
  return true
}

/** What goes on a list that opens from a button. */
interface ListFocus {
  ref: (list: Element | null) => void
  restoreFocus: <T>(details: { defaultTarget: T | null }) => T | null
}

/**
 * For a list that opens from a button. Once it is closed, React Aria gives the focus back to this
 * button, but to nothing when the choice removed it, as "Delete" does in the menu of a row. The browser
 * no longer knows where that was: what is still open around, like a drawer, takes it.
 */
export function useListFocus(): ListFocus {
  const last = React.useRef<Element | null>(null)
  return {
    // The same one at each render: with another one, React Aria would start again.
    ref: React.useCallback((list) => {
      if (!list) return
      last.current = list
      noteOpener(list)
    }, []),
    restoreFocus: ({ defaultTarget }) => {
      if (!defaultTarget && last.current) settle(last.current, null)
      return defaultTarget
    },
  }
}

/** The last time that the focus came inside: in what, on what, and the event until it left. */
interface Visit {
  place: Element
  last: Element
  came: Event | null
}

/** Whether it is still there. React does not hear all of its moves: better look at where it is. */
function isThere({ place, last, came }: Visit): boolean {
  // Nothing has it once React took the place out of the page, or the button that was pressed.
  if (nothingHasIt(place)) return isInside(came)
  // A list opened from inside is elsewhere in the page.
  return holdsFocus(place) || focusedNear(place) === last
}

/**
 * For what can disappear while the focus is inside, like a Toast or a Drawer: gives the focus back
 * to where it was before. When the focus has already gone elsewhere, it stays there.
 */
export function useReturnFocus(active = true): FocusHandlers {
  const visit = React.useRef<Visit | null>(null)
  /** It disappears for good, and the focus with it. */
  const leaves = React.useRef(false)
  /** What is left to do once the page has changed. */
  const rest = React.useRef<(() => void) | null>(null)

  // First, and before a Dialog closes: the browser gives the focus back by itself then.
  React.useInsertionEffect(() => {
    if (!active) return
    leaves.current = false
    // A Dialog is the same element each time it opens, and nothing may have the focus this time.
    if (visit.current) waysBack.delete(visit.current.place)
    return () => {
      leaves.current = visit.current !== null && isThere(visit.current)
    }
  }, [active])

  // React plays the end of this one alone for what it hides, while something loads. Its strict mode
  // plays it for what appears, then the start again: nothing is left to do.
  React.useLayoutEffect(() => {
    if (!active) return
    rest.current = null
    return () => {
      const was = visit.current
      if (!was || !(leaves.current || isThere(was))) return
      if (leaves.current) {
        // At once, for what looks at the focus as it opens.
        leaving = wayBackFrom(was.place)
        giveFocus(leaving[0])
      }
      const given = focusedNear(was.place)
      rest.current = () => {
        if (settle(was.place, given)) rest.current = null
      }
      queueMicrotask(() => rest.current?.())
    }
  }, [active])

  // After a click, this comes first: a test that looks at the page right away finds the focus. Then
  // once more, when the list that was open in it is gone too.
  React.useEffect(() => {
    if (!active) return
    return () => {
      if (!leaves.current) return
      rest.current?.()
      queueMicrotask(() => {
        rest.current?.()
        leaving = undefined
      })
    }
  }, [active])

  return {
    onFocus: (e) => {
      const place = e.currentTarget
      const note = (last: Element, came: Event) => {
        visit.current = { place, last, came }
      }
      // A list opened from inside is elsewhere in the page: coming back from it is not coming in.
      if (e.relatedTarget !== visit.current?.last) noteWayBack(place, e.relatedTarget)
      note(e.target, noteFocus(e))
      told.set(place, note)
    },
    onBlur: (e) => {
      if (visit.current && hasLeft(e)) visit.current.came = null
    },
  }
}

/** An item of a list, once the focus came to it, or to something inside. */
interface Held {
  id: string
  item: Element
  came: Event
  /** The list, the last time that it was in it. */
  ids: string[]
}

/**
 * For what stays in the page when the item that has the focus leaves it: a tab that closes, a card
 * that goes to another column, where it is another element. Another item takes the focus.
 *
 * `next` gives it, from the id of this item and its place among `ids`. Once it is gone, this is the
 * place of the one that follows it, or of the last one: -1 when nothing is left. The page only scrolls
 * to an item that `isFollowed`, because the reader has just moved it.
 */
export function useKeptFocus(
  ids: string[],
  next: (id: string, place: number) => Element | null | undefined,
  isFollowed: (id: string) => boolean = () => false,
): (id: string) => FocusHandlers {
  const held = React.useRef<Held | null>(null)
  /** The same one, when it has just lost the focus. Most often, it is gone. */
  const lost = React.useRef<Held | null>(null)
  const shown = React.useRef({ ids, next, isFollowed })

  const look = () => {
    const was = held.current
    if (!was || was === lost.current || !isInside(was.came) || !nothingHasIt(was.item)) return
    lost.current = was
    leaving = [...(leaving ?? []), was.item]
  }
  const give = () => {
    // Unless something opened meanwhile.
    if (lost.current && nothingHasIt(lost.current.item)) standIns.get(lost.current.item)?.()
  }

  // As soon as the item is gone, for a question that opens at the same time.
  React.useInsertionEffect(look)
  // Before the effects of the app.
  React.useLayoutEffect(() => {
    // React does not promise that the page has changed before the effect above.
    look()
    shown.current = { ids, next, isFollowed }
    if (held.current && ids.includes(held.current.id)) held.current.ids = ids
    give()
  })
  // Once more, when the menu of the item is gone too.
  React.useEffect(() => {
    const was = lost.current
    if (!was) return
    give()
    lost.current = null
    leaving = undefined
    // What is still there can leave later: it only changed place, and React gave it the focus again, or
    // its button is off while the app saves.
    if (held.current === was && !was.item.isConnected) held.current = null
  })

  return (id) => ({
    onFocus: (e) => {
      const item = e.currentTarget
      const now: Held = { id, item, came: noteFocus(e), ids }
      held.current = now
      told.set(item, (_element, came) => {
        now.came = came
        held.current = now
      })
      // Kept for later too: the item can leave once the reader has answered a question about it.
      standIns.set(item, () => {
        const { current: list } = shown
        // This item, or the first one that followed it and is still there.
        const place = now.ids
          .slice(now.ids.indexOf(id))
          .map((each) => list.ids.indexOf(each))
          .find((at) => at >= 0)
        return giveFocus(list.next(id, place ?? list.ids.length - 1), list.isFollowed(id))
      })
    },
    // Not called when the item leaves the page: React hears nothing then.
    onBlur: (e) => {
      if (hasLeft(e)) held.current = null
    },
  })
}

import * as React from 'react'

import { giveFocus } from './focus'
import { opensElsewhere } from './navigate'

/** The address of a part of the page, from the id of its title. A `Prose` can give another one. */
export const SectionContext: React.Context<(id: string) => string> = React.createContext(
  (id: string) => `#${id}`,
)

/** Moves the reader, eyes and keyboard, to a title. The link they pressed may be gone by then. */
function goTo(title: HTMLElement | null): void {
  if (!title) return
  // Not a control: Tab does not stop there, and goes on from there.
  if (!title.hasAttribute('tabindex')) title.tabIndex = -1
  giveFocus(title)
  title.scrollIntoView?.()
}

/**
 * What goes on a link to a part of the page. The browser goes there by itself, but not on a second
 * click, nor when a router keeps its own addresses after the `#`.
 */
export function useSectionLink(): (
  id: string,
  onFollow?: () => void,
) => { href: string; onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void } {
  const hrefOf = React.useContext(SectionContext)
  return (id, onFollow) => ({
    href: hrefOf(id),
    onClick: (e) => {
      if (opensElsewhere(e)) return
      goTo(document.getElementById(id))
      onFollow?.()
    },
  })
}

/** What scrolls around an element: a box of the app, or the page. */
function scrollerOf(element: Element): Element {
  const { documentElement: page, body } = document
  // An `overflow` on `<body>` is the one of the page, unless `<html>` has its own: it scrolls nothing.
  const last = getComputedStyle(page).overflowY === 'visible' ? body : page
  for (let box = element.parentElement; box && box !== last; box = box.parentElement)
    if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))
      return box
  return page
}

/**
 * Where a title has to be for its part to be the one being read: near the top of what is shown. The end
 * of a page never gets there: as it comes, the line goes down to meet it.
 */
function lineIn(scroller: Element): number {
  const { scrollTop, scrollHeight, clientHeight } = scroller
  const top = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top
  const first = Math.min(200, clientHeight / 4)
  const course = Math.min(scrollHeight - clientHeight, clientHeight - first)
  const left = scrollHeight - clientHeight - scrollTop
  const end = course > 0 ? Math.max(0, 1 - left / course) : 0
  return top + first + (clientHeight - first) * end
}

const topOf = (id: string) => document.getElementById(id)?.getBoundingClientRect().top

/** A smooth scroll moves at each frame. After this long without a move, in milliseconds, it is over. */
const PAUSE = 150

/** The part that the reader asked for. */
interface Asked {
  id: string
  /** Where its title is. Near the end of the page, it does not stop at the top. */
  top: number | undefined
  /** Until then, the page can still be on its way there by itself. */
  until: number
}

/**
 * The part of the page being read, by the id of its title, or nothing before the first one. `follow`
 * says that the reader asked for one: it stays the current one until they scroll.
 */
export function useCurrentSection(
  ids: string[],
): [current: string | undefined, follow: (id: string) => void] {
  const [current, setCurrent] = React.useState<string>()
  const asked = React.useRef<Asked>(null)
  const list = ids.join(' ')

  React.useEffect(() => {
    /** Whether the page is still where the reader asked to go, or on its way there. */
    const isThere = ({ id, top: before = Infinity, until }: Asked) => {
      const top = topOf(id)
      if (top === undefined) return false
      const now = Date.now()
      if (now < until) asked.current = { id, top, until: now + PAUSE }
      return now < until || Math.abs(top - before) < 2
    }
    const read = () => {
      if (asked.current && isThere(asked.current)) {
        setCurrent(asked.current.id)
        return
      }
      asked.current = null
      const titles = list.split(' ').flatMap((name) => document.getElementById(name) ?? [])
      const line = titles[0] ? lineIn(scrollerOf(titles[0])) : 0
      setCurrent(titles.findLast((title) => title.getBoundingClientRect().top <= line)?.id)
    }
    let frame = 0
    const readSoon = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(read)
    }
    read()
    // On the way down to its target: the page may not be what scrolls.
    document.addEventListener('scroll', readSoon, { capture: true, passive: true })
    window.addEventListener('resize', readSoon)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('scroll', readSoon, { capture: true })
      window.removeEventListener('resize', readSoon)
    }
  }, [list])

  const follow = (id: string) => {
    const title = document.getElementById(id)
    // An app can ask for smooth scrolls: this one has only started.
    const smooth = title && getComputedStyle(scrollerOf(title)).scrollBehavior === 'smooth'
    asked.current = { id, top: topOf(id), until: smooth ? Date.now() + PAUSE : 0 }
    setCurrent(id)
  }
  return [current, follow]
}

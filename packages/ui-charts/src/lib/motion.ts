import * as React from 'react'

/** How long a value takes to go to the next one, in milliseconds. */
export const MOVE = 620
/** From the first bar that leaves to the last one. */
export const STAGGER = 220
/** How long a line takes to be drawn. */
export const DRAW = 1100

/** Whether nobody can say what is in sight: on a server, and in the tests of an app. */
const cannotWatch = () => typeof IntersectionObserver === 'undefined'

/** Whether nothing moves: the reader asked for it, or there is no screen to look at. */
export const isCalm = (): boolean =>
  cannotWatch() || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fast at first, then it settles. It never goes past its place. */
const settle = (share: number) => 1 - (1 - Math.min(1, Math.max(0, share))) ** 4

interface Moving {
  /** Where the numbers start, the first time. By default, they are there at once. */
  start?: number[]
  /** Where a number that was not there comes from. By default, its own place. */
  born?: number
  ms?: number
  /** What the last number waits for, after the first one. */
  stagger?: number
  /** Nothing moves. */
  still?: boolean
  /** When this changes, the numbers are about something else: they are there at once. */
  about?: string
}

/**
 * Numbers on their way to other ones: a bar that grows, an axis that changes. Changed on the way, they
 * turn, and start again from where they are.
 */
export function useMoving(to: number[], moving: Moving = {}): number[] {
  const { start, born, ms = MOVE, stagger = 0, still = false, about = '' } = moving
  const [shown, setShown] = React.useState(start ?? to)
  const now = React.useRef(shown)
  const subject = React.useRef(about)
  const key = to.join()

  const place = (values: number[]) => {
    now.current = values
    setShown(values)
  }
  /** `goal`: the new numbers, `key`. The effect that calls it is there for them. */
  const go = React.useEffectEvent((goal: string, stop: boolean, topic: string) => {
    const ways = to.map((value, i) => {
      const last = now.current[i]
      const from = last !== undefined && Number.isFinite(last) ? last : (born ?? value)
      return { from, to: value, wait: to.length > 1 ? (i / (to.length - 1)) * stagger : 0 }
    })
    const other = subject.current !== topic
    subject.current = topic
    const there = ways.map(({ from }) => from)
    if (there.length === now.current.length && there.join() === goal) return undefined
    if (stop || other || isCalm()) {
      place(to)
      return undefined
    }
    const begin = performance.now()
    let frame = 0
    const step = (time: number) => {
      const gone = Math.max(0, time - begin)
      place(
        ways.map((way) => {
          const share = (gone - way.wait) / ms
          // Its very number at the end: a date that is a hair late would lose its mark.
          return share >= 1 ? way.to : way.from + (way.to - way.from) * settle(share)
        }),
      )
      if (gone < ms + stagger) frame = requestAnimationFrame(step)
    }
    // Before the first picture: the marks that were added are already where they start.
    place(there)
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  })
  React.useLayoutEffect(() => go(key, still, about), [key, still, about])

  return shown.length === to.length ? shown : to.map((value, i) => shown[i] ?? born ?? value)
}

const never = () => () => {}

/** Whether a chart was in sight once: it is drawn as the reader gets to it, not before. */
export function useSeen(box: Element | null): boolean {
  const [seen, setSeen] = React.useState(false)
  // The tests of an app run without this observer: the chart is there at once.
  const blind = React.useSyncExternalStore(never, cannotWatch, () => false)
  React.useEffect(() => {
    if (!box || seen || blind) return
    const watch = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true),
      // A chart can be taller than what is left of a phone.
      { threshold: 0.15 },
    )
    watch.observe(box)
    return () => watch.disconnect()
  }, [box, seen, blind])
  return seen || blind
}

interface Size {
  width: number
  height: number
}

/** The room that a chart has, in pixels. Nothing on a server, and until it is on the page. */
export function useSize(box: Element | null): Size {
  const [size, setSize] = React.useState<Size>({ width: 0, height: 0 })
  React.useLayoutEffect(() => {
    if (!box) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = box
      setSize((last) => (last.width === width && last.height === height ? last : { width, height }))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(measure)
    watch.observe(box)
    return () => watch.disconnect()
  }, [box])
  return size
}

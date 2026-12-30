import { vi } from 'vitest'

/*
 * What jsdom does not do: lay a page out, and play an animation. Here, a test says when each one ends.
 */

type Frames = Record<string, unknown> | Record<string, unknown>[]

/** One animation, or one transition, as the browser gives it. */
export class Played {
  element: Element
  frames: Frames
  options: KeyframeAnimationOptions
  currentTime = 0
  playState: AnimationPlayState = 'running'
  /** Half way. */
  effect = { getComputedTiming: () => ({ progress: 0.5 }) }
  finished: Promise<unknown>
  private end?: { resolve: (value: unknown) => void; reject: (why: Error) => void }

  constructor(element: Element, frames: Frames = {}, options: KeyframeAnimationOptions = {}) {
    this.element = element
    this.frames = frames
    this.options = options
    this.finished = new Promise((resolve, reject) => {
      this.end = { resolve, reject }
    })
    // As in a browser, where nobody has to look at it.
    this.finished.catch(() => {})
  }

  finish(): void {
    this.playState = 'finished'
    this.end?.resolve(this)
  }

  cancel(): void {
    if (this.playState !== 'running') return
    this.playState = 'idle'
    this.end?.reject(new DOMException('', 'AbortError'))
  }
}

/** All that was asked for, in order. */
export const played: Played[] = []
export const running = (): Played[] => played.filter(({ playState }) => playState === 'running')

/** Whether the reader asked for less motion. */
export const reader = { isCalm: false }

/** Lets every one of them end, and what waits for it be done. */
export async function finish(): Promise<void> {
  for (const one of running()) one.finish()
  await settle()
}
export const settle = (): Promise<void> => new Promise((done) => setTimeout(done))

/** How tall a row or a card is, and how wide a column. */
export const HEIGHT = 40
export const WIDTH = 200

const isGhost = (element: Element) => element.hasAttribute('data-ih-ghost')
const inFlow = (element: Element) =>
  [...(element.parentElement?.children ?? [])].filter((one) => !isGhost(one)).indexOf(element)

export function install(): void {
  vi.stubGlobal('CSSTransition', Played)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  )
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') && reader.isCalm,
    addEventListener() {},
    removeEventListener() {},
  }))
  Object.assign(Element.prototype, {
    animate(this: Element, frames: Frames, options: KeyframeAnimationOptions | number) {
      const given = typeof options === 'number' ? { duration: options } : options
      const one = new Played(this, frames, given)
      played.push(one)
      return one
    },
    // The transition that `styles.css` gives to what leaves.
    getAnimations(this: Element) {
      if (this.hasAttribute('data-ih-leaving') && !played.some(({ element }) => element === this))
        played.push(new Played(this))
      return running().filter(({ element }) => element === this)
    },
    showPopover() {},
  })
  const sizes: Record<string, (this: HTMLElement) => number> = {
    offsetHeight() {
      return HEIGHT
    },
    offsetWidth() {
      return WIDTH
    },
    offsetTop() {
      return this.matches('.ih-row, .ih-card-place, .ih-sort__row, .ih-row-place')
        ? inFlow(this) * HEIGHT
        : 0
    },
    offsetLeft() {
      return this.matches('.ih-board__col') ? inFlow(this) * WIDTH : 0
    },
  }
  for (const [name, get] of Object.entries(sizes))
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get })
  Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
    configurable: true,
    get(this: HTMLElement) {
      return this.parentElement
    },
  })
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    // One after the other, in the order of the page: no two buttons are at the same place.
    const rank = [...document.querySelectorAll('button')].findIndex((one) => one === this)
    return new DOMRect(Math.max(rank, 0) * WIDTH, 0, WIDTH, HEIGHT)
  }
}

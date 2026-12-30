import { act } from '@testing-library/react'
import { vi } from 'vitest'

/* What jsdom does not do: lay a page out, play an animation, and say what is in sight. */

/** Gives every chart this room, as a phone or a window would. */
export function layOut(width = 400, height = 220): void {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(height)
}

interface Playing {
  /** Lets this much time pass, picture by picture. */
  pass: (ms: number) => void
  /** Brings every chart in sight, or out of it. */
  scroll: (inSight: boolean) => void
}

/** A browser for a reader who likes motion, or who asked for less of it. */
export function play({ less = false }: { less?: boolean } = {}): Playing {
  let now = 1000
  let frames = new Map<number, FrameRequestCallback>()
  let last = 0
  vi.stubGlobal('matchMedia', () => ({ matches: less }))
  vi.spyOn(performance, 'now').mockImplementation(() => now)
  vi.stubGlobal('requestAnimationFrame', (step: FrameRequestCallback) => {
    last += 1
    frames.set(last, step)
    return last
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))

  const watched = new Set<(entries: { isIntersecting: boolean }[]) => void>()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      heard: (entries: { isIntersecting: boolean }[]) => void
      constructor(heard: (entries: { isIntersecting: boolean }[]) => void) {
        this.heard = heard
      }
      observe() {
        watched.add(this.heard)
      }
      disconnect() {
        watched.delete(this.heard)
      }
    },
  )
  return {
    pass: (ms) => {
      for (let gone = 0; gone < ms; gone += 16)
        act(() => {
          now += 16
          const due = frames
          frames = new Map()
          for (const step of due.values()) step(now)
        })
    },
    scroll: (isIntersecting) =>
      act(() => {
        for (const heard of watched) heard([{ isIntersecting }])
      }),
  }
}

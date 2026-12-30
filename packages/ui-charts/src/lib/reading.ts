import { clamp } from '@industrieh/ui-react/kit'
import * as React from 'react'

export interface Reading {
  /** The place being read, or nothing. */
  at: number | null
  /** How far down the finger is on the plot. A mouse hides nothing. */
  finger: number | null
  read: (place: number | null) => void
  /** For the plot: a finger or a mouse goes along it. */
  pointer: Pick<
    React.DOMAttributes<HTMLElement>,
    'onPointerDown' | 'onPointerMove' | 'onPointerLeave' | 'onPointerCancel'
  >
}

/**
 * What a reader looks at on a chart. The finger only goes sideways: up and down, the page scrolls, and
 * nothing is read any more. Lifted, it leaves what it read in sight, until something else is touched.
 */
export function useReading(
  box: HTMLElement | null,
  count: number,
  placeAt: (x: number, y: number) => number,
): Reading {
  const [at, setAt] = React.useState<number | null>(null)
  const [finger, setFinger] = React.useState<number | null>(null)

  const read = (place: number | null) => {
    setAt(place)
    setFinger(null)
  }
  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const frame = event.currentTarget.getBoundingClientRect()
    const y = event.clientY - frame.top
    setAt(clamp(placeAt(event.clientX - frame.left, y), 0, count - 1))
    setFinger(event.pointerType === 'mouse' ? null : y)
  }

  const touched = finger !== null
  const letGo = React.useEffectEvent(() => read(null))
  React.useEffect(() => {
    if (!box || !touched) return
    const page = box.ownerDocument
    const elsewhere = (event: PointerEvent) => {
      if (!box.contains(event.target as Node)) letGo()
    }
    page.addEventListener('pointerdown', elsewhere)
    return () => page.removeEventListener('pointerdown', elsewhere)
  }, [box, touched])

  return {
    // The data can become shorter while it is read.
    at: at === null || count === 0 ? null : Math.min(at, count - 1),
    finger,
    read,
    pointer: {
      onPointerDown: follow,
      onPointerMove: (event) => {
        if (event.pointerType === 'mouse' || event.buttons > 0) follow(event)
      },
      onPointerLeave: (event) => {
        if (event.pointerType === 'mouse') read(null)
      },
      onPointerCancel: () => read(null),
    },
  }
}

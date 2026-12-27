import * as React from 'react'

import { cx } from '../lib/cx'
import { line, onCircle, type Point, short } from '../lib/geometry'

/** A horizon drawn for one width of screen. Lengths are in the units of the drawing. */
export interface HorizonShape {
  /** Which of the two drawings: the style shows one, from the room there is. */
  className: 'ih-horizon__wide' | 'ih-horizon__narrow'
  width: number
  height: number
  /** The land is the top of a very large circle. */
  radius: number
  /** From the top of the drawing to the highest point of the land. */
  sky: number
  /** From the middle to the last value, in degrees. */
  spread: number
  /** From the line of the horizon to the foot of a ray. */
  foot: number
  /** The longest ray. */
  reach: number
  /** From the line of the horizon down to the labels. */
  labelDepth: number
}

/** Puts things on a horizon that holds `count` values side by side. */
export interface Placed {
  /** Where a value stands, this far above the line of the horizon. */
  at: (index: number, above: number) => Point
  /** The same point, for an element laid over the drawing. */
  style: (point: Point) => React.CSSProperties
}

export function place({ width, height, radius, sky, spread }: HorizonShape, count: number): Placed {
  const center = { x: width / 2, y: sky + radius }
  return {
    at: (index, above) => {
      // From -1 for the first value to 1 for the last. A value alone stands in the middle.
      const side = count > 1 ? (index / (count - 1)) * 2 - 1 : 0
      return onCircle(center, radius + above, side * spread)
    },
    style: ({ x, y }) =>
      ({
        left: `${short((x / width) * 100)}%`,
        '--ih-y': `${short((y / height) * 100)}%`,
      }) as React.CSSProperties,
  }
}

/** What the longest ray stands for: the highest value, or 1 when none is above zero. */
export const highestOf = (values: number[]): number => Math.max(0, ...values) || 1

/** Internal: the land under the values of a Horizon or a Timeline, and its line. */
export function Land({ width, height, radius, sky }: HorizonShape): React.JSX.Element {
  // Where the circle leaves the drawing, on both sides.
  const edge = short(sky + radius - Math.sqrt(radius ** 2 - (width / 2) ** 2))
  const curve = `A${radius} ${radius} 0 0 1 ${width} ${edge}`
  return (
    <>
      <path className="ih-horizon__land" d={`M0 ${height}V${edge}${curve}V${height}Z`} />
      <path className="ih-horizon__line" d={`M0 ${edge}${curve}`} />
    </>
  )
}

/** The room between the end of a ray and the words above it. */
const ABOVE_TIP = 14

interface CaptionProps {
  /** The end of the ray. */
  tip: Point
  shape: HorizonShape
  children: React.ReactNode
}

/** Internal: the words above the lit value. Screen readers have them from elsewhere. */
export function Caption({ tip, shape, children }: CaptionProps): React.JSX.Element {
  const position = {
    '--ih-x': `${short((tip.x / shape.width) * 100)}cqi`,
    top: `${short(((tip.y - ABOVE_TIP) / shape.height) * 100)}%`,
  } as React.CSSProperties
  return (
    <span aria-hidden className="ih-horizon__value" style={position}>
      <span className="ih-caption">{children}</span>
    </span>
  )
}

interface TipProps {
  at: Point
  radius: number
  lit?: boolean
}

/** Internal: the dot of a value, at the end of its ray or alone. */
export function Tip({ at, radius, lit }: TipProps): React.JSX.Element {
  return (
    <circle
      className={cx('ih-horizon__tip', lit && 'ih-horizon__tip--on')}
      cx={short(at.x)}
      cy={short(at.y)}
      r={radius}
    />
  )
}

interface RayProps {
  from: Point
  to: Point
  /** The radius of the dot, when it is not lit. */
  tip: number
  lit: boolean
}

/** Internal: a value standing on the horizon, a ray and its dot. The dot of the lit one is larger. */
export function Ray({ from, to, tip, lit }: RayProps): React.JSX.Element {
  return (
    <>
      <path className={cx('ih-horizon__ray', lit && 'ih-horizon__ray--on')} d={line(from, to)} />
      <Tip at={to} radius={lit ? 5.5 : tip} lit={lit} />
    </>
  )
}

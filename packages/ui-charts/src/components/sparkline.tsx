import { cx, useFormat, useLabels } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { smooth } from '../core/path'
import { boundsOf, scale } from '../core/scale'
import { DRAW, useMoving, useSeen } from '../lib/motion'

export interface SparklineProps {
  /** What it shows, for screen readers, which also get the first number and the last one. */
  label: string
  /** The numbers, the oldest first. Two at least. */
  values: number[]
  /** After the two numbers that screen readers get: "%", "km". */
  unit?: string
  /** The state it stands for. By default, the accent of the app. */
  tone?: 'ok' | 'warn' | 'danger'
  /** Without any motion, even for a reader who likes it. */
  still?: boolean
}

const WIDTH = 104
const HEIGHT = 32
/** Around the last dot, and its ring. */
const EDGE = 5

/** Where a number comes from, in the space of a word: next to it, or on a row of a list. */
export function Sparkline({
  label,
  values,
  unit = '',
  tone,
  still = false,
}: SparklineProps): React.JSX.Element | null {
  const { withUnit } = useFormat()
  const words = useLabels()
  const [box, setBox] = React.useState<Element | null>(null)
  const seen = useSeen(box)
  const clip = React.useId()
  const [drawn = 0] = useMoving([seen ? 1 : 0], { start: [0], ms: DRAW, still })
  const shown = useMoving(values, { still, about: String(values.length) })
  const [low = 0, high = 1] = useMoving(boundsOf(values), { still })

  const [first, last] = [values[0], values.at(-1)]
  if (first === undefined || last === undefined || values.length < 2) return null
  const x = scale([0, values.length - 1], [2, WIDTH - EDGE])
  const y = scale([low, high], [HEIGHT - EDGE, EDGE])
  const spots = shown.map((value, i) => ({ x: x(i), y: y(value) }))
  const end = spots.at(-1)
  return (
    <svg
      ref={setBox}
      className={cx('ih-sparkline', `ih-paint--${tone ?? 'accent'}`)}
      width={WIDTH}
      height={HEIGHT}
      role="img"
      aria-label={`${label}, ${words.from} ${withUnit(first, unit)} ${words.to} ${withUnit(last, unit)}`}
    >
      <defs>
        <clipPath id={clip}>
          <rect x={-16} y={-16} width={16 + (WIDTH + 16) * drawn} height={HEIGHT + 32} />
        </clipPath>
      </defs>
      <path className="ih-chart__line" clipPath={`url(#${clip})`} d={smooth(spots)} />
      {drawn > 0.95 && <circle className="ih-chart__dot" cx={end?.x} cy={end?.y} r={3.5} />}
    </svg>
  )
}

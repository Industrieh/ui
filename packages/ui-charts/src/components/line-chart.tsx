import * as React from 'react'

import { readDates } from '../core/time'
import { type ChartSeries, type ChartTarget, placesOf } from '../lib/series'
import { Lines } from './lines'

export interface LineChartProps {
  /** What the chart shows, for screen readers. */
  label: string
  /** One line, or up to five to compare. A `null` in `values` leaves a hole in the line. */
  series: ChartSeries[]
  /**
   * When each value was taken, the oldest first: "2026-12-31", or "2026-12-31T14:00" with an hour. The
   * axis is then one of time, and two values far apart are drawn far apart.
   */
  dates?: string[]
  /** The name of each place, when it is not a date. */
  labels?: string[]
  /** After each number: "%", "km". */
  unit?: string
  /** A light color under the first line. */
  area?: boolean
  /** Straight from one value to the next. By default, the line is smooth, and never passes a value. */
  straight?: boolean
  /** The axis goes as close to the values as it can. By default, it starts at zero. */
  fit?: boolean
  /** The first place in sight. Changed, the chart glides there: a period, a zoom. */
  from?: number
  /** The last place in sight. By default, the last value. */
  to?: number
  /** Where the axis ends: 100 for a share. By default, a round number above the highest value. */
  max?: number
  /** A value to compare with, as a dashed line. */
  target?: ChartTarget
  /** What is written under the numbers that are read, from their place. By default, the date. */
  caption?: (place: number) => string
  /** How tall it is: 140, 220 or 300px. */
  size?: 'small' | 'medium' | 'large'
  /** Without the numbers on top: they are only in the bubble. The names of several series stay. */
  hideTop?: boolean
  /** Without any motion, even for a reader who likes it. */
  still?: boolean
}

/** Values that follow each other: over time, along a distance. It draws thousands of them. */
export function LineChart({
  label,
  series,
  dates,
  labels,
  unit = '',
  area = false,
  straight = false,
  fit = false,
  from = 0,
  to = Infinity,
  max,
  target,
  caption,
  size = 'medium',
  hideTop = false,
  still = false,
}: LineChartProps): React.JSX.Element | null {
  const time = React.useMemo(() => (dates ? readDates(dates) : undefined), [dates])
  const count = Math.min(placesOf(series), time?.times.length ?? Infinity)
  if (count === 0) return null

  // What the app asks for can be out of the values, or the wrong way round.
  const end = Math.max(0, Math.min(count - 1, Math.floor(to)))
  const start = Math.max(0, Math.min(end, Math.ceil(from)))
  const look = { unit, area, straight, fit, max, target, size, hideTop, still }
  return <Lines {...{ label, series, time, labels, caption, count, start, end }} {...look} />
}

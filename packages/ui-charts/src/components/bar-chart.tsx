import * as React from 'react'

import { type ChartSeries, type ChartTarget, placesOf } from '../lib/series'
import { BarColumns } from './bar-columns'
import { BarRows } from './bar-rows'

export interface BarChartProps {
  /** What the chart shows, for screen readers. */
  label: string
  /** The name of each place, below its bars. */
  labels: string[]
  /** One list of numbers, or up to five to compare. */
  series: ChartSeries[]
  /** After each number: "%", "km". */
  unit?: string
  /** Bars lying down, one below the other, each with its number: for long names. */
  horizontal?: boolean
  /** The bars of a place on top of each other: the parts of a whole. */
  stacked?: boolean
  /**
   * The bars thin out into a curve, and back: for numbers that only go down, like the chance to get at
   * least so many. With one series, and not `horizontal`.
   */
  curve?: boolean
  /** The place that is read while nobody asks for another one. By default, the highest. */
  highlight?: number
  /** Where the axis ends: 100 for a share. By default, a round number above the highest value. */
  max?: number
  /** A value to compare with, as a dashed line. Not with `horizontal`. */
  target?: ChartTarget
  /** What is written under the number that is read, from its place. By default, its name in `labels`. */
  caption?: (place: number) => string
  /** How tall it is: 140, 220 or 300px. A `horizontal` one is as tall as its bars. */
  size?: 'small' | 'medium' | 'large'
  /** Without the numbers on top: they are only in the bubble. The names of several series stay. */
  hideTop?: boolean
  /** Without any motion, even for a reader who likes it. */
  still?: boolean
}

/** Numbers to compare, one bar each. */
export function BarChart({
  label,
  labels,
  series,
  unit = '',
  horizontal = false,
  stacked = false,
  curve = false,
  highlight,
  max,
  target,
  caption,
  size = 'medium',
  hideTop = false,
  still = false,
}: BarChartProps): React.JSX.Element | null {
  const count = Math.min(labels.length, placesOf(series))
  if (count === 0) return null
  const shared = { label, labels, series, unit, stacked, highlight, max, still, count }
  if (horizontal) return <BarRows {...shared} />
  const own = { target, caption, size, hideTop }
  return <BarColumns {...shared} {...own} curve={curve && series.length === 1} />
}

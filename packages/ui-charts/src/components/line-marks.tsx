/** Internal: what is written below a LineChart. */
import type { useFormat } from '@industrieh/ui-react/kit'
import * as React from 'react'

import type { Span } from '../core/scale'
import { timeTicks, type TimeUnit } from '../core/time'
import { roomOf } from './frame'

interface Mark {
  /** Its position: a moment, or a place. */
  at: number
  text: string
}

type Moment = ReturnType<typeof useFormat>['moment']

/** How a mark of the axis is written, from what two of them are apart. */
const PARTS: Record<TimeUnit, Intl.DateTimeFormatOptions> = {
  minute: { hour: '2-digit', minute: '2-digit' },
  hour: { hour: '2-digit', minute: '2-digit' },
  day: { day: 'numeric', month: 'short' },
  month: { month: 'short' },
  year: { year: 'numeric' },
}

/** The dates of an axis, as many as there is room for. */
export function marksOfTime(span: Span, width: number, utc: boolean, moment: Moment): Mark[] {
  const { unit, ticks } = timeTicks(span, width, utc)
  const yearOf = (tick: number) => moment(tick, PARTS.year, utc)
  const severalYears = yearOf(span[0]) !== yearOf(span[1])
  return ticks.map((at) => {
    const date = new Date(at)
    const january = (utc ? date.getUTCMonth() : date.getMonth()) === 0
    const midnight = (utc ? date.getUTCHours() : date.getHours()) === 0
    // The first month of a year says which one it is, and midnight the day that starts.
    if (unit === 'month' && january && severalYears) return { at, text: yearOf(at) }
    if (unit === 'hour' && midnight) return { at, text: moment(at, PARTS.day, utc) }
    return { at, text: moment(at, PARTS[unit], utc) }
  })
}

/** The names of an axis, as many as there is room for. */
export function marksOfNames(
  labels: string[] | undefined,
  start: number,
  end: number,
  width: number,
): Mark[] {
  if (!labels) return []
  const shown = labels.slice(start, end + 1)
  const most = Math.max(1, Math.floor(width / (roomOf(shown) + 16)))
  const every = Math.max(1, Math.ceil(shown.length / most))
  return shown.flatMap((text, i) => (i % every === 0 ? [{ at: start + i, text }] : []))
}

interface MarksProps {
  marks: Mark[]
  x: (position: number) => number
  y: number
  left: number
  right: number
}

/** The names below the plot. One at an edge stays inside. */
export function Marks({ marks, x, y, left, right }: MarksProps): React.JSX.Element {
  return (
    <g className="ih-chart__names">
      {marks.map(({ at, text }) => {
        const place = x(at)
        if (place < left - 1 || place > right + 1) return null
        const half = roomOf([text]) / 2
        return (
          <text
            key={at}
            x={Math.max(left - 8 + half, Math.min(right - half, place))}
            y={y}
            textAnchor="middle"
          >
            {text}
          </text>
        )
      })}
    </g>
  )
}

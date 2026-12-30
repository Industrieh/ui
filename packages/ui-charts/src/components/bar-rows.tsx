import { cx, useFormat, useLabels } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { highestOf, type LaidBar, layBars, reachOf } from '../core/bars'
import { axisOf, boundsOf } from '../core/scale'
import { useGrowing } from '../lib/growing'
import { useMoving, useSeen } from '../lib/motion'
import { type ChartSeries, markOf, paintOf } from '../lib/series'
import { Legend, namesOf } from './frame'

interface BarRowsProps {
  label: string
  labels: string[]
  series: ChartSeries[]
  unit: string
  stacked: boolean
  highlight: number | undefined
  max: number | undefined
  still: boolean
  count: number
}

/**
 * Internal: the bars of a BarChart that lie down. A list, whose numbers are all written: there is
 * nothing to look for with a finger, and it needs no axis.
 */
export function BarRows(props: BarRowsProps): React.JSX.Element {
  const { label, labels, series, unit, stacked, highlight, max, still, count } = props
  const { withUnit } = useFormat()
  const { noValue } = useLabels()
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  const seen = useSeen(box)

  const lists = series.map(({ values }) => values)
  const { values, wanted } = useGrowing({ lists, count, seen, still })
  // Each number is written: the longest bar takes all the room, unless there is a `max`.
  const reach = boundsOf([0, ...reachOf(lists, count, stacked)])
  const ends = max === undefined ? reach : axisOf(reach, { max }).span
  const [low = 0, high = 1] = useMoving(ends, { still })
  const share = (value: number) => (high > low ? ((value - low) / (high - low)) * 100 : 0)

  const alone = series.length === 1
  const on = highlight ?? highestOf(lists, count)
  const paints = series.map((one, i) => paintOf(one, i, series.length))
  const bars = layBars({ values, wanted, count, stacked })

  /** A bar, between two shares of its row. */
  const draw = ({ one, place, from, to, last }: LaidBar) => (
    <span
      key={`bar ${one}`}
      className={cx(
        'ih-chart__lying',
        last && 'ih-chart__lying--end',
        alone && place !== on ? 'ih-paint--rest' : markOf(paints[one] ?? 'muted'),
      )}
      style={{
        left: `${share(Math.min(from, to))}%`,
        width: `${share(Math.max(from, to)) - share(Math.min(from, to))}%`,
      }}
    />
  )
  const textOf = (one: number, place: number) => {
    const value = lists[one]?.[place]
    return typeof value === 'number' ? withUnit(value, unit) : noValue
  }
  /** Its number, after the name of its series for a screen reader. */
  const write = ({ one, place, from, to }: LaidBar) => (
    <b
      key={`number ${one}`}
      style={stacked ? undefined : { left: `${share(Math.max(from, to))}%` }}
    >
      {!alone && <span className="ih-hidden">{series[one]?.name} </span>}
      {textOf(one, place)}
    </b>
  )
  // The room for the longest number, after the longest bar.
  const letters = Math.max(...bars.map(({ one, place }) => textOf(one, place).length))
  return (
    <div className="ih-chart" ref={setBox}>
      {!alone && <Legend rows={namesOf(series, paints)} />}
      <ul
        role="list"
        className="ih-chart__rows"
        aria-label={label}
        style={{ '--ih-letters': letters } as React.CSSProperties}
      >
        {labels.slice(0, count).map((name, place) => {
          const own = bars.filter((bar) => bar.place === place)
          return (
            <li key={place}>
              <span>{name}</span>
              {stacked ? (
                <span className="ih-chart__pile">
                  <span className="ih-chart__track">{own.map(draw)}</span>
                  {/* In the order of the legend. */}
                  <span className="ih-chart__parts">{own.map(write)}</span>
                </span>
              ) : (
                own.map((bar) => (
                  <span key={bar.one} className="ih-chart__track">
                    {draw(bar)}
                    {write(bar)}
                  </span>
                ))
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

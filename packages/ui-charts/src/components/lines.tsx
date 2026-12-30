/** Internal: the drawing of a LineChart. */
import { cx, useFormat } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { smooth, type Spot, straight as straightLine, under } from '../core/path'
import { type Axis, axisOf, boundsOf, scale, type Span } from '../core/scale'
import { placeBefore, placeNear, thin } from '../core/thin'
import type { readDates } from '../core/time'
import { DRAW, useMoving, useSeen, useSize } from '../lib/motion'
import { useReading } from '../lib/reading'
import { type ChartSeries, type ChartTarget, markOf, type Paint, paintOf } from '../lib/series'
import {
  BOTTOM,
  type ChartSize,
  Grid,
  Head,
  namesOf,
  Plot,
  roomOf,
  STEPS,
  TargetLine,
  TOP,
  useAxisText,
  useName,
  useTold,
} from './frame'
import { marksOfNames, marksOfTime, Marks } from './line-marks'

export interface LinesProps {
  label: string
  series: ChartSeries[]
  time: ReturnType<typeof readDates> | undefined
  labels: string[] | undefined
  caption: ((place: number) => string) | undefined
  /** How many places there are, then the first and the last one in sight. */
  count: number
  start: number
  end: number
  unit: string
  area: boolean
  straight: boolean
  fit: boolean
  max: number | undefined
  target: ChartTarget | undefined
  size: ChartSize
  hideTop: boolean
  still: boolean
}

/** Past this many values, a new list is drawn at once: too many of them would move. */
const MOST_MOVING = 1500

/** Below this many pixels for each value, a smooth line only looks blurred. */
const LEAST_SMOOTH = 3

/** Past this many places in sight, a line is thinner: it goes up and down in each pixel. */
const DENSE = 3000

export function Lines(props: LinesProps): React.JSX.Element {
  const { series, time, labels, count, start, end, unit, target, size, still } = props
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  const { width, height } = useSize(box)
  const seen = useSeen(box)

  const positionAt = (place: number) => time?.times[place] ?? place
  const axis = useAxis(props)
  const texts = useAxisText(unit)(axis)
  const [first = 0, last = 1, low = 0, high = 1] = useMoving(
    [positionAt(start), positionAt(end), ...axis.span],
    { still },
  )
  const [drawn = 0] = useMoving([seen ? 1 : 0], { start: [0], ms: DRAW, still })
  const valueAt = useValues(props)

  const left = Math.max(28, roomOf(texts) + 10)
  const base = height - BOTTOM
  // The first and the last dot are whole.
  const ends: Span = [left + 6, width - 8]
  const xOf = scale([first, last], ends)
  const x = (place: number) => xOf(positionAt(place))
  const y = scale([low, high], [base, TOP])

  const back = scale(ends, [first, last])
  const within = (place: number) => Math.max(start, Math.min(end, place))
  const asked = useReading(box, count, (px) => within(placeNear(positionAt, count, back(px))))
  const at = asked.at === null ? null : within(asked.at)
  const rest = lastValue(series, start, end)
  const on = at ?? rest

  const paints = series.map((one, i) => paintOf(one, i, series.length))
  const told = useTold(series, paints, unit, target)(on, useCaption(props)(on))
  const dots = series.flatMap((_, one) => {
    const value = valueAt(one, on)
    return value === null ? [] : [{ one, x: x(on), y: y(value) }]
  })

  // One place more on each side: the line goes on past the edge.
  const window: Span = [
    Math.max(0, placeBefore(positionAt, count, first)),
    Math.min(count - 1, placeBefore(positionAt, count, last) + 1),
  ]
  const spotAt = (one: number, place: number) => {
    const value = valueAt(one, place)
    return value === null ? null : { x: x(place), y: y(value) }
  }
  const columns = Math.max(1, Math.round(width - left))
  const pieces = series.map((_, one) =>
    cut(
      thin((place) => valueAt(one, place), ...window, columns).map((place) => spotAt(one, place)),
    ),
  )
  return (
    <div className="ih-chart">
      <Head told={told} hideTop={props.hideTop} names={namesOf(series, paints)} />
      <Plot
        setBox={setBox}
        size={size}
        width={width}
        height={height}
        label={useName(props.label, target, unit)}
        count={count}
        reading={{ ...asked, at }}
        rest={rest}
        told={told}
        spot={{ x: x(on), y: Math.min(base, ...dots.map((dot) => dot.y)) }}
      >
        <Grid ticks={axis.ticks} texts={texts} y={y} left={left} width={width} bottom={base} />
        <Drawn
          pieces={pieces}
          paints={paints}
          frame={{ left, base, width: Math.max(0, width - left) * drawn }}
          columns={columns}
          straight={props.straight}
          dense={window[1] - window[0] > DENSE}
          floor={props.area ? Math.max(TOP, Math.min(base, y(0))) : null}
        />
        <TargetLine target={target} y={y} left={left} width={width} />
        {at !== null && (
          <line className="ih-chart__cross" x1={x(at)} x2={x(at)} y1={TOP} y2={base} />
        )}
        {/* They come once the line is there. */}
        {drawn > 0.97 && <Dots dots={dots} paints={paints} />}
        <Names
          {...{ time, labels, start, end, left, width }}
          span={[first, last]}
          x={xOf}
          y={height - 6}
        />
      </Plot>
    </div>
  )
}

/** The axis of the values in sight. */
function useAxis({ series, start, end, size, fit, max, target }: LinesProps): Axis {
  const line = target?.value
  return React.useMemo(
    () =>
      axisOf(boundsOf(inSight(series, start, end, line)), {
        steps: STEPS[size],
        fit,
        ...(max !== undefined && { max }),
      }),
    [series, line, start, end, size, fit, max],
  )
}

/** Every value from one place to another, one at a time: there can be thousands. */
function* inSight(series: ChartSeries[], start: number, end: number, line: number | undefined) {
  yield line
  for (const { values } of series) for (let i = start; i <= end; i++) yield values[i]
}

/** The value of a series at a place, on its way to a new one. `null` where there is none. */
function useValues({ series, count, time, still }: LinesProps) {
  const few = series.length * count <= MOST_MOVING
  const flat = few
    ? series.flatMap(({ values }) => Array.from({ length: count }, (_, i) => values[i] ?? NaN))
    : []
  // Another period is not the same places with other values.
  const about = `${series.length} ${count} ${time?.times[0] ?? ''}`
  const moving = useMoving(flat, { still, about })
  return (one: number, place: number): number | null => {
    const value = series[one]?.values[place] ?? null
    if (value === null || !few) return value
    const now = moving[one * count + place]
    return now !== undefined && Number.isFinite(now) ? now : value
  }
}

/** What is written for a place: what the app says, its date, its name, or its number. */
function useCaption({ caption, time, labels }: LinesProps) {
  const { number, moment } = useFormat()
  return (place: number): string => {
    if (caption) return caption(place)
    if (!time) return labels?.[place] ?? number(place + 1)
    const parts = time.utc
      ? ({ dateStyle: 'long' } as const)
      : ({ dateStyle: 'medium', timeStyle: 'short' } as const)
    return moment(time.times[place] ?? 0, parts, time.utc)
  }
}

/** The last place in sight where a series has a value. */
function lastValue(series: ChartSeries[], start: number, end: number): number {
  for (let place = end; place > start; place--)
    if (series.some(({ values }) => typeof values[place] === 'number')) return place
  return start
}

/** The pieces of a line, between its holes. */
function cut(spots: (Spot | null)[]): Spot[][] {
  let piece: Spot[] = []
  const pieces = [piece]
  for (const spot of spots) {
    if (spot) piece.push(spot)
    else pieces.push((piece = []))
  }
  return pieces.filter(({ length }) => length > 0)
}

interface DrawnProps {
  /** By series. */
  pieces: Spot[][][]
  paints: Paint[]
  frame: { left: number; base: number; width: number }
  columns: number
  straight: boolean
  dense: boolean
  /** Where the color under the first line stops, or nothing without it. */
  floor: number | null
}

/** The lines, as far as they are drawn. */
function Drawn({ pieces, paints, frame, columns, straight, dense, floor }: DrawnProps) {
  const clip = React.useId()
  const lines = pieces.map((list) => {
    const drawn = list.reduce((sum, spots) => sum + spots.length, 0)
    const lineOf = !straight && columns / drawn > LEAST_SMOOTH ? smooth : straightLine
    return list.map((spots) => ({ spots, d: lineOf(spots) }))
  })
  return (
    <>
      <defs>
        <clipPath id={clip}>
          {/* Taller than the plot: a line, and its light, go past the first and the last value. */}
          <rect x={frame.left} y={-TOP} width={frame.width} height={frame.base + TOP + 6} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {floor !== null &&
          lines[0]?.map(({ spots, d }, i) => (
            <path
              key={i}
              className={cx('ih-chart__area', markOf(paints[0] ?? 'accent'))}
              d={under(d, spots, floor)}
            />
          ))}
        {lines.map((list, one) => (
          <g key={one} className={markOf(paints[one] ?? 'muted')}>
            {list.map(({ spots: [spot, ...others], d }, i) =>
              others.length > 0 ? (
                <path
                  key={i}
                  className={cx('ih-chart__line', dense && 'ih-chart__line--thin')}
                  d={d}
                />
              ) : (
                // Alone between two holes, a value would draw nothing.
                <circle key={i} className="ih-chart__speck" cx={spot?.x} cy={spot?.y} r={2} />
              ),
            )}
          </g>
        ))}
      </g>
    </>
  )
}

/** Where each line is at the place that is read. */
function Dots({ dots, paints }: { dots: (Spot & { one: number })[]; paints: Paint[] }) {
  return dots.map((dot) => (
    <circle
      key={dot.one}
      className={cx('ih-chart__dot', markOf(paints[dot.one] ?? 'muted'))}
      cx={dot.x}
      cy={dot.y}
      r={4.5}
    />
  ))
}

type NamesProps = Pick<LinesProps, 'time' | 'labels' | 'start' | 'end'> & {
  /** What the plot goes from and to. */
  span: Span
  left: number
  width: number
  x: (position: number) => number
  y: number
}

/** What is written below: the dates, or the names. */
function Names({ time, labels, start, end, span, left, width, x, y }: NamesProps) {
  const { moment } = useFormat()
  const room = width - left
  const marks = time
    ? marksOfTime(span, room, time.utc, moment)
    : marksOfNames(labels, start, end, room)
  return <Marks marks={marks} x={x} y={y} left={left} right={width} />
}

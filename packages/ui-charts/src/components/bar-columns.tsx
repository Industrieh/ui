/** Internal: the bars of a BarChart that stand. */
import { cx } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { highestOf, type LaidBar, layBars, reachOf } from '../core/bars'
import { column, smooth, type Spot, under } from '../core/path'
import { axisOf, boundsOf, scale } from '../core/scale'
import { useGrowing } from '../lib/growing'
import { useMoving, useSeen, useSize } from '../lib/motion'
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

interface BarColumnsProps {
  label: string
  labels: string[]
  series: ChartSeries[]
  unit: string
  stacked: boolean
  curve: boolean
  highlight: number | undefined
  max: number | undefined
  target: ChartTarget | undefined
  caption: ((place: number) => string) | undefined
  size: ChartSize
  hideTop: boolean
  still: boolean
  count: number
}

/** The widest a bar gets, alone in its place, then next to others. */
const WIDEST = { alone: 28, together: 22 }

/** Between two bars that touch. */
const GAP = 2

/** How wide a bar is, with this many side by side in a place. */
function thickOf(slot: number, beside: number, alone: boolean): number {
  const fair = (slot * 0.8 - GAP * (beside - 1)) / beside
  return Math.min(alone ? WIDEST.alone : WIDEST.together, Math.max(1, fair))
}

export function BarColumns(props: BarColumnsProps): React.JSX.Element {
  const { labels, series, unit, stacked, curve, target, size, still, count } = props
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  const { width, height } = useSize(box)
  const seen = useSeen(box)

  const lists = series.map(({ values }) => values)
  const axis = axisOf(boundsOf([...reachOf(lists, count, stacked), target?.value]), {
    steps: STEPS[size],
    ...(props.max !== undefined && { max: props.max }),
  })
  const texts = useAxisText(unit)(axis)
  const { values, wanted } = useGrowing({ lists, count, seen, still })
  const [low = 0, high = 1, bent = 0] = useMoving([...axis.span, curve ? 1 : 0], { still })

  const left = Math.max(28, roomOf(texts) + 10)
  const slot = (width - left) / count
  const x = (place: number) => left + slot * (place + 0.5)
  const y = scale([low, high], [height - BOTTOM, TOP])

  const reading = useReading(box, count, (px) => Math.floor((px - left) / slot))
  const rest = Math.max(0, Math.min(count - 1, props.highlight ?? highestOf(lists, count)))
  const on = reading.at ?? rest

  const paints = series.map((one, i) => paintOf(one, i, series.length))
  const told = useTold(series, paints, unit, target)(on, props.caption?.(on) ?? labels[on] ?? '')
  const bars = layBars({ values, wanted, count, stacked })
  const tops = bars.filter(({ place }) => place === on).map(({ to }) => y(to))

  const alone = series.length === 1
  const beside = stacked ? 1 : series.length
  const full = thickOf(slot, beside, alone)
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
        reading={reading}
        rest={rest}
        told={told}
        spot={{ x: x(on), y: Math.min(y(0), ...tops) }}
      >
        <Grid
          ticks={axis.ticks}
          texts={texts}
          y={y}
          left={left}
          width={width}
          bottom={height - BOTTOM}
        />
        <Bars
          bars={bars}
          paints={paints}
          on={on}
          reads={reading.at !== null}
          thick={full + (GAP - full) * bent}
          beside={beside}
          faint={1 - bent * 0.72}
          x={x}
          y={y}
        />
        <Curve
          spots={values.slice(0, count).map((value, i) => ({ x: x(i), y: y(value) }))}
          base={y(0)}
          on={on}
          shown={bent}
        />
        <TargetLine target={target} y={y} left={left} width={width} />
        <Names labels={labels.slice(0, count)} slot={slot} x={x} on={on} y={height - 6} />
      </Plot>
    </div>
  )
}

interface BarsProps {
  bars: LaidBar[]
  paints: Paint[]
  /** The place that is read, and whether someone asked for it. */
  on: number
  reads: boolean
  thick: number
  /** How many bars are side by side. */
  beside: number
  /** How strong the bars that are not read are, once a curve goes along their tops. */
  faint: number
  x: (place: number) => number
  y: (value: number) => number
}

/** One series: the place that is read has the accent. Several: they keep their colors. */
function Bars({ bars, paints, on, reads, thick, beside, faint, x, y }: BarsProps) {
  const alone = paints.length === 1
  const lookOf = ({ one, place }: LaidBar) => {
    const mark = markOf(paints[one] ?? 'muted')
    if (alone) return place === on ? `${mark} ih-chart__bar--on` : 'ih-paint--rest'
    return cx(mark, reads && place !== on && 'ih-chart__bar--dim')
  }
  return bars.map((bar) => {
    const { one, place, from, to, last } = bar
    const start = x(place) - (thick * beside + GAP * (beside - 1)) / 2
    const base = y(from)
    const height = y(to) - base
    // A gap in the color of the box between two parts, as long as it leaves something of them.
    const gap = from !== 0 && Math.abs(height) > GAP ? GAP * Math.sign(height) : 0
    return (
      <path
        key={`${one} ${place}`}
        className={cx('ih-chart__bar', lookOf(bar))}
        opacity={alone && place !== on ? faint : undefined}
        d={column(start + (one % beside) * (thick + GAP), thick, base + gap, y(to), !last)}
      />
    )
  })
}

interface CurveProps {
  spots: Spot[]
  base: number
  on: number
  /** From 0, the bars alone, to 1. */
  shown: number
}

/** The curve that the bars turn into. */
function Curve({ spots, base, on, shown }: CurveProps) {
  if (shown <= 0) return null
  const line = smooth(spots)
  return (
    <g className="ih-paint--accent" opacity={shown}>
      <path className="ih-chart__area" d={under(line, spots, base)} />
      <path className="ih-chart__line" d={line} />
      <circle className="ih-chart__dot" cx={spots[on]?.x} cy={spots[on]?.y} r={5} />
    </g>
  )
}

interface NamesProps {
  labels: string[]
  slot: number
  x: (place: number) => number
  on: number
  y: number
}

/** The names below: as many as there is room for, and always the one that is read. */
function Names({ labels, slot, x, on, y }: NamesProps) {
  const every = Math.max(1, Math.ceil((roomOf(labels) + 10) / (slot || 1)))
  const isShown = (place: number) =>
    place === on || (place % every === 0 && Math.abs(place - on) >= every)
  return (
    <g className="ih-chart__names">
      {labels.map((name, place) =>
        isShown(place) ? (
          <text
            key={place}
            x={x(place)}
            y={y}
            textAnchor="middle"
            className={place === on ? 'ih-chart__name--on' : undefined}
          >
            {name}
          </text>
        ) : null,
      )}
    </g>
  )
}

/** Internal: what the charts with an axis are made of. */
import { clamp, cx, useFormat, useLabels } from '@industrieh/ui-react/kit'
import * as React from 'react'

import type { Spot } from '../core/path'
import type { Axis } from '../core/scale'
import type { Reading } from '../lib/reading'
import { type ChartSeries, type ChartTarget, markOf, type Paint } from '../lib/series'

export type ChartSize = 'small' | 'medium' | 'large'

/** About how many steps an axis has. */
export const STEPS: Record<ChartSize, number> = { small: 2, medium: 3, large: 5 }

/** Above the highest line, for the top of its text. */
export const TOP = 12
/** Below the plot, for the names. */
export const BOTTOM = 26
/** About the width of a letter of an axis. */
const LETTER = 7.4

/** The room that these texts take, one below the other. */
export const roomOf = (texts: string[]): number =>
  Math.max(0, ...texts.map((text) => text.length)) * LETTER

/** The numbers of an axis: all of them written in the same way. */
export function useAxisText(unit: string): (axis: Axis) => string[] {
  const { withUnit, compact } = useFormat()
  return ({ ticks }) => {
    const long = ticks.some((tick) => Math.abs(tick) >= 10_000)
    return ticks.map((tick) => (long ? compact(tick, unit) : withUnit(tick, unit)))
  }
}

export interface Told {
  /** The place that is read. */
  caption: string
  rows: { name?: string; value: string; paint: Paint }[]
  /** What the dashed line is. */
  target?: React.ReactNode
}

/** The color of a series, next to its name. */
function Key({ paint }: { paint: Paint }) {
  return <i className={cx('ih-chart__key', markOf(paint))} aria-hidden />
}

/** The colors, and what they stand for. */
export function Legend({
  rows,
  target,
}: {
  rows: { name: string; paint: Paint }[]
  target?: React.ReactNode
}): React.JSX.Element {
  return (
    <ul role="list" className="ih-chart__legend">
      {rows.map(({ name, paint }, i) => (
        <li key={i}>
          <Key paint={paint} />
          {name}
        </li>
      ))}
      {target && <li>{target}</li>}
    </ul>
  )
}

/** What is read, above the chart: a finger never hides it. */
function Top({ told: { caption, rows, target } }: { told: Told }): React.JSX.Element {
  return (
    <div className="ih-chart__top">
      <div className="ih-chart__values">
        {rows.map(({ name, value, paint }, i) => (
          <span key={i}>
            <b>{value}</b>
            {name !== undefined && (
              <span>
                <Key paint={paint} />
                {name}
              </span>
            )}
          </span>
        ))}
      </div>
      <span className="ih-chart__caption">
        {/* An hour is the one of the reader: a server can write another one. */}
        <span suppressHydrationWarning>{caption}</span>
        {target}
      </span>
    </div>
  )
}

/** Between the bubble and what it is about. */
const APART = 12
/** Around a finger. */
const FINGER = 32

interface BubbleProps {
  told: Told
  /** What it points at. */
  spot: Spot
  width: number
  height: number
  finger: number | null
}

/** The same thing, small, next to what is read: above it, or on its side when there is no room. */
function Bubble({ told: { caption, rows }, spot, width, height, finger }: BubbleProps) {
  // Its two paddings, its caption, then its rows, as in `chart.css`.
  const tall = 14 + 20 + rows.length * 22
  const above = Math.min(spot.y, finger === null ? Infinity : finger - FINGER) - APART
  const beside = above < tall
  const side = beside && (spot.x > width / 2 ? 'before' : 'after')
  const y = beside ? clamp(spot.y - tall / 2, 0, Math.max(0, height - tall)) : above
  const place = {
    '--ih-x': `${clamp(spot.x / (width || 1), 0, 1) * 100}%`,
    '--ih-y': `${y}px`,
  } as React.CSSProperties
  return (
    <div className={cx('ih-chart__bubble', side && `ih-chart__bubble--${side}`)} style={place}>
      <span>{caption}</span>
      {rows.map(({ name, value, paint }, i) => (
        <span key={i}>
          {name !== undefined && <Key paint={paint} />}
          <b>{value}</b>
        </span>
      ))}
    </div>
  )
}

interface ReaderProps {
  label: string
  count: number
  reading: Reading
  /** What is read while nobody asks. */
  rest: number
  told: Told
}

/** The keyboard goes along a chart as along a slider: the browser does it, and says each value. */
function Reader({ label, count, reading, rest, told }: ReaderProps): React.JSX.Element {
  const place = reading.at ?? rest
  return (
    <input
      type="range"
      className="ih-hidden"
      aria-label={label}
      aria-valuetext={sayOf(told)}
      min={0}
      max={count - 1}
      value={place}
      onChange={(event) => reading.read(Number(event.target.value))}
      onFocus={() => reading.read(place)}
      onBlur={() => reading.read(null)}
    />
  )
}

interface PlotProps extends ReaderProps {
  setBox: (box: HTMLElement | null) => void
  size: ChartSize
  width: number
  height: number
  /** Where what is read is drawn. */
  spot: Spot | null
  /** The drawing. */
  children: React.ReactNode
}

/** The place of a drawing: it is read with a finger, a mouse or the keyboard. */
export function Plot(props: PlotProps): React.JSX.Element {
  const { setBox, size, width, height, spot, children, ...reader } = props
  const { at, finger, pointer } = reader.reading
  return (
    <div ref={setBox} className={`ih-chart__plot ih-chart__plot--${size}`} {...pointer}>
      <Reader {...reader} />
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          {children}
        </svg>
      )}
      {at !== null && spot && width > 0 && (
        <div aria-hidden>
          <Bubble told={reader.told} spot={spot} width={width} height={height} finger={finger} />
        </div>
      )}
    </div>
  )
}

interface GridProps {
  ticks: number[]
  texts: string[]
  y: (value: number) => number
  left: number
  width: number
  bottom: number
}

/** The lines behind, with their numbers. One that comes from outside of the plot fades in. */
export function Grid({ ticks, texts, y, left, width, bottom }: GridProps): React.JSX.Element {
  return (
    <g className="ih-chart__grid">
      {ticks.map((tick, i) => {
        const at = y(tick)
        const inside = Math.min(at - TOP, bottom - at)
        return (
          <g key={tick} opacity={clamp((inside + 10) / 9, 0, 1)}>
            <line x1={left} x2={width} y1={at} y2={at} />
            <text x={left - 8} y={at + 5} textAnchor="end">
              {texts[i]}
            </text>
          </g>
        )
      })}
    </g>
  )
}

interface TargetLineProps {
  target: ChartTarget | undefined
  y: (value: number) => number
  left: number
  width: number
}

/** The value to compare with: a dashed line. Its name is above the chart, where it hides nothing. */
export function TargetLine({ target, y, left, width }: TargetLineProps): React.JSX.Element | null {
  if (!target) return null
  const at = y(target.value)
  return <line className="ih-chart__target" x1={left} x2={width} y1={at} y2={at} />
}

interface TargetKeyProps {
  target: ChartTarget | undefined
  unit: string
}

/** What the dashed line is. */
export function TargetKey({ target, unit }: TargetKeyProps): React.JSX.Element | null {
  const { withUnit } = useFormat()
  if (!target) return null
  return (
    <span>
      <i className="ih-chart__key ih-chart__key--target" aria-hidden />
      {target.label} {withUnit(target.value, unit)}
    </span>
  )
}

/** The name of a chart for screen readers, with what its values are compared with. */
export function useName(label: string, target: ChartTarget | undefined, unit: string): string {
  const { withUnit } = useFormat()
  return target ? `${label}, ${target.label} ${withUnit(target.value, unit)}` : label
}

/** What is read at a place: each series with its number. A series alone needs no name. */
export function useTold(
  series: ChartSeries[],
  paints: Paint[],
  unit: string,
  target: ChartTarget | undefined,
) {
  const { withUnit } = useFormat()
  const { noValue } = useLabels()
  return (place: number, caption: string): Told => ({
    caption,
    target: target && <TargetKey target={target} unit={unit} />,
    rows: series.map(({ name, values }, i) => {
      const value = values[place]
      return {
        ...(series.length > 1 && { name }),
        value: typeof value === 'number' ? withUnit(value, unit) : noValue,
        paint: paints[i] ?? 'muted',
      }
    }),
  })
}

/** What a screen reader says for a place: "5 killed, 19%", or each series with its number. */
const sayOf = ({ caption, rows }: Told): string =>
  [caption, ...rows.map(({ name, value }) => (name === undefined ? value : `${name} ${value}`))]
    .filter(Boolean)
    .join(', ')

/** The series, for a legend. */
export const namesOf = (series: ChartSeries[], paints: Paint[]): { name: string; paint: Paint }[] =>
  series.map(({ name }, i) => ({ name, paint: paints[i] ?? 'muted' }))

interface HeadProps {
  told: Told
  /** Without the numbers. */
  hideTop: boolean
  names: { name: string; paint: Paint }[]
}

/** What is above a chart: the numbers that are read, or only the names of its series. */
export function Head({ told, hideTop, names }: HeadProps): React.JSX.Element | null {
  if (!hideTop) return <Top told={told} />
  const rows = names.length > 1 ? names : []
  return rows.length > 0 || told.target ? <Legend rows={rows} target={told.target} /> : null
}

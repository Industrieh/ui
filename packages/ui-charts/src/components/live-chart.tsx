import { Button } from '@industrieh/ui-react'
import { cx, useFormat, useLabels } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { smooth, type Spot, under } from '../core/path'
import { axisOf, boundsOf, scale, type Span } from '../core/scale'
import { placeBefore } from '../core/thin'
import { catchUp } from '../core/time'
import { isCalm, useMoving, useSize } from '../lib/motion'
import type { ChartTarget } from '../lib/series'
import {
  type ChartSize,
  Grid,
  roomOf,
  STEPS,
  TargetKey,
  TargetLine,
  TOP,
  useAxisText,
  useName,
} from './frame'

export interface LiveChartProps {
  /** What is measured: below its number, and for screen readers. */
  label: string
  /**
   * What was measured so far, the oldest first. Give a new list with one more at each measure: the ones
   * that are out of sight can go.
   */
  points: {
    /** When, in milliseconds, as `Date.now()` gives it. */
    at: number
    /** The number. */
    value: number
  }[]
  /** After the number: "%", "km". */
  unit?: string
  /** How much time is in sight, in seconds. */
  seconds?: number
  /** Where the axis ends: 100 for a share. By default, a round number above the highest value. */
  max?: number
  /** A value to compare with, as a dashed line. */
  target?: ChartTarget
  /** How tall it is: 140, 220 or 300px. */
  size?: 'small' | 'medium' | 'large'
  /** The line goes from one measure to the next at once, even for a reader who likes motion. */
  still?: boolean
}

/** Below the line, for half of the lowest number of the axis. */
const BASE = 12

/** A measure that keeps coming: the line slides, and its number follows. */
export function LiveChart({
  label,
  points,
  unit = '',
  seconds = 30,
  max,
  target,
  size = 'medium',
  still = false,
}: LiveChartProps): React.JSX.Element | null {
  const { withUnit } = useFormat()
  const words = useLabels()
  const hint = React.useId()
  /** What was there when the reader stopped it. */
  const [held, setHeld] = React.useState<Points | null>(null)
  const shown = held ?? points
  const last = shown.at(-1)
  if (!last) return null
  return (
    <div className="ih-chart">
      <div className="ih-chart__head">
        <div className="ih-chart__top">
          <div className="ih-chart__values">
            <b>{withUnit(last.value, unit)}</b>
          </div>
          <span className="ih-chart__caption">
            <span id={hint}>{label}</span>
            <TargetKey target={target} unit={unit} />
          </span>
        </div>
        {/* What moves for long can be stopped, whoever is behind the app. */}
        <Button
          size="small"
          icon={held ? 'play' : 'pause'}
          aria-describedby={hint}
          onClick={() => setHeld(held ? null : points)}
        >
          {held ? words.resume : words.pause}
        </Button>
      </div>
      <Slide
        label={label}
        points={shown}
        unit={unit}
        span={seconds * 1000}
        max={max}
        target={target}
        size={size}
        still={still || held !== null}
      />
    </div>
  )
}

type Points = LiveChartProps['points']

interface SlideProps {
  label: string
  points: Points
  unit: string
  /** The time in sight, in milliseconds. */
  span: number
  max: number | undefined
  target: ChartTarget | undefined
  size: ChartSize
  still: boolean
}

/** The drawing. React draws what is around the line, the line itself is written at each picture. */
function Slide({ label, points, unit, span, max, target, size, still }: SlideProps) {
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  const { width, height } = useSize(box)
  const clip = React.useId()
  const line = React.useRef<SVGPathElement>(null)
  const area = React.useRef<SVGPathElement>(null)
  const dot = React.useRef<SVGCircleElement>(null)

  const newest = points.at(-1)?.at ?? 0
  const inSight = points.filter(({ at }) => at >= newest - span * 1.2).map(({ value }) => value)
  const axis = axisOf(boundsOf([...inSight, target?.value]), {
    steps: STEPS[size],
    ...(max !== undefined && { max }),
  })
  const texts = useAxisText(unit)(axis)
  const [low = 0, high = 1] = useMoving(axis.span, { still })
  const left = Math.max(28, roomOf(texts) + 10)
  const y = scale([low, high], [height - BASE, TOP])
  const floor = y(Math.max(low, Math.min(high, 0)))

  /** The moment at the right of the plot: a little behind the last measure. */
  const clock = React.useRef<number | null>(null)
  const draw = (passed: number | null) => {
    clock.current = passed === null ? newest : catchUp(clock.current ?? newest, passed, points)
    const spots = spotsAt(points, [clock.current - span, clock.current], [left, width - 8], y)
    const head = spots.at(-1)
    if (!head) return
    const d = smooth(spots)
    line.current?.setAttribute('d', d)
    area.current?.setAttribute('d', under(d, spots, floor))
    dot.current?.setAttribute('cx', head.x.toFixed(1))
    dot.current?.setAttribute('cy', head.y.toFixed(1))
  }
  // After React has drawn: a new size, a new axis, or a measure while nothing slides.
  React.useLayoutEffect(() => {
    if (width > 0) draw(still || isCalm() ? null : 0)
  })

  useSliding(width > 0 && !still ? box : null, draw)
  return (
    <div
      ref={setBox}
      className={cx('ih-chart__plot', `ih-chart__plot--${size}`, 'ih-chart__plot--live')}
      role="img"
      aria-label={useName(label, target, unit)}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <defs>
            <clipPath id={clip}>
              <rect x={left} y={-TOP} width={Math.max(0, width - left)} height={height + TOP} />
            </clipPath>
          </defs>
          <Grid
            ticks={axis.ticks}
            texts={texts}
            y={y}
            left={left}
            width={width}
            bottom={height - BASE}
          />
          <g className="ih-paint--accent" clipPath={`url(#${clip})`}>
            <path ref={area} className="ih-chart__area" />
            <path ref={line} className="ih-chart__line" />
          </g>
          <TargetLine target={target} y={y} left={left} width={width} />
          <circle ref={dot} className="ih-chart__dot ih-paint--accent" r={5} />
        </svg>
      )}
    </div>
  )
}

/** The line between two moments. Its end is between two measures, most of the time. */
function spotsAt(points: Points, sight: Span, ends: Span, y: (value: number) => number): Spot[] {
  const [since, now] = sight
  const x = scale(sight, ends)
  const placeOf = (moment: number) =>
    Math.max(
      0,
      placeBefore((i) => points[i]?.at ?? 0, points.length, moment),
    )
  const last = placeOf(now)
  // One measure more on the left: the line comes from past the edge.
  const spots = points
    .slice(Math.max(0, placeOf(since) - 1), last + 1)
    .map(({ at, value }) => ({ x: x(at), y: y(value) }))
  const [from, to] = [points[last], points[last + 1]]
  if (!from || !to || now <= from.at) return spots
  const share = (now - from.at) / (to.at - from.at)
  return [...spots, { x: x(now), y: y(from.value + (to.value - from.value) * share) }]
}

/** Calls `draw` at each picture, with the time since the last one, while the box is in sight. */
function useSliding(box: HTMLElement | null, draw: (passed: number) => void): void {
  const step = React.useEffectEvent(draw)
  React.useEffect(() => {
    if (!box || isCalm()) return
    let frame = 0
    let before = 0
    const next = (time: number) => {
      // Another tab was in front, or the page was held: what passed there is not slid through.
      step(before === 0 ? 0 : Math.min(100, Math.max(0, time - before)))
      before = time
      frame = requestAnimationFrame(next)
    }
    // Nothing is drawn while nobody sees it.
    const watch = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      before = 0
      if (entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(next)
    })
    watch.observe(box)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [box])
}

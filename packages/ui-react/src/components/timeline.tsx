import * as React from 'react'

import { cx } from '../lib/cx'
import { clamp } from '../lib/number'
import { Caption, highestOf, type HorizonShape, Land, place, Ray, Tip } from './horizon-parts'

/** A day of the period. */
export interface TimelineDay {
  /** Short: "16". */
  label: string
  /** How many that day. `null`: not there yet. */
  value: number | null
}

export interface TimelineProps {
  /** The period, from the first day to the last. */
  days: TimelineDay[]
  /** Index of the current day. Before the first one or after the last, no day is lit. */
  today: number
  /** Above the current day: "Today, 2 done". */
  caption: string
  /** The whole thing in one sentence, for screen readers. */
  label: string
}

const WIDE: HorizonShape = {
  className: 'ih-horizon__wide',
  width: 844,
  height: 300,
  radius: 1400,
  sky: 204,
  spread: 15.7,
  foot: 8,
  reach: 84,
  labelDepth: 26,
}
const NARROW: HorizonShape = {
  className: 'ih-horizon__narrow',
  width: 360,
  height: 220,
  radius: 560,
  sky: 152,
  spread: 15.8,
  foot: 8,
  reach: 62,
  labelDepth: 22,
}

/** A day without anything is a dot, this far above the horizon. */
const DOT = 12
/** On a phone, more days than this keep one name out of two. */
const ALL_NAMES = 8

/**
 * A period laid on the horizon: what is done, where things stand, what is left. Goes in a Box
 * `screen`: it is drawn for a dark ground, in both themes.
 */
export function Timeline({ days, today, caption, label }: TimelineProps): React.JSX.Element {
  return (
    <div className="ih-horizon ih-timeline" role="img" aria-label={label}>
      <Arc days={days} today={today} caption={caption} shape={WIDE} every={1} />
      <Arc
        days={days}
        today={today}
        caption={caption}
        shape={NARROW}
        every={days.length > ALL_NAMES ? 2 : 1}
      />
    </div>
  )
}

interface ArcProps extends Omit<TimelineProps, 'label'> {
  shape: HorizonShape
  /** 1: every day has its name. 2: one out of two. The current one always does. */
  every: number
}

function Arc({ days, today, caption, shape, every }: ArcProps) {
  const { at, style } = place(shape, days.length)
  const highest = highestOf(days.map((day) => day.value ?? 0))
  const tipOf = (i: number) => at(i, shape.foot + ((days[i]?.value ?? 0) / highest) * shape.reach)
  return (
    <div className={`ih-horizon__arc ${shape.className}`}>
      <svg viewBox={`0 0 ${shape.width} ${shape.height}`}>
        <Land {...shape} />
        {days.map((day, i) =>
          day.value || i === today ? (
            <Ray key={i} from={at(i, shape.foot)} to={tipOf(i)} tip={4} lit={i === today} />
          ) : (
            <Tip key={i} at={at(i, DOT)} radius={2.5} />
          ),
        )}
      </svg>
      <Caption tip={tipOf(clamp(today, 0, days.length - 1))} shape={shape}>
        {caption}
      </Caption>
      {days.map(
        (day, i) =>
          (i - today) % every === 0 && (
            <span
              key={i}
              className={cx('ih-timeline__day', i === today && 'ih-timeline__day--on')}
              style={style(at(i, -shape.labelDepth))}
            >
              {day.label}
            </span>
          ),
      )}
    </div>
  )
}

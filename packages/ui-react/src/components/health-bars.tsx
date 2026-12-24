import * as React from 'react'

export interface HealthBarsProps {
  /** From oldest to newest. */
  days: ('ok' | 'warn' | 'danger' | 'none')[]
  /** The bars in one sentence, for screen readers: "7 days, 1 slow". */
  label: string
}

/** The worse the day, the shorter the bar: the state never depends on seeing the color. */
const HEIGHTS = { ok: 20, warn: 13, danger: 7, none: 4 }
const TALLEST = HEIGHTS.ok
const BAR = 4
const GAP = 4

/** The last days of a service, one bar a day: full when all went well, shorter otherwise. */
export function HealthBars({ days, label }: HealthBarsProps): React.JSX.Element {
  const width = Math.max(0, days.length * (BAR + GAP) - GAP)
  return (
    <svg
      className="ih-health"
      role="img"
      aria-label={label}
      width={width}
      height={TALLEST}
      viewBox={`0 0 ${width} ${TALLEST}`}
    >
      {days.map((day, i) => (
        <rect
          key={i}
          className={`ih-health--${day}`}
          x={i * (BAR + GAP)}
          y={TALLEST - HEIGHTS[day]}
          width={BAR}
          height={HEIGHTS[day]}
          rx={BAR / 2}
        />
      ))}
    </svg>
  )
}

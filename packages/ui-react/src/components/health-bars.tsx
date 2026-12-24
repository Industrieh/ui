import * as React from 'react'

export interface HealthBarsProps {
  /** From oldest to newest. */
  days: ('ok' | 'warn' | 'danger' | 'none')[]
  /** The bars in one sentence, for screen readers: "7 days, 1 slow". */
  label: string
}

/** The worse the day, the shorter the bar: the state never depends on seeing the color. */
const HEIGHT = { ok: 20, warn: 13, danger: 7, none: 4 }

/** The last days of a service, one bar a day: full when all went well, shorter otherwise. */
export function HealthBars({ days, label }: HealthBarsProps): React.JSX.Element {
  return (
    <svg
      className="ih-health"
      role="img"
      aria-label={label}
      width={days.length * 8 - 4}
      height={20}
      viewBox={`0 0 ${days.length * 8 - 4} 20`}
    >
      {days.map((d, i) => (
        <rect
          key={i}
          className={`ih-health--${d}`}
          x={i * 8}
          y={20 - HEIGHT[d]}
          width={4}
          height={HEIGHT[d]}
          rx={2}
        />
      ))}
    </svg>
  )
}

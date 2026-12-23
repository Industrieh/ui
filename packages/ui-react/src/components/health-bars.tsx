import * as React from 'react'

export interface HealthBarsProps {
  /** From oldest to newest. */
  days: ('ok' | 'warn' | 'danger' | 'none')[]
  /** The bars in one sentence, for screen readers: "7 days, 1 slow". */
  label: string
}
/** The last days of a service, one bar a day. */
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
        <rect key={i} className={`ih-health--${d}`} x={i * 8} width={4} height={20} rx={2} />
      ))}
    </svg>
  )
}

import * as React from 'react'

export interface HealthBarsProps {
  /** Du plus ancien au plus récent. */
  days: ('ok' | 'warn' | 'danger' | 'none')[]
  label: string
}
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

import * as React from 'react'

export interface TierProps {
  /** Its place, from 1, the lowest, to `max`. */
  value: number
  /** How many tiers there are, from 2 to 6. */
  max: number
  /** The short name of the tier, written before the marks: "A". */
  children?: React.ReactNode
  /** The tier in words, for screen readers: "Tier A, 3 out of 4". */
  label: string
}

/** A level among a few, told by a count of marks: no color, no shape. Scans down a column. */
export function Tier({ value, max, children, label }: TierProps): React.JSX.Element {
  const on = Math.max(0, Math.min(max, Math.round(value)))
  return (
    <span className="ih-tier" role="img" aria-label={label}>
      {children !== undefined && <span className="ih-tier__name">{children}</span>}
      <span className="ih-tier__marks">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={i < on ? 'ih-tier__on' : undefined} />
        ))}
      </span>
    </span>
  )
}

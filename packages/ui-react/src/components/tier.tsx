import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { clamp } from '../lib/number'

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
  const on = clamp(Math.round(value), 0, max)
  return (
    <span className="ih-tier" role="img" aria-label={label}>
      {hasContent(children) && <span className="ih-tier__name">{children}</span>}
      <span className="ih-tier__marks">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={i < on ? 'ih-tier__on' : undefined} />
        ))}
      </span>
    </span>
  )
}

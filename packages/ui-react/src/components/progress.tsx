import * as React from 'react'

export interface ProgressProps {
  /** Says the total in words: "8 points out of 25". */
  label: string
  /** What a full bar stands for. */
  total: number
  /** In display order. `muted`: started, nothing more. */
  parts: {
    /** Its share of `total`. Zero is not drawn. */
    value: number
    /** The state it stands for. */
    tone: 'ok' | 'warn' | 'danger' | 'muted'
  }[]
}

/** Progress in a single bar, split by state. Always next to the number. */
export function Progress({ label, total, parts }: ProgressProps): React.JSX.Element {
  return (
    <div className="ih-progress" role="img" aria-label={label}>
      {parts
        .filter((p) => p.value > 0)
        .map((p, i) => (
          <span
            key={i}
            className={`ih-progress--${p.tone}`}
            style={{ width: `${Math.min(100, (p.value / Math.max(total, 1)) * 100)}%` }}
          />
        ))}
    </div>
  )
}

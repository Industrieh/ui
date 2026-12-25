import * as React from 'react'

import { cx } from '../lib/cx'
import { shareOf } from '../lib/number'

export interface ProgressProps {
  /**
   * Says the total in words: "8 points out of 25". With `limit`, says it too: "64%, can be repaired up
   * to 80%". Empty when the number next to the bar already says all of it.
   */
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
  /** A ceiling the bar cannot go past, as a share of `total`: a mark is drawn there. */
  limit?: number
  /** `small`: 96px wide and thinner, for one bar on each row of a list or a table. */
  size?: 'normal' | 'small'
  /** Added to the bar, for its width: 240px by default. */
  className?: string
}

/** Progress in a single bar, split by state. Always next to the number. */
export function Progress({
  label,
  total,
  parts,
  limit,
  size = 'normal',
  className,
}: ProgressProps): React.JSX.Element {
  const share = (value: number) => `${shareOf(value, 0, total) * 100}%`
  return (
    <div
      className={cx('ih-progress', size === 'small' && 'ih-progress--small', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {parts
        .filter((part) => part.value > 0)
        .map(({ value, tone }, i) => (
          <span key={i} className={`ih-progress--${tone}`} style={{ width: share(value) }} />
        ))}
      {typeof limit === 'number' && limit < total && (
        <i className="ih-progress__limit" style={{ left: share(limit) }} />
      )}
    </div>
  )
}

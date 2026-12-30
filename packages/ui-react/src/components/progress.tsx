import * as React from 'react'

import { useAnnounceContent } from '../lib/announce'
import { cx } from '../lib/cx'
import { shareOf } from '../lib/number'

interface ProgressLook {
  /**
   * Says the total in words: "8 points out of 25". With `limit`, says it too: "64%, can be repaired up
   * to 80%". With `busy`, says what is going on: "Calculating". Empty when the text next to the bar
   * already says all of it.
   */
  label: string
  /** `small`: 96px wide and thinner, for one bar on each row of a list or a table. */
  size?: 'normal' | 'small'
  /** Added to the bar, for its width: 240px by default. */
  className?: string
}

interface Known extends ProgressLook {
  /** What a full bar stands for. */
  total: number
  /**
   * In display order. `accent`: a share that is neither good nor bad. `muted`: started, nothing more.
   */
  parts: {
    /** Its share of `total`. Zero is not drawn. */
    value: number
    /** The state it stands for, or `accent` for none. */
    tone: 'ok' | 'warn' | 'danger' | 'muted' | 'accent'
  }[]
  /** A ceiling the bar cannot go past, as a share of `total`: a mark is drawn there. */
  limit?: number
  busy?: undefined
}

interface Unknown extends ProgressLook {
  /**
   * Work in progress, and nobody knows when it ends: something runs along the bar, in place of `total`
   * and `parts`. Screen readers read its `label` as soon as it appears.
   */
  busy: true
  total?: undefined
  parts?: undefined
  limit?: undefined
}

export type ProgressProps = Known | Unknown

/** Progress in a single bar, split by state. Always next to the number. */
export function Progress({
  label,
  total,
  parts,
  limit,
  size = 'normal',
  busy,
  className,
}: ProgressProps): React.JSX.Element {
  const look = cx('ih-progress', size === 'small' && 'ih-progress--small', className)
  if (busy) return <Running label={label} className={look} />
  const share = (value: number) => `${shareOf(value, 0, total) * 100}%`
  return (
    <div
      className={look}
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

/** Without a value: a progress bar that has none is one whose end is not known. */
function Running({ label, className }: { label: string; className: string }) {
  const id = React.useId()
  const text = React.useRef<HTMLSpanElement>(null)
  // It appears after a button was pressed, often far from it.
  useAnnounceContent([text])
  return (
    <div
      className={className}
      {...(label ? { role: 'progressbar', 'aria-labelledby': id } : { 'aria-hidden': true })}
    >
      <span ref={text} id={id} className="ih-hidden">
        {label}
      </span>
      <span className="ih-progress__run" />
    </div>
  )
}

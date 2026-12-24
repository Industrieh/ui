import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface StatsProps {
  /** What the numbers are about, for screen readers. */
  label: string
  /** Two to six numbers. */
  items: {
    /** What is counted. */
    label: string
    /** The number, or a short text. */
    value: React.ReactNode
    /** Colors the label and its icon. */
    tone?: Tone
    /** Replaces the icon of the tone. */
    icon?: IconName
    /** Makes the whole number a link, to the list behind it. */
    href?: string
  }[]
}

/** Two to six numbers of the same kind, side by side in a single box. */
export function Stats({ label, items }: StatsProps): React.JSX.Element {
  return (
    <ul role="list" className="ih-box ih-stats" aria-label={label}>
      {items.map((s) => {
        const tone = s.tone ?? 'muted',
          inner = (
            <>
              <span className={cx('ih-stats__name', `ih-${tone}`)}>
                <Icon name={s.icon ?? toneIcon[tone]} size={14} />
                {s.label}
              </span>
              <b>{s.value}</b>
            </>
          )
        return <li key={s.label}>{s.href ? <a href={s.href}>{inner}</a> : <div>{inner}</div>}</li>
      })}
    </ul>
  )
}

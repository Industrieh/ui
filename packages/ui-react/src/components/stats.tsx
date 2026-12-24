import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { lookOf, type Tone } from '../lib/tone'
import { Icon } from './icon'
import { Link } from './link'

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
      {items.map((item, i) => {
        const { tone, icon } = lookOf(item)
        const content = (
          <>
            <span className={cx('ih-stats__name', `ih-${tone}`)}>
              <Icon name={icon} size={14} />
              {item.label}
            </span>
            <b>{item.value}</b>
          </>
        )
        return (
          <li key={i}>
            {item.href ? <Link href={item.href}>{content}</Link> : <div>{content}</div>}
          </li>
        )
      })}
    </ul>
  )
}

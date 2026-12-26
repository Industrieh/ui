import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFormat } from '../lib/format'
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
    /** A number is written in the language of the app. A short text is shown as is. */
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
  const { number } = useFormat()
  return (
    <ul role="list" className="ih-box ih-stats" aria-label={label}>
      {items.map((item, i) => {
        const { tone, icon } = lookOf(item)
        const content = (
          <>
            <span className={cx('ih-stats__name', `ih-${tone}`)}>
              <Icon name={icon} size={14} />
              <span>{item.label}</span>
            </span>
            <b>{typeof item.value === 'number' ? number(item.value) : item.value}</b>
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

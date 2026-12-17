import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface StatsProps {
  label: string
  items: { label: string; value: React.ReactNode; tone?: Tone; icon?: IconName; href?: string }[]
}

/** Two to six numbers of the same kind, side by side in a single box. */
export function Stats({ label, items }: StatsProps): React.JSX.Element {
  return (
    <ul className="ih-box ih-stats" aria-label={label}>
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

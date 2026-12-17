import * as React from 'react'

import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface NoticeProps {
  tone?: Exclude<Tone, 'muted'>
  title: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
}

/** A message in the page: what is happening, then what to do. */
export function Notice({ tone = 'info', title, action, children }: NoticeProps): React.JSX.Element {
  return (
    <div
      className={cx('ih-notice', `ih-fill-${tone}`)}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <div className="ih-notice__body">
        <span className={`ih-${tone}`}>
          <Icon name={toneIcon[tone]} />
        </span>
        <p>
          <strong className={`ih-${tone}`}>{title}</strong> {children}
        </p>
      </div>
      {action}
    </div>
  )
}

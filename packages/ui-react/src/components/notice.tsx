import * as React from 'react'

import { cx } from '../lib/cx'
import { toneIcon, type Tone, useToneLabel } from '../lib/tone'
import { Icon } from './icon'

export interface NoticeProps {
  /** What it is about: sets the color and the icon. */
  tone?: Exclude<Tone, 'muted'>
  /** What is happening, in a short sentence. */
  title: React.ReactNode
  /** What to do about it, as a Button. */
  action?: React.ReactNode
  /** More details, after the title. */
  children?: React.ReactNode
}

/** A message in the page: what is happening, then what to do. */
export function Notice({ tone = 'info', title, action, children }: NoticeProps): React.JSX.Element {
  const toneLabel = useToneLabel()
  return (
    <div className={cx('ih-notice', `ih-fill-${tone}`)}>
      {/* The message alone: a button is not part of what is read when it appears. */}
      <div className="ih-notice__body" role={tone === 'danger' ? 'alert' : 'status'}>
        <span className={`ih-${tone}`}>
          <Icon name={toneIcon[tone]} label={toneLabel(tone)} />
        </span>
        <p>
          <strong className={`ih-${tone}`}>{title}</strong> {children}
        </p>
      </div>
      {action}
    </div>
  )
}

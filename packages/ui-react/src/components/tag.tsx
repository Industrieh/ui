import * as React from 'react'

import { cx } from '../lib/cx'

export interface TagProps {
  /** `neutral` for a kind or a version, the others for a state. */
  tone?: 'neutral' | 'ok' | 'warn' | 'danger'
  /** One or two words. */
  children: React.ReactNode
}

/** A short word attached to an item: a version, a kind, a state. */
export function Tag({ tone = 'neutral', children }: TagProps): React.JSX.Element {
  return <span className={cx('ih-tag', tone !== 'neutral' && `ih-fill-${tone}`)}>{children}</span>
}

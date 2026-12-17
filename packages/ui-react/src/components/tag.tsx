import * as React from 'react'

import { cx } from '../lib/cx'

export interface TagProps {
  tone?: 'neutral' | 'ok' | 'warn' | 'danger'
  children: React.ReactNode
}
export function Tag({ tone = 'neutral', children }: TagProps): React.JSX.Element {
  return <span className={cx('ih-tag', tone !== 'neutral' && `ih-fill-${tone}`)}>{children}</span>
}

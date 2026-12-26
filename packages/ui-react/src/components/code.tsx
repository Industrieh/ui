import * as React from 'react'

import { cx } from '../lib/cx'

export interface CodeProps {
  /** A word or a few, as they are written in the code. */
  children: React.ReactNode
}

/** Up to this many characters, it stays in one piece: a line never cuts it. */
const WHOLE = 24

/** A word of code in the middle of a sentence. */
export function Code({ children }: CodeProps): React.JSX.Element {
  const whole = typeof children === 'string' && children.length <= WHOLE
  return <code className={cx('ih-inline-code', whole && 'ih-inline-code--whole')}>{children}</code>
}

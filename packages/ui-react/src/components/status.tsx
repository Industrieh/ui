import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface StatusProps {
  /** The state: sets the color and the icon. */
  tone: Tone
  /** Replaces the icon of the tone. */
  icon?: IconName
  /** One or two words. */
  children: React.ReactNode
}

/** A state in one or two words, always with its icon. */
export function Status({ tone, icon, children }: StatusProps): React.JSX.Element {
  return (
    <span className={cx('ih-status', `ih-${tone}`)}>
      <Icon name={icon ?? toneIcon[tone]} />
      {children}
    </span>
  )
}

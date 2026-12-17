import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface StatusProps {
  tone: Tone
  /** Remplace l'icône de la tonalité. */
  icon?: IconName
  children: React.ReactNode
}

/** Un état en un ou deux mots, toujours avec son icône. */
export function Status({ tone, icon, children }: StatusProps): React.JSX.Element {
  return (
    <span className={cx('ih-status', `ih-${tone}`)}>
      <Icon name={icon ?? toneIcon[tone]} />
      {children}
    </span>
  )
}

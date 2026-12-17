import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'

export interface AvatarProps {
  /** Vide : personne, un cercle en pointillé. */
  name?: string
}

/** Une personne, par ses initiales. Jamais de couleur au hasard. */
export function Avatar({ name }: AvatarProps): React.JSX.Element {
  const labels = useLabels()
  return (
    <span
      role="img"
      aria-label={name || labels.nobody}
      title={name || labels.nobody}
      className={cx('ih-avatar', !name && 'ih-avatar--none')}
    >
      {name
        ?.split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((m) => m[0].toUpperCase())
        .join('')}
    </span>
  )
}

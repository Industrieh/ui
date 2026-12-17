import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'

export interface AvatarProps {
  /** Empty: nobody, a dashed circle. */
  name?: string
}

/** A person, by their initials. Never a random color. */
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

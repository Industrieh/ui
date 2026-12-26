import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'

export interface AvatarProps {
  /** Empty: nobody, a dashed circle. */
  name?: string
}

/** The first letters of the first two words. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    // Spread, a word gives whole characters: `word[0]` would cut an emoji in half.
    .flatMap((word) => [...word].slice(0, 1))
    .slice(0, 2)
    .join('')
    .toUpperCase()

/** A person, by their initials. Never a random color. */
export function Avatar({ name }: AvatarProps): React.JSX.Element {
  const labels = useLabels()
  // A first and a last name that are both missing leave the space between them.
  const person = name?.trim()
  const label = person || labels.nobody
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cx('ih-avatar', !person && 'ih-avatar--none')}
    >
      {person && initials(person)}
    </span>
  )
}

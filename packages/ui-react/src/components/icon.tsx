import * as React from 'react'

import { icons, solid, type IconName } from '../icons'

export interface IconProps {
  name: IconName
  /** 16 par défaut, 24 au plus. */
  size?: number
  /** Obligatoire si l'icône est seule. */
  label?: string
}
export function Icon({ name, size = 16, label }: IconProps): React.JSX.Element {
  return (
    <svg
      className="ih-icon"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill={solid.includes(name) ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <path d={icons[name]} />
    </svg>
  )
}

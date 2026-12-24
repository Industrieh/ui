import * as React from 'react'

import { NamedMark } from './named-mark'

/** The head, and the visor cut out of it. */
const SKULL =
  'M100 38C64 38 42 62 42 95V112A14 14 0 0 0 56 126H66V148A12 12 0 0 0 78 160H85V138H92V160H108V138H115V160H122A12 12 0 0 0 134 148V126H144A14 14 0 0 0 158 112V95C158 62 136 38 100 38ZM71 80H129A15 15 0 0 1 129 110H71A15 15 0 0 1 71 80Z'

export interface LogoProps {
  /** Height of the skull in pixels. */
  size?: number
  /** Adds the name to the right of the skull. */
  name?: string
  /** Read by screen readers when there is no `name`. */
  label?: string
}

/** The visor skull. Its ink follows the theme. Not under the MIT license: see `LICENSE`. */
export function Logo({ size = 26, name, label = 'industrieh' }: LogoProps): React.JSX.Element {
  return (
    <NamedMark size={size} name={name}>
      <svg
        className="ih-logo"
        // The proportions of the drawing, on whole pixels.
        width={Math.round((size * 116) / 122)}
        height={size}
        viewBox="42 38 116 122"
        {...(name ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      >
        <path fillRule="evenodd" fill="var(--ih-logo)" d={SKULL} />
        <circle cx="126" cy="95" r="9" fill="var(--ih-logo-eye)" />
      </svg>
    </NamedMark>
  )
}

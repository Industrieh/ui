import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'

type ButtonOwn = {
  /**
   * `primary`: the main action, one per screen. `secondary`: the others. `ghost`: the least
   * important. `danger`: deletes or breaks. `danger-solid`: the same, in the Dialog that confirms.
   */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid'
  /** Before the text, or alone with a `label`. */
  icon?: IconName
  /** `small`: 32px, in the header or footer of a box. */
  size?: 'normal' | 'small'
  /** Name read by screen readers. Required without text. */
  label?: string
  /** Action in progress: the button stays readable but no longer responds. Not for a link. */
  busy?: boolean
}
export type ButtonProps = ButtonOwn &
  (
    | ({
        /** Makes it a link, an `<a>` with the look of a button. */
        href: string
      } & React.AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>)
  )
/** An action, or a link with the look of one. Its text starts with a verb. */
export function Button({
  variant = 'secondary',
  icon,
  size,
  label,
  busy,
  className,
  children,
  ...rest
}: ButtonProps): React.JSX.Element {
  const cls = cx(
    'ih-btn',
    `ih-btn--${variant}`,
    !children && 'ih-btn--square',
    size === 'small' && 'ih-btn--small',
    className,
  )
  const inner = (
    <>
      {icon && <Icon name={icon} />}
      {children}
    </>
  )
  if (rest.href !== undefined)
    return (
      <a
        aria-label={label}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        className={cls}
      >
        {inner}
      </a>
    )
  const { onClick, ...b } = rest as React.ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={busy || undefined}
      {...b}
      onClick={busy ? (e) => e.preventDefault() : onClick}
      className={cls}
    >
      {inner}
    </button>
  )
}

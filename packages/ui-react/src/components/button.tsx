import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'

type ButtonOwn = {
  /** primary: one per screen. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid'
  icon?: IconName
  /** small: 32px, in the header or footer of a box. */
  size?: 'normal' | 'small'
  /** Name read by screen readers. Required without text. */
  label?: string
  /** Action in progress: the button stays readable but no longer responds. */
  busy?: boolean
}
export type ButtonProps = ButtonOwn &
  (
    | ({ href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>)
  )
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

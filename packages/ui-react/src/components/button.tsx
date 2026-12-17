import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'

type ButtonOwn = {
  /** primary : un seul par écran. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid'
  icon?: IconName
  /** small : 32px, dans un en-tête ou un pied de bloc. */
  size?: 'normal' | 'small'
  /** Nom lu par les lecteurs d'écran. Obligatoire sans texte. */
  label?: string
  /** Action en cours : le bouton reste lisible mais ne répond plus. */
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

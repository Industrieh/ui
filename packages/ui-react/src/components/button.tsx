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
  /**
   * Name read by screen readers. Required without text. With one, it starts with the same words: that
   * is what someone who dictates will say.
   */
  label?: string
  /**
   * Action in progress: the icon turns, the button stays readable but no longer responds. Not for a
   * link.
   */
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
    !!children && !!icon && 'ih-btn--icon',
    size === 'small' && 'ih-btn--small',
    busy && 'ih-btn--busy',
    className,
  )
  const inner = (
    <>
      {icon &&
        (busy ? (
          <span className="ih-spin">
            <Icon name="refresh" />
          </span>
        ) : (
          <Icon name={icon} />
        ))}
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
  // `aria-disabled` stops the action like `disabled`, but keeps the focus on the button.
  const off = busy || b['aria-disabled'] === true || b['aria-disabled'] === 'true'
  return (
    <button
      type="button"
      aria-label={label}
      {...b}
      aria-disabled={off || undefined}
      onClick={off ? (e) => e.preventDefault() : onClick}
      className={cls}
    >
      {inner}
    </button>
  )
}

import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { Icon } from './icon'
import { Link } from './link'

interface ButtonLook {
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
}

interface AsButton extends React.ComponentProps<'button'> {
  /**
   * Action in progress: the icon turns, the button stays readable but no longer responds. Not for a
   * link.
   */
  busy?: boolean
  href?: undefined
}

interface AsLink extends React.ComponentProps<'a'> {
  /** Makes it a link, an `<a>` with the look of a button. */
  href: string
  busy?: undefined
}

export type ButtonProps = ButtonLook & (AsButton | AsLink)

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
  const named = hasContent(children)
  const shared = {
    'aria-label': label,
    className: cx(
      'ih-btn',
      `ih-btn--${variant}`,
      !named && 'ih-btn--square',
      named && icon && 'ih-btn--icon',
      size === 'small' && 'ih-btn--small',
      busy && 'ih-btn--busy',
      className,
    ),
  }
  if (rest.href !== undefined)
    return (
      <Link {...shared} {...rest}>
        {icon && <Icon name={icon} />}
        {children}
      </Link>
    )

  const { onClick, 'aria-disabled': disabled } = rest
  // `aria-disabled` stops the action like `disabled`, but keeps the focus on the button.
  const off = busy || disabled === true || disabled === 'true'
  return (
    <button
      type="button"
      {...shared}
      {...rest}
      aria-disabled={off || undefined}
      onClick={off ? (e) => e.preventDefault() : onClick}
    >
      {icon && (busy ? <Spinning /> : <Icon name={icon} />)}
      {children}
    </button>
  )
}

/** The icon of an action in progress. */
const Spinning = () => (
  <span className="ih-spin">
    <Icon name="refresh" />
  </span>
)

import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'
import { Kbd } from './kbd'

export interface FieldProps extends React.ComponentProps<'input'> {
  /** What to type. */
  label: string
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. */
  error?: string
  /** Hides the label on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** Inside the field, on the left. */
  icon?: IconName
  /** Key that jumps to the field, shown on the right. The app listens for the key. */
  shortcut?: string
}

/** A text to type, with its hint or its error. */
export function Field({
  label,
  hint,
  error,
  hideLabel,
  icon,
  shortcut,
  id,
  className,
  ...p
}: FieldProps): React.JSX.Element {
  const auto = React.useId(),
    i = id ?? auto,
    note = error ?? hint
  return (
    <div className={cx('ih-field', error && 'ih-field--error', className)}>
      <label htmlFor={i} className={hideLabel ? 'ih-hidden' : undefined}>
        {label}
      </label>
      <div className="ih-input">
        {icon && <Icon name={icon} />}
        <input
          id={i}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${i}-n` : undefined}
          {...p}
        />
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </div>
      {note && (
        <span id={`${i}-n`} className="ih-field__note">
          {error && <Icon name="error" />}
          {note}
        </span>
      )}
    </div>
  )
}

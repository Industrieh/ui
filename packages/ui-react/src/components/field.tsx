import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFieldNote } from './field-note'
import { Icon } from './icon'
import { Kbd } from './kbd'

export interface FieldProps extends React.ComponentProps<'input'> {
  /** What to type. */
  label: string
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. Screen readers read it as soon as it appears. */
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
  'aria-describedby': describedBy,
  ...rest
}: FieldProps): React.JSX.Element {
  const ownId = React.useId()
  const inputId = id ?? ownId
  const noteId = `${inputId}-note`
  const note = useFieldNote(label, { hint, error })
  return (
    <div className={cx('ih-field', error && 'ih-field--error', className)}>
      {!hideLabel && (
        <label htmlFor={inputId} className="ih-field__label">
          {label}
        </label>
      )}
      <div className="ih-input">
        {icon && <Icon name={icon} />}
        <input
          id={inputId}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={[note && noteId, describedBy].filter(Boolean).join(' ') || undefined}
          aria-keyshortcuts={shortcut}
          {...rest}
        />
        {shortcut && (
          <span aria-hidden>
            <Kbd>{shortcut}</Kbd>
          </span>
        )}
      </div>
      {note && (
        <span id={noteId} className="ih-field__note">
          {note}
        </span>
      )}
    </div>
  )
}

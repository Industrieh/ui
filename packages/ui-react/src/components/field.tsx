import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'
import { Kbd } from './kbd'

export interface FieldProps extends React.ComponentProps<'input'> {
  label: string
  hint?: string
  /** Remplace l'aide et dit comment corriger. */
  error?: string
  hideLabel?: boolean
  icon?: IconName
  /** Touche qui mène au champ, affichée à droite. L'app écoute la touche. */
  shortcut?: string
}

/** Un texte à saisir, avec son aide ou son erreur. */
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

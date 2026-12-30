import * as React from 'react'
import {
  Button as AriaButton,
  Label,
  Select as AriaSelect,
  SelectStateContext,
  SelectValue,
} from 'react-aria-components'

import { cx } from '../lib/cx'
import { useIsOff } from '../lib/off'
import { Icon } from './icon'
import { type Option, OptionList, toOption } from './option'
import { Popover } from './popover'

export interface SelectProps {
  /** What to choose. */
  label: string
  /** Hides the label on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** The choices. A text alone is both the value and the label. */
  options: (string | Option)[]
  /** The chosen value, when the app holds it. `null`: nothing yet. */
  value?: string | null
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: string
  /** The value of the new choice. */
  onChange?: (value: string) => void
  /** Shown until something is chosen. */
  placeholder?: string
  /** Cannot be changed. Write the reason next to it. */
  disabled?: boolean
  /** To submit the value with a form. */
  name?: string
  /** Added to the whole field, to set its width. */
  className?: string
}

/** A choice in a short list. Beyond ten or so, use Combobox. */
export function Select({
  label,
  hideLabel,
  options,
  value,
  defaultValue,
  onChange,
  placeholder = '…',
  disabled,
  name,
  className,
}: SelectProps): React.JSX.Element {
  const isOff = useIsOff(disabled)
  const list = options.map(toOption)
  return (
    <AriaSelect
      className={cx('ih-field', className)}
      aria-label={hideLabel ? label : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => {
        // `null` when its form is cleared: that is not a choice.
        if (key !== null) onChange?.(String(key))
      }}
      placeholder={placeholder}
      isDisabled={isOff}
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
      <AriaButton className="ih-input ih-input--button">
        {/* React Aria copies there the row that is chosen, with its icon. */}
        <SelectValue className="ih-input__value" />
        <Icon name="chevron-down" />
      </AriaButton>
      <Popover className="ih-pop--field">
        <OptionList options={list} />
      </Popover>
      {name && <FormValue name={name} disabled={isOff} />}
    </AriaSelect>
  )
}

/**
 * Sends the choice with its form. React Aria does it with a `<select>` that the browser empties when
 * the form goes back to its start, which React does after each `action`: the next one sent nothing.
 */
function FormValue({ name, disabled }: Pick<SelectProps, 'name' | 'disabled'>) {
  const chosen = React.useContext(SelectStateContext)?.value
  return <input type="hidden" name={name} value={String(chosen ?? '')} disabled={disabled} />
}

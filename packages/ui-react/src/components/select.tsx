import * as React from 'react'
import {
  Button as AriaButton,
  Label,
  ListBox,
  ListBoxItem,
  Select as AriaSelect,
  SelectValue,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import type { Tone } from '../lib/tone'
import { Icon } from './icon'
import { Popover } from './popover'

export interface Option {
  /** Given to `onChange`. */
  value: string
  /** The text of the choice. */
  label: string
  /** The shape tells the kind, `tone` tells the state. */
  icon?: IconName
  /** The color of the icon. */
  tone?: Tone
  /** Shown in gray, cannot be chosen. */
  disabled?: boolean
}

export interface SelectProps {
  /** What to choose. */
  label: string
  /** Hides the label on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** The choices. A text alone is both the value and the label. */
  options: (string | Option)[]
  /** The chosen value, when the app holds it. */
  value?: string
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

export function toOption(option: string | Option): Option {
  return typeof option === 'string' ? { value: option, label: option } : option
}

/** The inside of a row: icon, text, then the check mark of the current choice. Internal. */
export function OptionContent({ option }: { option: Option }): React.JSX.Element {
  return (
    <>
      {option.icon && (
        <span className={option.tone && `ih-${option.tone}`}>
          <Icon name={option.icon} />
        </span>
      )}
      <span className="ih-option__text">{option.label}</span>
      <span className="ih-option__check">
        <Icon name="check" size={14} />
      </span>
    </>
  )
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
  const list = options.map(toOption)
  return (
    <AriaSelect
      className={cx('ih-field', className)}
      aria-label={hideLabel ? label : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => onChange?.(String(key))}
      placeholder={placeholder}
      isDisabled={disabled}
      name={name}
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
      <AriaButton className="ih-input ih-input--button">
        <SelectValue className="ih-input__value">
          {({ isPlaceholder, defaultChildren, state }) => {
            const option = list.find((o) => o.value === state.value)
            if (isPlaceholder || !option) return defaultChildren
            return <OptionContent option={option} />
          }}
        </SelectValue>
        <Icon name="chevron-down" />
      </AriaButton>
      <Popover className="ih-pop--field">
        <ListBox className="ih-options">
          {list.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label}
              isDisabled={option.disabled}
              className="ih-option"
            >
              <OptionContent option={option} />
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}

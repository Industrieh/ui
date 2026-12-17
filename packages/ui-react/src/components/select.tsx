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
  value: string
  label: string
  /** La forme dit la sorte, `tone` dit l'état. */
  icon?: IconName
  tone?: Tone
  disabled?: boolean
}

export interface SelectProps {
  label: string
  hideLabel?: boolean
  options: (string | Option)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Affiché tant que rien n'est choisi. */
  placeholder?: string
  disabled?: boolean
  /** Pour envoyer la valeur avec un formulaire. */
  name?: string
  className?: string
}

export function toOption(option: string | Option): Option {
  return typeof option === 'string' ? { value: option, label: option } : option
}

/** L'intérieur d'une ligne : icône, texte, puis la coche du choix en cours. Interne. */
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

/** Un choix dans une liste courte. Au-delà d'une dizaine, prendre Combobox. */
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
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => onChange?.(String(key))}
      placeholder={placeholder}
      isDisabled={disabled}
      name={name}
    >
      <Label className={hideLabel ? 'ih-hidden' : undefined}>{label}</Label>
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

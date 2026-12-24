import * as React from 'react'
import { ListBox, type ListBoxProps, ListBoxItem } from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import type { Tone } from '../lib/tone'
import { Icon } from './icon'

/** A choice of a Select or of a Combobox. */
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

/** Internal: a text alone is both the value and the label. */
export function toOption(option: string | Option): Option {
  return typeof option === 'string' ? { value: option, label: option } : option
}

interface OptionListProps {
  options: Option[]
  /** What it shows when nothing is in the list. */
  renderEmptyState?: ListBoxProps<Option>['renderEmptyState']
}

/** Internal: the list that Select and Combobox open. */
export function OptionList({ options, renderEmptyState }: OptionListProps): React.JSX.Element {
  return (
    <ListBox className="ih-options" renderEmptyState={renderEmptyState}>
      {options.map(({ value, label, icon, tone, disabled }) => (
        <ListBoxItem
          key={value}
          id={value}
          textValue={label}
          isDisabled={disabled}
          className="ih-option"
        >
          {icon && (
            <span className={cx('ih-option__icon', tone && `ih-${tone}`)}>
              <Icon name={icon} />
            </span>
          )}
          <span className="ih-option__text">{label}</span>
          <span className="ih-option__check">
            <Icon name="check" size={14} />
          </span>
        </ListBoxItem>
      ))}
    </ListBox>
  )
}

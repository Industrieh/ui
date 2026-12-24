import * as React from 'react'
import {
  Button as AriaButton,
  ComboBox,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Text,
} from 'react-aria-components'

import { useAnnounce } from '../lib/announce'
import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { Icon } from './icon'
import { Popover } from './popover'
import { type Option, OptionContent, type SelectProps, toOption } from './select'

export interface ComboboxProps extends Omit<SelectProps, 'onChange' | 'value' | 'defaultValue'> {
  /** The chosen value, when the app holds it. `null`: nothing. */
  value?: string | null
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: string | null
  /** The new choice, or `null` when the field is cleared. */
  onChange?: (value: string | null) => void
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. Screen readers read it as soon as it appears. */
  error?: string
}

/** A choice in a long list, by typing the first letters. */
export function Combobox({
  label,
  hideLabel,
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  hint,
  error,
  disabled,
  name,
  className,
}: ComboboxProps): React.JSX.Element {
  const labels = useLabels()
  const frame = React.useRef<HTMLDivElement>(null)
  const list: Option[] = options.map(toOption)
  const note = error ?? hint
  useAnnounce(error && `${label}: ${error}`)
  return (
    <ComboBox
      className={cx('ih-field', error && 'ih-field--error', className)}
      aria-label={hideLabel ? label : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => onChange?.(key === null ? null : String(key))}
      isDisabled={disabled}
      isInvalid={error !== undefined}
      name={name}
      menuTrigger="focus"
      allowsEmptyCollection
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
      <div ref={frame} className="ih-input ih-input--combo">
        <Input placeholder={placeholder} />
        <AriaButton aria-label={labels.showAll} className="ih-input__open">
          <Icon name="chevron-down" />
        </AriaButton>
      </div>
      {note && (
        <Text slot="description" className="ih-field__note">
          {error && <Icon name="error" />}
          {note}
        </Text>
      )}
      <Popover triggerRef={frame} className="ih-pop--combo">
        <ListBox
          className="ih-options"
          renderEmptyState={() => <p className="ih-options__empty">{labels.noResult}</p>}
        >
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
    </ComboBox>
  )
}

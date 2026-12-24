import * as React from 'react'
import { Button as AriaButton, ComboBox, Input, Label, Text } from 'react-aria-components'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { useFieldNote } from './field-note'
import { Icon } from './icon'
import { OptionList, toOption } from './option'
import { Popover } from './popover'
import type { SelectProps } from './select'

export interface ComboboxProps extends Omit<SelectProps, 'onChange' | 'defaultValue'> {
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: string | null
  /** The new choice, or `null` when the field is cleared. */
  onChange?: (value: string | null) => void
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. Screen readers read it as soon as it appears. */
  error?: string
}

/** A choice in a long list, by typing a part of its name. */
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
  const note = useFieldNote(label, { hint, error })
  return (
    <ComboBox
      className={cx('ih-field', error && 'ih-field--error', className)}
      aria-label={hideLabel ? label : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => onChange?.(key === null ? null : String(key))}
      isDisabled={disabled}
      isInvalid={!!error}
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
          {note}
        </Text>
      )}
      {/* As wide as the whole field, its button included. */}
      <Popover triggerRef={frame} className="ih-pop--combo">
        <OptionList
          options={options.map(toOption)}
          renderEmptyState={() => <p className="ih-options__empty">{labels.noResult}</p>}
        />
      </Popover>
    </ComboBox>
  )
}

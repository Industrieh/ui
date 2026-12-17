import { parseDate } from '@internationalized/date'
import * as React from 'react'
import {
  Button as AriaButton,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
  Text,
} from 'react-aria-components'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { Icon } from './icon'
import { Popover } from './popover'

export interface DateFieldProps {
  label: string
  hideLabel?: boolean
  /** As "2026-12-31", without a time or time zone. */
  value?: string | null
  defaultValue?: string | null
  /** null when the field is cleared. */
  onChange?: (value: string | null) => void
  /** First and last allowed days. */
  min?: string
  max?: string
  hint?: string
  /** Replaces the hint and says how to fix it. */
  error?: string
  disabled?: boolean
  name?: string
  className?: string
}

const toDate = (value: string | null | undefined) =>
  value ? parseDate(value) : value === undefined ? undefined : null

/** A date, typed or picked in a calendar. The order of day, month and year follows the locale. */
export function DateField({
  label,
  hideLabel,
  value,
  defaultValue,
  onChange,
  min,
  max,
  hint,
  error,
  disabled,
  name,
  className,
}: DateFieldProps): React.JSX.Element {
  const labels = useLabels()
  const note = error ?? hint
  return (
    <DatePicker
      className={cx('ih-field', error && 'ih-field--error', className)}
      value={toDate(value)}
      defaultValue={toDate(defaultValue)}
      onChange={(date) => onChange?.(date ? date.toString() : null)}
      minValue={min ? parseDate(min) : undefined}
      maxValue={max ? parseDate(max) : undefined}
      isDisabled={disabled}
      isInvalid={error === undefined ? undefined : true}
      name={name}
      shouldForceLeadingZeros
    >
      <Label className={hideLabel ? 'ih-hidden' : undefined}>{label}</Label>
      <Group className="ih-input ih-input--combo">
        <DateInput className="ih-date">
          {(segment) => <DateSegment segment={segment} className="ih-date__part" />}
        </DateInput>
        <AriaButton aria-label={labels.calendar} className="ih-input__open">
          <Icon name="calendar" />
        </AriaButton>
      </Group>
      {note && (
        <Text slot="description" className="ih-field__note">
          {error && <Icon name="error" />}
          {note}
        </Text>
      )}
      <Popover placement="bottom end">
        <Dialog className="ih-calendar">
          <Calendar>
            <header>
              <AriaButton
                slot="previous"
                className="ih-btn ih-btn--ghost ih-btn--square ih-btn--small"
              >
                <Icon name="chevron-left" />
              </AriaButton>
              <Heading />
              <AriaButton slot="next" className="ih-btn ih-btn--ghost ih-btn--square ih-btn--small">
                <Icon name="chevron-right" />
              </AriaButton>
            </header>
            <CalendarGrid>
              <CalendarGridHeader>
                {(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(date) => <CalendarCell date={date} className="ih-day" />}
              </CalendarGridBody>
            </CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  )
}

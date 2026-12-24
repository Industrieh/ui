import { type CalendarDate, parseDate } from '@internationalized/date'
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
import { useFieldNote } from './field-note'
import { Icon } from './icon'
import { Popover } from './popover'

export interface DateFieldProps {
  /** What the date is for. */
  label: string
  /** Hides the label on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** As `2026-12-31`, without a time or time zone. `null`: empty. */
  value?: string | null
  /** The date at first, when the component keeps the state itself. */
  defaultValue?: string | null
  /** The new date, or `null` when the field is cleared. */
  onChange?: (value: string | null) => void
  /** First allowed day, as `2026-12-31`. */
  min?: string
  /** Last allowed day. */
  max?: string
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. Screen readers read it as soon as it appears. */
  error?: string
  /** Cannot be changed. Write the reason next to it. */
  disabled?: boolean
  /** To submit the date with a form. */
  name?: string
  /** Added to the whole field, to set its width. */
  className?: string
}

/** To React Aria, `undefined` and `null` differ: it holds the date itself, or there is none. */
function toDate(value: string | null | undefined): CalendarDate | null | undefined {
  if (value === undefined) return undefined
  return value ? parseDate(value) : null
}

/** The look of a small Button: React Aria needs its own around the title of the calendar. */
const ARROW = 'ih-btn ih-btn--ghost ih-btn--square ih-btn--small'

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
  const note = useFieldNote(label, { hint, error })
  return (
    <DatePicker
      className={cx('ih-field', error && 'ih-field--error', className)}
      aria-label={hideLabel ? label : undefined}
      value={toDate(value)}
      defaultValue={toDate(defaultValue)}
      onChange={(date) => onChange?.(date ? date.toString() : null)}
      minValue={toDate(min)}
      maxValue={toDate(max)}
      isDisabled={disabled}
      // Without an error of the app, React Aria checks `min` and `max` by itself.
      isInvalid={error ? true : undefined}
      name={name}
      shouldForceLeadingZeros
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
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
          {note}
        </Text>
      )}
      <Popover placement="bottom end">
        <Dialog className="ih-calendar">
          <Calendar>
            <header>
              <AriaButton slot="previous" className={ARROW}>
                <Icon name="chevron-left" />
              </AriaButton>
              <Heading />
              <AriaButton slot="next" className={ARROW}>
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

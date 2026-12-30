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
  type DatePickerState,
  DatePickerStateContext,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
  Text,
} from 'react-aria-components'

import { cx } from '../lib/cx'
import { hearBack } from '../lib/focus'
import { useFormat } from '../lib/format'
import { useLabels } from '../lib/labels'
import { useIsOff } from '../lib/off'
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
  /** The new date, or `null` once every part is erased. With a part missing, it is not called. */
  onChange?: (value: string | null) => void
  /** First allowed day, as `2026-12-31`. The field says it when an earlier one is typed. */
  min?: string
  /** Last allowed day. The field says it when a later one is typed. */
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

/** Which limit the date is out of, once the reader has left the field or sent its form. */
function limitOf({ displayValidation, realtimeValidation }: DatePickerState) {
  // The first one waits for them. The second one knows right away that the date is good again.
  if (!displayValidation.isInvalid) return undefined
  const { rangeUnderflow, rangeOverflow } = realtimeValidation.validationDetails
  if (rangeUnderflow) return 'min'
  return rangeOverflow ? 'max' : undefined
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
  const isOff = useIsOff(disabled)
  return (
    <DatePicker
      className={({ state }) =>
        cx('ih-field', (error || limitOf(state)) && 'ih-field--error', className)
      }
      aria-label={hideLabel ? label : undefined}
      value={toDate(value)}
      defaultValue={toDate(defaultValue)}
      onChange={(date) => onChange?.(date ? date.toString() : null)}
      minValue={toDate(min)}
      maxValue={toDate(max)}
      isDisabled={isOff}
      // Without an error of the app, React Aria checks `min` and `max` by itself, and the browser does
      // not send the form. With one, the app decides, as in a Field.
      isInvalid={error ? true : undefined}
      validationBehavior={error ? 'aria' : 'native'}
      name={name}
      shouldForceLeadingZeros
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
      <Group className="ih-input ih-input--combo" onFocus={hearBack}>
        <DateInput className="ih-date">
          {(segment) => <DateSegment segment={segment} className="ih-date__part" />}
        </DateInput>
        <AriaButton aria-label={labels.calendar} className="ih-input__open">
          <Icon name="calendar" />
        </AriaButton>
      </Group>
      <DateNote label={label} hint={hint} error={error} min={min} max={max} />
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

type DateNoteProps = Pick<DateFieldProps, 'label' | 'hint' | 'error' | 'min' | 'max'>

/** What a date says below itself: the error of the app, the limit it is out of, or the hint. */
function DateNote({ label, hint, error, min, max }: DateNoteProps) {
  const { dayFrom, dayUpTo } = useLabels()
  const { date } = useFormat()
  const state = React.useContext(DatePickerStateContext)
  // React Aria waits for the reader to leave the field, and never looks again once the app has given
  // an `error`: the parts of the date would stay wrong for a screen reader.
  const corrected = state?.displayValidation.isInvalid && !state.realtimeValidation.isInvalid
  const correct = React.useEffectEvent(() => state?.commitValidation())
  React.useEffect(() => {
    if (corrected) correct()
  }, [corrected])
  const limit = state && limitOf(state)
  const own = { min: min && `${dayFrom} ${date(min)}`, max: max && `${dayUpTo} ${date(max)}` }
  const note = useFieldNote(label, { hint, error: error || (limit ? own[limit] : undefined) })
  if (!note) return null
  return (
    <Text slot="description" className="ih-field__note">
      {note}
    </Text>
  )
}

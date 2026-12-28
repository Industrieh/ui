import * as React from 'react'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { useValue } from '../lib/use-value'

/** A choice of a RadioGroup. */
export interface RadioOption {
  /** Given to `onChange`. */
  value: string
  /** The name of the choice. */
  label: string
  /** A second line, in gray. */
  detail?: React.ReactNode
  /** On the right: the values to compare. */
  aside?: React.ReactNode
  /** Why it cannot be chosen: "Already used". It turns the choice off, and is written below it. */
  disabled?: string
}

export interface RadioGroupProps {
  /** What to choose. */
  label: string
  /** Hides the label on screen, under a title that says it. Screen readers still read it. */
  hideLabel?: boolean
  /** The choices, all in sight. */
  options: RadioOption[]
  /** The chosen value, when the app holds it. `null`: nothing yet. */
  value?: string | null
  /** The value at first, when the component keeps the state itself. By default, nothing is chosen. */
  defaultValue?: string | null
  /** The value of the new choice. */
  onChange?: (value: string) => void
  /** To submit the value with a form. */
  name?: string
  /** Added to the whole group, to set its width. */
  className?: string
}

/** One choice in a list, where each one needs more than a word. The whole row can be pressed. */
export function RadioGroup({
  label,
  hideLabel,
  options,
  value,
  defaultValue = null,
  onChange,
  name,
  className,
}: RadioGroupProps): React.JSX.Element {
  const id = React.useId()
  const list = React.useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useValue<string | null>(value, defaultValue, (next) => {
    if (next !== null) onChange?.(next)
  })
  // A form goes back to its start after each `action` of React, and the browser with it: it would show,
  // and send, the first choice again.
  React.useEffect(() => {
    for (const input of list.current?.querySelectorAll('input') ?? [])
      input.defaultChecked = input.checked
  })
  return (
    <div
      role="radiogroup"
      aria-label={hideLabel ? label : undefined}
      aria-labelledby={hideLabel ? undefined : id}
      className={cx('ih-field ih-radios', className)}
    >
      {!hideLabel && (
        <span id={id} className="ih-field__label">
          {label}
        </span>
      )}
      <div ref={list} className="ih-radios__list">
        {options.map((option, i) => (
          <Choice
            key={option.value}
            {...option}
            // From its place, not from its own value: a space in it would point to two elements.
            id={`${id}-${i}`}
            group={id}
            name={name}
            checked={option.value === current}
            onChoose={() => setCurrent(option.value)}
          />
        ))}
      </div>
    </div>
  )
}

interface ChoiceProps extends RadioOption {
  id: string
  group: string
  name: string | undefined
  checked: boolean
  onChoose: () => void
}

/** A row. The browser does the rest: only one is on, the arrow keys go to the next one. */
function Choice({ id, group, name, checked, onChoose, disabled, ...option }: ChoiceProps) {
  const { value, label, detail, aside } = option
  const more = { detail, reason: disabled, aside }
  const described = Object.entries(more).flatMap(([part, it]) =>
    hasContent(it) ? `${id}-${part}` : [],
  )
  return (
    <label className="ih-radio">
      <input
        type="radio"
        // It takes a name to be a group. Without one from the app, no form sends it.
        name={name || group}
        form={name ? undefined : ''}
        value={value}
        checked={checked}
        disabled={!!disabled}
        aria-labelledby={id}
        aria-describedby={described.join(' ') || undefined}
        // Not a change: as long as the app takes its time, the choice that still shows can be pressed
        // again. The arrow keys click too.
        onClick={onChoose}
        onChange={() => {}}
      />
      <span className="ih-radio__text">
        <span id={id}>{label}</span>
        {hasContent(detail) && (
          <span id={`${id}-detail`} className="ih-radio__detail">
            {detail}
          </span>
        )}
        {disabled && (
          <span id={`${id}-reason`} className="ih-radio__detail">
            {disabled}
          </span>
        )}
      </span>
      {hasContent(aside) && (
        <span id={`${id}-aside`} className="ih-radio__aside">
          {aside}
        </span>
      )}
    </label>
  )
}

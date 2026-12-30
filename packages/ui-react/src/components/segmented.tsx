import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFormat } from '../lib/format'
import { hasContent } from '../lib/has-content'
import { useOff } from '../lib/off'
import { useValue } from '../lib/use-value'
import { Icon } from './icon'
import { Reason } from './reason'

export interface SegmentedProps {
  /** The name of the group, for screen readers. */
  label: string
  /** Two to four choices. */
  options: {
    /** Given to `onChange`. */
    value: string
    /** One or two words. */
    label: string
    /** Before the text. */
    icon?: IconName
    /** How many items it would show. */
    count?: number
  }[]
  /** The current value, when the app holds it. Without it, the component keeps its own. */
  value?: string
  /** The choice at first. The first option by default. */
  defaultValue?: string
  /** The value of the new choice. */
  onChange?: (value: string) => void
  /** `plain`: no frame, in the header of a box. `filter`: text only, to filter a list. */
  variant?: 'framed' | 'plain' | 'filter'
  /**
   * On a phone, only the icon of each option shows, where two words have no room. Screen readers still
   * read the word.
   */
  iconOnPhone?: boolean
  /** Why it cannot be changed: "Only for a site that is online". It turns it off, and is written below. */
  disabled?: string
}

/** Two to four short choices, one of them always on. */
export function Segmented({
  label,
  options,
  value,
  defaultValue,
  onChange,
  variant = 'framed',
  iconOnPhone,
  disabled,
}: SegmentedProps): React.JSX.Element {
  const { number } = useFormat()
  const { isOff, why } = useOff(disabled)
  const [current, setCurrent] = useValue(value, defaultValue ?? options[0]?.value, onChange)
  const group = (
    <div
      className={cx('ih-seg', `ih-seg--${variant}`, iconOnPhone && 'ih-seg--icons')}
      role="group"
      aria-label={label}
      aria-describedby={why}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === current}
          disabled={isOff}
          onClick={() => setCurrent(option.value)}
        >
          {option.icon && <Icon name={option.icon} />}
          <span className="ih-seg__label">{option.label}</span>
          {hasContent(option.count) && (
            // An app without TypeScript can give a text, like "99+".
            <span className="ih-seg__n">
              {' '}
              {typeof option.count === 'number' ? number(option.count) : option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
  if (!disabled) return group
  return (
    // With a key: React would take the group for this one, and put its buttons elsewhere.
    <div key="off" className="ih-seg-off">
      {group}
      <Reason id={why}>{disabled}</Reason>
    </div>
  )
}

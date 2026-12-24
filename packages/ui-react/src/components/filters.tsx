import * as React from 'react'

import type { IconName } from '../icons'
import { lookOf, type Tone } from '../lib/tone'
import { useValue } from '../lib/use-value'
import { Icon } from './icon'

export interface FiltersProps {
  /** The name of the group, for screen readers. */
  label: string
  /** The states, in display order. */
  options: {
    /** Given to `onChange`. */
    value: string
    /** The count and the state: "2 ready". */
    label: string
    /** The color of the icon. */
    tone?: Tone
    /** Replaces the icon of the tone. */
    icon?: IconName
  }[]
  /** The state that is on, when the app holds it. `null`: none. */
  value?: string | null
  /** The state that turns on, or `null` when it turns off. */
  onChange?: (value: string | null) => void
}

/** Sums up states and lets you choose one: the app filters its list. A second click lets it go. */
export function Filters({ label, options, value, onChange }: FiltersProps): React.JSX.Element {
  const [current, setCurrent] = useValue<string | null>(value, null, onChange)
  return (
    <div className="ih-filter" role="group" aria-label={label}>
      {options.map((option) => {
        const { tone, icon } = lookOf(option)
        const on = option.value === current
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => setCurrent(on ? null : option.value)}
          >
            <span className={`ih-${tone}`}>
              <Icon name={icon} size={14} />
            </span>
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

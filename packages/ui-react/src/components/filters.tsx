import * as React from 'react'

import { type IconName } from '../icons'
import { toneIcon, type Tone } from '../lib/tone'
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
  onChange?: (v: string | null) => void
}

/** Sums up states and lets you highlight one. A second click turns it off. */
export function Filters({ label, options, value, onChange }: FiltersProps): React.JSX.Element {
  const [cur, set] = useValue<string | null>(value, null, onChange)
  return (
    <div className="ih-filter" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === cur}
          onClick={() => set(o.value === cur ? null : o.value)}
        >
          <span className={`ih-${o.tone ?? 'muted'}`}>
            <Icon name={o.icon ?? toneIcon[o.tone ?? 'muted']} size={14} />
          </span>
          {o.label}
        </button>
      ))}
    </div>
  )
}

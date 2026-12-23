import * as React from 'react'

import { cx } from '../lib/cx'
import { useValue } from '../lib/use-value'

export interface SegmentedProps {
  /** The name of the group, for screen readers. */
  label: string
  /** Two to four choices. */
  options: {
    /** Given to `onChange`. */
    value: string
    /** One or two words. */
    label: string
    /** How many items it would show. */
    count?: number
  }[]
  /** The current value, when the app holds it. Without it, the component keeps its own. */
  value?: string
  /** The choice at first. The first option by default. */
  defaultValue?: string
  /** The value of the new choice. */
  onChange?: (v: string) => void
  /** `plain`: no frame, in the header of a box. `filter`: text only, to filter a list. */
  variant?: 'framed' | 'plain' | 'filter'
}

/** Two to four short choices, one of them always on. */
export function Segmented({
  label,
  options,
  value,
  defaultValue,
  onChange,
  variant = 'framed',
}: SegmentedProps): React.JSX.Element {
  const [cur, set] = useValue(value, defaultValue ?? options[0].value, onChange)
  return (
    <div className={cx('ih-seg', `ih-seg--${variant}`)} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === cur}
          onClick={() => set(o.value)}
        >
          {o.label}
          {o.count !== undefined && <span className="ih-seg__n"> {o.count}</span>}
        </button>
      ))}
    </div>
  )
}

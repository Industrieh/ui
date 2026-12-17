import * as React from 'react'

import { cx } from '../lib/cx'
import { useValue } from '../lib/use-value'

export interface SegmentedProps {
  label: string
  options: { value: string; label: string; count?: number }[]
  value?: string
  defaultValue?: string
  onChange?: (v: string) => void
  /** plain: no frame, in the header of a box. filter: text only, to filter a list. */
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
          {o.count !== undefined && <span className="ih-seg__n">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

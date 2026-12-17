import * as React from 'react'

import { cx } from '../lib/cx'
import { useValue } from '../lib/use-value'

export interface SegmentedProps {
  label: string
  options: { value: string; label: string; count?: number }[]
  value?: string
  defaultValue?: string
  onChange?: (v: string) => void
  /** plain : sans cadre, dans un en-tête de bloc. filter : texte seul, pour filtrer une liste. */
  variant?: 'framed' | 'plain' | 'filter'
}

/** Deux à quatre choix courts, dont un toujours actif. */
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

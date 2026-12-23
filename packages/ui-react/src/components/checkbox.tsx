import * as React from 'react'

import { cx } from '../lib/cx'

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** What it selects or accepts. */
  label: string
  /** Hides the text on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** Only some of them are checked. */
  partial?: boolean
}

/** To select rows, or to accept. For a setting that applies right away, use Switch. */
export function Checkbox({
  label,
  hideLabel,
  partial,
  className,
  ...p
}: CheckboxProps): React.JSX.Element {
  const ref = React.useRef<HTMLInputElement>(null)
  // On every render: the browser clears this state on click.
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!partial
  })
  return (
    <label className={cx('ih-check', className)}>
      <input ref={ref} type="checkbox" aria-label={hideLabel ? label : undefined} {...p} />
      {!hideLabel && <span>{label}</span>}
    </label>
  )
}

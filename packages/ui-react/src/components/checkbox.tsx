import * as React from 'react'

import { cx } from '../lib/cx'

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  hideLabel?: boolean
  /** Une partie seulement est cochée. */
  partial?: boolean
}

/** Choisir des lignes, ou accepter. Pour un réglage immédiat, prendre Switch. */
export function Checkbox({
  label,
  hideLabel,
  partial,
  className,
  ...p
}: CheckboxProps): React.JSX.Element {
  const ref = React.useRef<HTMLInputElement>(null)
  // À chaque rendu : le navigateur efface cet état dès qu'on clique.
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!partial
  })
  return (
    <label className={cx('ih-check', className)}>
      <input ref={ref} type="checkbox" {...p} />
      <span className={hideLabel ? 'ih-hidden' : undefined}>{label}</span>
    </label>
  )
}

import * as React from 'react'

import { useValue } from '../lib/use-value'

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (on: boolean) => void
  /** Without the text on screen, inside a Setting. Screen readers still read it. */
  bare?: boolean
  children: React.ReactNode
}

/** A setting that applies right away. */
export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  bare,
  children,
}: SwitchProps): React.JSX.Element {
  const [on, set] = useValue(checked, defaultChecked, onChange),
    id = React.useId()
  return (
    <div className={bare ? undefined : 'ih-setting'}>
      <span id={id} className={bare ? 'ih-hidden' : undefined}>
        {children}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        className="ih-switch"
        onClick={() => set(!on)}
      >
        <span />
      </button>
    </div>
  )
}

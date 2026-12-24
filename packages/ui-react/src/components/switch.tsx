import * as React from 'react'

import { useValue } from '../lib/use-value'

export interface SwitchProps {
  /** On or off, when the app holds it. Without it, the component keeps its own. */
  checked?: boolean
  /** On or off at first, when the component keeps the state itself. */
  defaultChecked?: boolean
  /** The new state. */
  onChange?: (on: boolean) => void
  /** Without the text on screen, inside a Setting. Screen readers still read it. */
  bare?: boolean
  /** What it turns on. */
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
  const [on, setOn] = useValue(checked, defaultChecked, onChange)
  const id = React.useId()
  // In a label, a click on the text turns it too.
  const Frame = bare ? 'div' : 'label'
  return (
    <Frame className={bare ? undefined : 'ih-setting'}>
      {/* `hidden` still names the button, without being read a second time after the title. */}
      <span id={id} hidden={bare}>
        {children}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        className="ih-switch"
        onClick={() => setOn(!on)}
      >
        <span />
      </button>
    </Frame>
  )
}

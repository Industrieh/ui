import * as React from 'react'

import { useOff } from '../lib/off'
import { useValue } from '../lib/use-value'
import { Reason } from './reason'

export interface SwitchProps {
  /** On or off, when the app holds it. Without it, the component keeps its own. */
  checked?: boolean
  /** On or off at first, when the component keeps the state itself. */
  defaultChecked?: boolean
  /** The new state. */
  onChange?: (on: boolean) => void
  /** Without the text on screen, inside a Setting. Screen readers still read it. */
  bare?: boolean
  /**
   * Why it cannot be changed: "Only for a site that is online". It turns the switch off, and is written next
   * to it. In a Setting, give it to the Setting.
   */
  disabled?: string
  /** What it turns on. */
  children: React.ReactNode
}

/** A setting that applies right away. */
export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  bare,
  disabled,
  children,
}: SwitchProps): React.JSX.Element {
  const [on, setOn] = useValue(checked, defaultChecked, onChange)
  const { isOff, why } = useOff(disabled)
  const id = React.useId()
  // In a label, a click on the text turns it too.
  const Frame = bare ? 'div' : 'label'
  return (
    <Frame className={bare && !disabled ? undefined : 'ih-setting'}>
      <span>
        {/* `hidden` still names the button, without being read a second time after the title. */}
        <span id={id} hidden={bare}>
          {children}
        </span>
        {disabled && <Reason id={why}>{disabled}</Reason>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        aria-describedby={why}
        disabled={isOff}
        className="ih-switch"
        onClick={() => setOn(!on)}
      >
        <span />
      </button>
    </Frame>
  )
}

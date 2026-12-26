import * as React from 'react'

import { cx } from '../lib/cx'

export interface CheckboxProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  /** What it selects or accepts. */
  label: string
  /** Hides the text on screen. Screen readers still read it. */
  hideLabel?: boolean
  /** Only some of them are checked. The app holds it: a click does not take the mark off. */
  partial?: boolean
}

type Input = HTMLInputElement | null

/** To select rows, or to accept. For a setting that applies right away, use Switch. */
export function Checkbox({
  label,
  hideLabel,
  partial,
  className,
  ref,
  onInput,
  ...rest
}: CheckboxProps): React.JSX.Element {
  const input = React.useRef<HTMLInputElement>(null)
  // Both need the box: the app, for the focus or a form library, and the state below.
  React.useImperativeHandle<Input, Input>(ref, () => input.current, [])
  // There is no attribute for this state, and the browser clears it at each click.
  const showPartial = () => {
    if (input.current) input.current.indeterminate = !!partial
  }
  React.useEffect(showPartial)
  return (
    <label className={cx('ih-check', className)}>
      <input
        ref={input}
        type="checkbox"
        aria-label={hideLabel ? label : undefined}
        // After `onChange`, and what the app made of it.
        onInput={(event) => {
          onInput?.(event)
          showPartial()
        }}
        {...rest}
      />
      {!hideLabel && <span>{label}</span>}
    </label>
  )
}

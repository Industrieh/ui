import * as React from 'react'

import { useFormat } from '../lib/format'
import { useLabels } from '../lib/labels'
import { useValue } from '../lib/use-value'
import { Button } from './button'

export interface StepperProps {
  /** What it sets, for screen readers. */
  label: string
  /** The current value, when the app holds it. Without it, the component keeps its own. */
  value?: number
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: number
  /** The lowest value: the minus button turns off there. */
  min?: number
  /** The highest value: the plus button turns off there. */
  max?: number
  /** How much one click adds or removes. */
  step?: number
  /** After the number: "%", "km". */
  unit?: string
  /** Adds a button that goes back to this value. */
  reset?: number
  /** The name of that button. "Back to the start" by default. */
  resetLabel?: string
  /** The new value. */
  onChange?: (v: number) => void
}

/** A value adjusted step by step: zoom, quantity. */
export function Stepper({
  label,
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  reset,
  resetLabel,
  onChange,
}: StepperProps): React.JSX.Element {
  const { withUnit } = useFormat()
  const labels = useLabels()
  const [v, set] = useValue(value, defaultValue, onChange),
    to = (n: number) => set(Math.max(min, Math.min(max, n)))
  return (
    <div className="ih-stepper" role="group" aria-label={label}>
      <Button
        variant="ghost"
        size="small"
        icon="minus"
        label={`${labels.less}, ${label}`}
        aria-disabled={v <= min}
        onClick={() => to(v - step)}
      />
      <output>{withUnit(v, unit)}</output>
      <Button
        variant="ghost"
        size="small"
        icon="plus"
        label={`${labels.more}, ${label}`}
        aria-disabled={v >= max}
        onClick={() => to(v + step)}
      />
      {reset !== undefined && (
        <Button
          variant="ghost"
          size="small"
          icon="expand"
          label={resetLabel ?? labels.reset}
          title={resetLabel ?? labels.reset}
          onClick={() => to(reset)}
        />
      )}
    </div>
  )
}

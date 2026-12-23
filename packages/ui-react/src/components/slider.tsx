import * as React from 'react'

import { useFormat } from '../lib/format'
import { useValue } from '../lib/use-value'

export interface SliderProps {
  /** What it sets, above the bar. */
  label: string
  /** The current value, when the app holds it. Without it, the component keeps its own. */
  value?: number
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: number
  /** The lowest value. */
  min?: number
  /** The highest value. */
  max?: number
  /** The gap between two values. */
  step?: number
  /** After the number: "%", "km". */
  unit?: string
  /** The new value, on every step while sliding. */
  onChange?: (v: number) => void
}
/** A continuous setting, where the exact number matters less than the effect. */
export function Slider({
  label,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
}: SliderProps): React.JSX.Element {
  const { withUnit } = useFormat()
  const [v, set] = useValue(value, defaultValue, onChange),
    id = React.useId()
  return (
    <div className="ih-slider">
      <div>
        <label htmlFor={id}>{label}</label>
        {/* The slider says its own value: read once, not twice. */}
        <output htmlFor={id} aria-live="off">
          {withUnit(v, unit)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        aria-valuetext={withUnit(v, unit)}
        onChange={(e) => set(+e.target.value)}
        style={{ '--v': `${((v - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  )
}

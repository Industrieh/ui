import * as React from 'react'

import { useFormat } from '../lib/format'
import { useValue } from '../lib/use-value'

export interface SliderProps {
  label: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  unit?: string
  onChange?: (v: number) => void
}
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
        <output htmlFor={id}>{withUnit(v, unit)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(+e.target.value)}
        style={{ '--v': `${((v - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  )
}

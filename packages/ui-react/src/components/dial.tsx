import * as React from 'react'

import { useFormat } from '../lib/format'
import { f, rad } from '../lib/geometry'
import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface DialProps {
  /** What it sets, for screen readers. */
  label: string
  /** After the number: "km", "%". */
  unit?: string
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
  /** The new value, on every step while turning. */
  onChange?: (v: number) => void
  /** Minus and plus buttons below the dial. */
  buttons?: boolean
}

/** An important setting, turned with the mouse, a finger or the keyboard. */
export function Dial({
  label,
  unit = '',
  value,
  defaultValue = 0,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  buttons = true,
}: DialProps): React.JSX.Element {
  const { number, withUnit } = useFormat()
  const labels = useLabels()
  const [own, set] = React.useState(defaultValue),
    v = value ?? own,
    hold = React.useRef(false)
  const put = (n: number) => {
    const r = Math.max(min, Math.min(max, +(Math.round((n - min) / step) * step + min).toFixed(6)))
    if (r !== v) {
      set(r)
      onChange?.(r)
    }
  }
  const last = Math.round(((v - min) / (max - min)) * 45)
  const aim = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width) * 240 - 120,
      y = 116 - ((e.clientY - b.top) / b.height) * 206
    put(min + ((Math.max(-135, Math.min(135, Math.atan2(x, y) / rad)) + 135) / 270) * (max - min))
  }
  return (
    <div className="ih-dial">
      <div className="ih-dial__face">
        <input
          type="range"
          aria-label={label}
          aria-valuetext={withUnit(v, unit)}
          min={min}
          max={max}
          step={step}
          value={v}
          onChange={(e) => put(+e.target.value)}
        />
        <div
          aria-hidden
          className="ih-dial__grip"
          onPointerDown={(e) => {
            hold.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            aim(e)
          }}
          onPointerMove={(e) => {
            if (hold.current) aim(e)
          }}
          onPointerUp={() => {
            hold.current = false
          }}
          onPointerCancel={() => {
            hold.current = false
          }}
        >
          <svg viewBox="0 0 240 206">
            {Array.from({ length: 46 }, (_, i) => {
              const a = (-135 + i * 6) * rad,
                r = i === last ? 80 : 90
              return (
                <path
                  key={i}
                  className={i <= last ? 'ih-dial__on' : undefined}
                  d={`M${f(120 + r * Math.sin(a))} ${f(116 - r * Math.cos(a))}L${f(120 + 110 * Math.sin(a))} ${f(116 - 110 * Math.cos(a))}`}
                />
              )
            })}
          </svg>
          <div className="ih-dial__text">
            <b>{number(v)}</b>
            {unit && <span>{unit}</span>}
          </div>
        </div>
      </div>
      {buttons && (
        <div className="ih-dial__buttons">
          <Button
            icon="minus"
            label={`${labels.adjustLess}, ${label}`}
            aria-disabled={v <= min}
            onClick={() => put(v - step)}
          />
          <Button
            icon="plus"
            label={`${labels.adjustMore}, ${label}`}
            aria-disabled={v >= max}
            onClick={() => put(v + step)}
          />
        </div>
      )}
    </div>
  )
}

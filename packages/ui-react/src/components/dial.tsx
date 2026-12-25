import * as React from 'react'

import { useFormat } from '../lib/format'
import { angleOf, line, onCircle } from '../lib/geometry'
import { useLabels } from '../lib/labels'
import { shareOf, snap } from '../lib/number'
import { useNumber } from '../lib/use-value'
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
  onChange?: (value: number) => void
  /** Minus and plus buttons below the dial. */
  buttons?: boolean
}

/** The drawing, in its own units: a circle cut into ticks, open at the bottom. */
const WIDTH = 240
const HEIGHT = 206
const CENTER = { x: 120, y: 116 }
const TICKS = 46
const OUTER = 110
const INNER = 90
/** The tick of the current value is longer. */
const INNER_CURRENT = 80
/** From the lowest value to the highest, in degrees from the top. */
const START = -135
const END = 135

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
  const [current, setCurrent] = useNumber({ value, defaultValue, min, max, onChange })
  const turning = React.useRef(false)

  const next = snap(current + step, min, max, step)
  const previous = snap(current - step, min, max, step)
  const set = (wanted: number) => {
    const allowed = snap(wanted, min, max, step)
    if (allowed !== current) setCurrent(allowed)
  }

  const written = number(current)
  /** How far the dial is turned, from 0 to 1. */
  const share = shareOf(current, min, max)
  const currentTick = Math.round(share * (TICKS - 1))

  const angleAt = (e: React.PointerEvent<HTMLElement>) => {
    const face = e.currentTarget.getBoundingClientRect()
    return angleOf(CENTER, {
      x: ((e.clientX - face.left) / face.width) * WIDTH,
      y: ((e.clientY - face.top) / face.height) * HEIGHT,
    })
  }
  const turnTo = (aimed: number) => set(min + aimed * (max - min))
  const release = () => {
    turning.current = false
  }
  return (
    <div className="ih-dial">
      <div className="ih-dial__face">
        <input
          type="range"
          aria-label={label}
          aria-valuetext={withUnit(current, unit)}
          min={min}
          max={max}
          step={step}
          value={current}
          onChange={(e) => set(Number(e.target.value))}
        />
        <div
          aria-hidden
          className="ih-dial__grip"
          onPointerDown={(e) => {
            // The other buttons of a mouse have a menu to open, or a page to scroll.
            if (e.button !== 0) return
            turning.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            turnTo(shareOf(angleAt(e), START, END))
          }}
          onPointerMove={(e) => {
            if (!turning.current) return
            const angle = angleAt(e)
            // Below the two ends, it stays at the closest one: with a hand that turns a bit too far,
            // it would jump from the highest value to the lowest.
            const between = angle < START || angle > END
            turnTo(between ? Math.round(share) : shareOf(angle, START, END))
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
            {Array.from({ length: TICKS }, (_, i) => {
              const angle = START + (i / (TICKS - 1)) * (END - START)
              const inner = i === currentTick ? INNER_CURRENT : INNER
              return (
                <path
                  key={i}
                  className={i <= currentTick ? 'ih-dial__on' : undefined}
                  d={line(onCircle(CENTER, inner, angle), onCircle(CENTER, OUTER, angle))}
                />
              )
            })}
          </svg>
          <div className="ih-dial__text">
            <b style={{ '--ih-letters': written.length } as React.CSSProperties}>{written}</b>
            {unit && <span>{unit}</span>}
          </div>
        </div>
      </div>
      {buttons && (
        <div className="ih-dial__buttons">
          <Button
            icon="minus"
            label={`${labels.adjustLess}, ${label}`}
            aria-disabled={previous >= current}
            onClick={() => set(previous)}
          />
          <Button
            icon="plus"
            label={`${labels.adjustMore}, ${label}`}
            aria-disabled={next <= current}
            onClick={() => set(next)}
          />
        </div>
      )}
    </div>
  )
}

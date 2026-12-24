import * as React from 'react'

import { useFormat } from '../lib/format'
import { Caption, highestOf, type HorizonShape, Land, place, Ray } from './horizon-parts'

/** A value on the horizon. */
export interface HorizonPoint {
  /** Short: "Mon". */
  label: string
  /** Read by screen readers after the short one, when it is cut: "Monday". */
  name?: string
  /** Counted from zero. */
  value: number
}

export interface HorizonProps {
  /** Three to nine values, from left to right. */
  data: HorizonPoint[]
  /** Name of what is counted: "visits". Names the group for screen readers. */
  unit: string
  /** The index of the lit value, when the app holds it. */
  selected?: number
  /** The index lit at first. The highest value by default. */
  defaultSelected?: number
  /** The index of the value that was clicked. */
  onSelect?: (index: number) => void
  /** How to write a value. In the language of the app by default. */
  format?: (value: number) => string
}

const WIDE: HorizonShape = {
  className: 'ih-horizon__wide',
  width: 820,
  height: 300,
  radius: 1000,
  sky: 206,
  spread: 17,
  foot: 12,
  reach: 150,
  labelDepth: 30,
}
const NARROW: HorizonShape = {
  className: 'ih-horizon__narrow',
  width: 360,
  height: 280,
  radius: 560,
  sky: 196,
  spread: 13,
  foot: 12,
  reach: 132,
  labelDepth: 27,
}

/**
 * Three to nine values on a horizon line. Lengths start from zero. Goes in a Box `screen`: it is
 * drawn for a dark ground, in both themes.
 */
export function Horizon({
  data,
  unit,
  selected,
  defaultSelected,
  onSelect,
  format,
}: HorizonProps): React.JSX.Element {
  const { number } = useFormat()
  // Empty until the reader picks one: the highest value follows the data until then.
  const [picked, setPicked] = React.useState<number | null>(null)
  const lit = selected ?? picked ?? defaultSelected ?? indexOfHighest(data)
  const shared = {
    data,
    unit,
    lit: Math.min(lit, data.length - 1),
    onSelect: (index: number) => {
      setPicked(index)
      onSelect?.(index)
    },
    format: format ?? number,
  }
  return (
    <div className="ih-horizon">
      <Arc {...shared} shape={WIDE} />
      <Arc {...shared} shape={NARROW} />
    </div>
  )
}

/** The first of them, when several are as high. */
const indexOfHighest = (data: HorizonPoint[]) => {
  const values = data.map((point) => point.value)
  return values.indexOf(Math.max(...values))
}

interface ArcProps {
  data: HorizonPoint[]
  unit: string
  lit: number
  onSelect: (index: number) => void
  format: (value: number) => string
  shape: HorizonShape
}

function Arc({ data, unit, lit, onSelect, format, shape }: ArcProps) {
  const { at, style } = place(shape, data.length)
  const highest = highestOf(data.map((point) => point.value))
  const tips = data.map((point, i) =>
    at(i, shape.foot + (Math.max(0, point.value) / highest) * shape.reach),
  )
  const litPoint = data[lit]
  const litTip = tips[lit]
  return (
    <div role="group" aria-label={unit} className={`ih-horizon__arc ${shape.className}`}>
      <svg aria-hidden viewBox={`0 0 ${shape.width} ${shape.height}`}>
        <Land {...shape} />
        {tips.map((tip, i) => (
          <Ray key={i} from={at(i, shape.foot)} to={tip} tip={3.5} lit={i === lit} />
        ))}
      </svg>
      {litPoint && litTip && (
        <Caption tip={litTip} shape={shape}>
          {format(litPoint.value)}
        </Caption>
      )}
      {data.map((point, i) => (
        <button
          key={i}
          type="button"
          aria-pressed={i === lit}
          // What is written comes first: it is what someone who dictates says.
          aria-label={[point.label, point.name, `${format(point.value)} ${unit}`]
            .filter(Boolean)
            .join(', ')}
          style={style(at(i, -shape.labelDepth))}
          onClick={() => onSelect(i)}
        >
          {point.label}
        </button>
      ))}
    </div>
  )
}

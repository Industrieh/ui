import * as React from 'react'

import { useFormat } from '../lib/format'
import { f, rad } from '../lib/geometry'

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
  onSelect?: (i: number) => void
  /** How to write a value. In the language of the app by default. */
  format?: (n: number) => string
}

function Arc({
  data,
  unit,
  sel,
  pick,
  format,
  geo,
  className,
}: {
  data: HorizonPoint[]
  unit: string
  sel: number
  pick: (i: number) => void
  format: (n: number) => string
  geo: [number, number, number, number, number, number, number]
  className: string
}) {
  const [W, H, R, top, deg, len, gap] = geo,
    cx = W / 2,
    cy = top + R,
    edge = f(cy - Math.sqrt(R * R - cx * cx)),
    max = Math.max(...data.map((d) => d.value), 1),
    n = data.length
  const rays = data.map((d, i) => {
    const a = (n > 1 ? (i / (n - 1)) * 2 - 1 : 0) * deg * rad,
      L = (Math.max(0, d.value) / max) * len,
      p = (r: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)]
    const [x1, y1] = p(R + 12),
      [x2, y2] = p(R + 12 + L),
      [tx, ty] = p(R - gap)
    return {
      d,
      i,
      x2,
      y2,
      path: `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`,
      left: `${f((tx / W) * 100)}%`,
      top: `${f((ty / H) * 100)}%`,
    }
  })
  const s = rays[sel]
  return (
    <div role="group" aria-label={unit} className={`ih-horizon__arc ${className}`}>
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`}>
        <path
          className="ih-horizon__land"
          d={`M0 ${H}V${edge}A${R} ${R} 0 0 1 ${W} ${edge}V${H}Z`}
        />
        <path className="ih-horizon__line" d={`M0 ${edge}A${R} ${R} 0 0 1 ${W} ${edge}`} />
        {rays.map((r) => (
          <React.Fragment key={r.i}>
            <path
              className={r.i === sel ? 'ih-horizon__ray ih-horizon__ray--on' : 'ih-horizon__ray'}
              d={r.path}
            />
            <circle
              className={r.i === sel ? 'ih-horizon__tip ih-horizon__tip--on' : 'ih-horizon__tip'}
              cx={f(r.x2)}
              cy={f(r.y2)}
              r={r.i === sel ? 5.5 : 3.5}
            />
          </React.Fragment>
        ))}
      </svg>
      {s && (
        // The button of the same value already says it.
        <span
          aria-hidden
          className="ih-horizon__value"
          style={{ left: `${f((s.x2 / W) * 100)}%`, top: `${f(((s.y2 - 14) / H) * 100)}%` }}
        >
          {format(s.d.value)}
        </span>
      )}
      {rays.map((r) => (
        <button
          key={r.i}
          type="button"
          aria-pressed={r.i === sel}
          // What is written comes first: it is what someone who dictates says.
          aria-label={[r.d.label, r.d.name, `${format(r.d.value)} ${unit}`]
            .filter(Boolean)
            .join(', ')}
          style={{ left: r.left, top: r.top }}
          onClick={() => pick(r.i)}
        >
          {r.d.label}
        </button>
      ))}
    </div>
  )
}

/** Three to nine values on a horizon line. Goes in a Box screen. Lengths start from zero. */
export function Horizon({
  data,
  unit,
  selected,
  defaultSelected,
  onSelect,
  format,
}: HorizonProps): React.JSX.Element {
  const { number } = useFormat()
  const best = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0)
  const [own, set] = React.useState(defaultSelected ?? best),
    sel = Math.min(selected ?? own, data.length - 1)
  const pick = (i: number) => {
    set(i)
    onSelect?.(i)
  }
  const p = { data, unit, sel, pick, format: format ?? number }
  return (
    <div className="ih-horizon">
      <Arc {...p} className="ih-horizon__wide" geo={[820, 300, 1000, 206, 17, 150, 30]} />
      <Arc {...p} className="ih-horizon__narrow" geo={[360, 280, 560, 196, 13, 132, 27]} />
    </div>
  )
}

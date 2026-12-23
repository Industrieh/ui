import * as React from 'react'

import { f, rad } from '../lib/geometry'

export interface TimelineDay {
  /** Short: "16". */
  label: string
  /** How many that day. `null`: not there yet. */
  value: number | null
}
export interface TimelineProps {
  /** The period, from the first day to the last. */
  days: TimelineDay[]
  /** Index of the current day. */
  today: number
  /** Above the current day: "Today, 2 done". */
  caption: string
  /** The whole thing in one sentence, for screen readers. */
  label: string
}

/** A period laid on the horizon: what is done, where things stand, what is left. Goes in a Box screen. */
export function Timeline({ days, today, caption, label }: TimelineProps): React.JSX.Element {
  const n = days.length,
    max = Math.max(...days.map((d) => d.value ?? 0), 1)
  const arc = (cls: string, [W, H, R, top, deg, len, gap]: number[], every: number) => {
    const cx = W / 2,
      cy = top + R,
      edge = f(cy - Math.sqrt(R * R - cx * cx)),
      p = (i: number, r: number) => {
        const a = (n > 1 ? (i / (n - 1)) * 2 - 1 : 0) * deg * rad
        return [cx + r * Math.sin(a), cy - r * Math.cos(a)]
      }
    const at = ([x, y]: number[], dy = 0) => ({
        left: `${f((x / W) * 100)}%`,
        top: `${f(((y + dy) / H) * 100)}%`,
      }),
      tip = p(today, R + 8 + ((days[today]?.value ?? 0) / max) * len)
    return (
      <div className={`ih-horizon__arc ${cls}`}>
        <svg viewBox={`0 0 ${W} ${H}`}>
          <path
            className="ih-horizon__land"
            d={`M0 ${H}V${edge}A${R} ${R} 0 0 1 ${W} ${edge}V${H}Z`}
          />
          <path className="ih-horizon__line" d={`M0 ${edge}A${R} ${R} 0 0 1 ${W} ${edge}`} />
          {days.map((d, i) => {
            const on = i === today
            if (!d.value && !on) {
              const [x, y] = p(i, R + 12)
              return <circle key={i} className="ih-horizon__tip" cx={f(x)} cy={f(y)} r={2.5} />
            }
            const [x1, y1] = p(i, R + 8),
              [x2, y2] = p(i, R + 8 + ((d.value ?? 0) / max) * len)
            return (
              <React.Fragment key={i}>
                <path
                  className={on ? 'ih-horizon__ray ih-horizon__ray--on' : 'ih-horizon__ray'}
                  d={`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`}
                />
                <circle
                  className={on ? 'ih-horizon__tip ih-horizon__tip--on' : 'ih-horizon__tip'}
                  cx={f(x2)}
                  cy={f(y2)}
                  r={on ? 5.5 : 4}
                />
              </React.Fragment>
            )
          })}
        </svg>
        <span className="ih-horizon__value" style={at(tip, -14)}>
          {caption}
        </span>
        {days.map((d, i) =>
          (i - today) % every === 0 ? (
            <span
              key={i}
              className={i === today ? 'ih-timeline__day ih-timeline__day--on' : 'ih-timeline__day'}
              style={at(p(i, R - gap))}
            >
              {d.label}
            </span>
          ) : null,
        )}
      </div>
    )
  }
  return (
    <div className="ih-horizon ih-timeline" role="img" aria-label={label}>
      {arc('ih-horizon__wide', [844, 300, 1400, 204, 15.7, 84, 26], 1)}
      {arc('ih-horizon__narrow', [360, 220, 560, 152, 15.8, 62, 22], n > 8 ? 2 : 1)}
    </div>
  )
}

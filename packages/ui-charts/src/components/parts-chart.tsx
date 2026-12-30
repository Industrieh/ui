import { cx, shareOf, useFormat } from '@industrieh/ui-react/kit'
import * as React from 'react'

import { arc } from '../core/path'
import { STAGGER, useMoving, useSeen } from '../lib/motion'

export interface PartsChartProps {
  /** What is cut in parts, for screen readers. */
  label: string
  /** Two to six parts, in the order they are drawn. The first one is the one that matters. */
  parts: {
    /** What this part is. */
    label: string
    /** Its number. Zero stays in the list, and is not drawn. */
    value: number
    /** The state it stands for. By default, the first part has the accent, and the others are gray. */
    tone?: 'ok' | 'warn' | 'danger'
    /** One of the five identity colors, for parts that matter as much as each other. */
    color?: 1 | 2 | 3 | 4 | 5
  }[]
  /** After each number: "%", "km". */
  unit?: string
  /** `ring`: the parts go around the total. */
  variant?: 'bar' | 'ring'
  /** What the total counts, below it, in a `ring`: "visits". */
  total?: string
  /** Without any motion, even for a reader who likes it. */
  still?: boolean
}

/** The size of the drawing of a ring, and of its circle. */
const RING = { size: 190, radius: 78 }
/** What is left between two parts, in a share of a turn. */
const APART = 0.006

/** How many grays there are, from the strongest to the lightest. */
const GRAYS = 4

/** One whole, cut in parts: a bar or a ring, then each part with its number. */
export function PartsChart({
  label,
  parts,
  unit = '',
  variant = 'bar',
  total,
  still = false,
}: PartsChartProps): React.JSX.Element | null {
  const { withUnit } = useFormat()
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  const seen = useSeen(box)
  /** The part under a finger or a mouse. */
  const [on, setOn] = React.useState<number | null>(null)

  const sum = parts.reduce((all, { value }) => all + Math.max(0, value), 0)
  const shares = parts.map(({ value }) => shareOf(value, 0, sum))
  const none = shares.map(() => 0)
  const goal = seen ? shares : none
  const shown = useMoving(goal, { start: none, born: 0, stagger: STAGGER, still })
  const [round = 0] = useMoving([variant === 'ring' ? 1 : 0], { still })
  if (parts.length === 0) return null

  const marks = marksOf(parts)
  const texts = parts.map(({ value }) => withUnit(value, unit))
  const written = shares.map((share) => withUnit(Math.round(share * 100), '%'))
  const drawing = { parts, marks, shown, on, setOn }
  return (
    <div
      ref={setBox}
      className="ih-parts"
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setOn(null)
      }}
    >
      {/* The list below says all of it. */}
      <div
        className="ih-parts__drawing"
        style={{ '--ih-round': round } as React.CSSProperties}
        aria-hidden
      >
        {round < 1 && <Bar {...drawing} texts={texts} />}
        {round > 0 && (
          <div className="ih-parts__ring">
            <Ring {...drawing} />
            <div>
              <b>{(on !== null && texts[on]) || withUnit(sum, unit)}</b>
              <span>{on === null ? total : written[on]}</span>
            </div>
          </div>
        )}
      </div>
      <ul role="list" className="ih-parts__list" aria-label={label}>
        {parts.map((part, i) => (
          <li key={i} className={cx(on === i && 'ih-parts__item--on')} {...pointAt(i, setOn)}>
            <i className={cx('ih-parts__key', marks[i])} aria-hidden />
            <span>{part.label}</span>
            <span>{written[i]}</span>
            <b>{texts[i]}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

type Part = PartsChartProps['parts'][number]

/** The class of each part. The first gray is the strongest, the last the lightest, however many. */
function marksOf(parts: Part[]): string[] {
  const isGray = ({ tone, color }: Part, place: number) => place > 0 && !tone && !color
  const grays = parts.flatMap((part, i) => (isGray(part, i) ? [i] : []))
  return parts.map(({ tone, color }, i) => {
    if (tone ?? color) return `ih-paint--${tone ?? color}`
    if (i === 0) return 'ih-paint--accent'
    const share = grays.indexOf(i) / Math.max(1, grays.length - 1)
    return `ih-paint--gray-${1 + Math.round(share * (GRAYS - 1))}`
  })
}

const pointAt = (place: number, setOn: (place: number) => void) => ({
  onPointerEnter: () => setOn(place),
  onPointerDown: () => setOn(place),
})

interface DrawingProps {
  parts: Part[]
  marks: string[]
  /** The share of each part, on its way. */
  shown: number[]
  on: number | null
  setOn: (place: number) => void
}

/** The parts side by side, each with its number when it fits. */
function Bar({ parts, marks, shown, on, setOn, texts }: DrawingProps & { texts: string[] }) {
  return (
    <div className="ih-parts__bar">
      {parts.map(({ color }, i) => {
        const share = shown[i] ?? 0
        if (share <= 0) return null
        return (
          <span
            key={i}
            className={cx(marks[i], on !== null && on !== i && 'ih-parts--dim')}
            style={{ flexGrow: share }}
            {...pointAt(i, setOn)}
          >
            {/* No text is read for sure on an identity color. */}
            {!color && <span>{texts[i]}</span>}
          </span>
        )
      })}
    </div>
  )
}

/** The parts around their total. */
function Ring({ parts, marks, shown, on, setOn }: DrawingProps) {
  const middle = RING.size / 2
  return (
    <svg viewBox={`0 0 ${RING.size} ${RING.size}`}>
      {shown.every((share) => share <= 0) && <circle cx={middle} cy={middle} r={RING.radius} />}
      {parts.map((_, i) => {
        const share = shown[i] ?? 0
        if (share <= 0) return null
        const start = shown.slice(0, i).reduce((all, one) => all + one, 0)
        const apart = share > 0.999 ? 0 : APART
        // The smallest part is still seen.
        const width = Math.max(0.004, share - apart)
        return (
          <path
            key={i}
            className={cx(
              marks[i],
              on === i && 'ih-parts--lit',
              on !== null && on !== i && 'ih-parts--dim',
            )}
            d={arc(middle, RING.radius, start + apart / 2, start + apart / 2 + width)}
            {...pointAt(i, setOn)}
          />
        )
      })}
    </svg>
  )
}

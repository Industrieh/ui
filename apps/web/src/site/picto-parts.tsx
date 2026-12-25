import type { ReactNode } from 'react'

// Not exported by the package: the drawings turn around the same circles as the components.
import { onCircle, type Point } from '../../../../packages/ui-react/src/lib/geometry'

/*
 * What the drawings of `pictos.tsx` are made of. Each part says where it goes in a box of 160 by
 * 100. Colors are Tailwind classes made from the tokens (`fill-block`, `stroke-line`): a drawing
 * follows the theme and the accent.
 */

interface Area extends Point {
  w: number
  h: number
}

/** A line of 1px, whatever the size of the drawing. */
export const THIN = { strokeWidth: 1, vectorEffect: 'non-scaling-stroke' } as const

/** A line that ends and turns without a corner. */
const ROUND = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** The drawing itself. A screen is dark in both themes, like a Box with `screen`. */
export function Drawing({ children, screen }: { children: ReactNode; screen?: boolean }) {
  return (
    <svg
      viewBox="0 0 160 100"
      className="h-full w-full"
      aria-hidden
      {...(screen ? { 'data-theme': 'dark' } : {})}
    >
      {screen && <rect x={0} y={0} width={160} height={100} rx={8} className="fill-block" />}
      {children}
    </svg>
  )
}

/** A surface with a thin line around it. */
export function Panel({
  x,
  y,
  w,
  h,
  r = 5,
  fill = 'fill-block',
  stroke = 'stroke-line',
}: Area & { r?: number; fill?: string; stroke?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} className={`${fill} ${stroke}`} {...THIN} />
}

/** What floats above the page, and buttons: a list, a tooltip, a toast. */
export function Raised(area: Area & { r?: number }) {
  return <Panel {...area} fill="fill-button" stroke="stroke-button-line" />
}

/** The row of a list that is under the pointer. */
export function Hovered(area: Area) {
  return <Panel {...area} r={3} fill="fill-button-hover" stroke="stroke-none" />
}

/** What the reader types in. */
export function Well({ error, ...area }: Area & { error?: boolean }) {
  return (
    <Panel {...area} r={4} fill="fill-well" stroke={error ? 'stroke-danger' : 'stroke-control'} />
  )
}

/** A field: its label, then what the reader types in. */
export function Input({ x, y, w, error }: Point & { w: number; error?: boolean }) {
  return (
    <g>
      <Text x={x} y={y} w={w * 0.35} tone="fill-ink" />
      <Well x={x} y={y + 8} w={w} h={16} error={error} />
    </g>
  )
}

/** A bar of the app or of its window, from one side to the other. */
export function Bar({ y, h }: { y: number; h: number }) {
  return <Panel x={0} y={y} w={160} h={h} r={0} fill="fill-bar" />
}

/** A panel with a band at the top, for its title. */
export function Titled({ band, r, ...area }: Area & { r: number; band: number }) {
  const { x, y, w } = area
  return (
    <g>
      <Panel {...area} r={r} />
      {/* Rounded at the top, square at the bottom. */}
      <rect x={x + 1} y={y + 1} width={w - 2} height={band - 1} rx={r - 1} className="fill-head" />
      <rect x={x + 1} y={y + r} width={w - 2} height={band - r} className="fill-head" />
      <Rule x={x} y={y + band} w={w} />
    </g>
  )
}

/** A thin line across. */
export function Rule({ x, y, w }: Point & { w: number }) {
  return <line x1={x} y1={y} x2={x + w} y2={y} className="stroke-line" {...THIN} />
}

/** A line of text. */
export function Text({
  x,
  y,
  w,
  h = 4,
  tone = 'fill-muted',
}: Point & { w: number; h?: number; tone?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} className={tone} />
}

const BUTTONS = {
  primary: { fill: 'fill-action', stroke: 'stroke-action', text: 'fill-on-action' },
  secondary: { fill: 'fill-button', stroke: 'stroke-button-line', text: 'fill-ink' },
  solid: { fill: 'fill-danger', stroke: 'stroke-danger', text: 'fill-on-danger' },
} as const

/** A button, with its text. */
export function Btn({
  x,
  y,
  w,
  kind = 'secondary',
}: Point & { w: number; kind?: keyof typeof BUTTONS }) {
  const { fill, stroke, text } = BUTTONS[kind]
  return (
    <g>
      <Panel x={x} y={y} w={w} h={14} r={4} fill={fill} stroke={stroke} />
      <Text x={x + 7} y={y + 5} w={w - 14} tone={text} />
    </g>
  )
}

/** A switch, on or off. */
export function Toggle({ x, y, on }: Point & { on?: boolean }) {
  return (
    <g>
      <Panel
        x={x}
        y={y}
        w={22}
        h={13}
        r={6.5}
        fill={on ? 'fill-action' : 'fill-switch-off'}
        stroke={on ? 'stroke-action' : 'stroke-control'}
      />
      <circle
        cx={on ? x + 15.5 : x + 6.5}
        cy={y + 6.5}
        r={4.5}
        className={on ? 'fill-on-action' : 'fill-switch-knob'}
      />
    </g>
  )
}

/** Opens a list or a section. To the right, what it opens is still closed. */
export function Chevron({ x, y, right }: Point & { right?: boolean }) {
  const line = right ? 'l3 3-3 3' : 'l3 3 3-3'
  return <path d={`M${x} ${y}${line}`} className="fill-none stroke-muted" {...ROUND} {...THIN} />
}

/** What is chosen. */
export function Check({ x, y, tone = 'stroke-on-action' }: Point & { tone?: string }) {
  return (
    <path
      d={`M${x} ${y}l2.5 2.5 4.5-5`}
      className={`fill-none ${tone}`}
      strokeWidth={1.6}
      {...ROUND}
    />
  )
}

/** An avatar or a counter. The point is its center. */
export function Disc({ x, y, r }: Point & { r: number }) {
  return <circle cx={x} cy={y} r={r} className="fill-line" />
}

/** The mark of what is done, or broken. The point is its center. */
export function Ring({ x, y, r = 4.5, tone }: Point & { r?: number; tone: string }) {
  return <circle cx={x} cy={y} r={r} className={`fill-none ${tone}`} strokeWidth={1.4} />
}

/** The mark of what needs a look. The point is its top. */
export function Warning({ x, y, w = 10, h = 9 }: Point & { w?: number; h?: number }) {
  return (
    <path
      d={`M${x} ${y}l${w / 2} ${h}h${-w}z`}
      className="fill-none stroke-warn"
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  )
}

/** A line along the radius of a circle, between two distances from its center. */
export function Ray({
  center,
  angle,
  from,
  to,
  tone,
  width,
  round,
}: {
  center: Point
  /** In degrees, clockwise from the top. */
  angle: number
  from: number
  to: number
  tone: string
  width: number
  round?: boolean
}) {
  const start = onCircle(center, from, angle)
  const end = onCircle(center, to, angle)
  return (
    <line
      x1={start.x}
      y1={start.y}
      x2={end.x}
      y2={end.y}
      className={tone}
      strokeWidth={width}
      strokeLinecap={round ? 'round' : undefined}
    />
  )
}

const LAND = { center: { x: 80, y: 190 }, radius: 110 }

/** The horizon: the land, and rays standing on it. One of them is lit. */
export function Horizon({ rays, lit }: { rays: number[]; lit: number }) {
  const { center, radius } = LAND
  return (
    <g>
      <circle
        cx={center.x}
        cy={center.y}
        r={radius}
        className="fill-land stroke-land-line"
        {...THIN}
      />
      {rays.map((height, i) => {
        const angle = (i / (rays.length - 1)) * 70 - 35
        const tip = onCircle(center, radius + height, angle)
        const on = i === lit
        return (
          <g key={i}>
            <Ray
              center={center}
              angle={angle}
              from={radius}
              to={radius + height}
              tone={on ? 'stroke-accent' : 'stroke-ray'}
              width={on ? 1.5 : 1}
            />
            <circle
              cx={tip.x}
              cy={tip.y}
              r={on ? 2.2 : 1.4}
              className={on ? 'fill-accent' : 'fill-ray-tip'}
            />
          </g>
        )
      })}
    </g>
  )
}

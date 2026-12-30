/* The `d` of an SVG path: a browser reads it, and so does `react-native-svg`. */

export interface Spot {
  x: number
  y: number
}

/** To one decimal: finer than a screen shows. */
const n = (value: number) => value.toFixed(1)

/** Straight from one spot to the next. */
export const straight = (spots: Spot[]): string =>
  spots.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${n(x)} ${n(y)}`).join('')

/**
 * Smooth, and true: the line never goes above or below two values that follow each other, so it shows
 * no peak that is not in the data. The slopes are the ones of Fritsch and Carlson.
 */
export function smooth(spots: Spot[]): string {
  if (spots.length < 3) return straight(spots)
  const steps = spots.slice(1).map((to, i) => ({ from: spots[i] ?? to, to }))
  const slopes = steps.map(({ from, to }) =>
    to.x === from.x ? 0 : (to.y - from.y) / (to.x - from.x),
  )
  const leanAt = (place: number) => {
    const before = slopes[place - 1] ?? slopes[place] ?? 0
    const after = slopes[place] ?? before
    // A top or a bottom is flat.
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  }
  const curves = steps.map(({ from, to }, i) => {
    const third = (to.x - from.x) / 3
    const leaves = { x: from.x + third, y: from.y + leanAt(i) * third }
    const comes = { x: to.x - third, y: to.y - leanAt(i + 1) * third }
    return `C${n(leaves.x)} ${n(leaves.y)} ${n(comes.x)} ${n(comes.y)} ${n(to.x)} ${n(to.y)}`
  })
  return straight(spots.slice(0, 1)) + curves.join('')
}

/** The line, closed down to its base: what is under it. */
export function under(line: string, spots: Spot[], base: number): string {
  const first = spots[0]
  const last = spots.at(-1)
  return first && last ? `${line}L${n(last.x)} ${n(base)}L${n(first.x)} ${n(base)}Z` : ''
}

/** How round the end of a bar is. */
const CORNER = 4

/**
 * A bar that stands on `base`, up or down to `end`: square where it stands, round where it ends.
 * `flat` for one that another bar goes on from.
 */
export function column(x: number, width: number, base: number, end: number, flat = false): string {
  const height = Math.abs(end - base)
  if (height < 0.05) return ''
  const corner = flat ? 0 : Math.min(CORNER, width / 2, height)
  const turn = end + Math.sign(base - end) * corner
  return `M${n(x)} ${n(base)}V${n(turn)}Q${n(x)} ${n(end)} ${n(x + corner)} ${n(end)}H${n(x + width - corner)}Q${n(x + width)} ${n(end)} ${n(x + width)} ${n(turn)}V${n(base)}Z`
}

/** The same bar, lying down. */
export function row(y: number, height: number, base: number, end: number, flat = false): string {
  const width = Math.abs(end - base)
  if (width < 0.05) return ''
  const corner = flat ? 0 : Math.min(CORNER, height / 2, width)
  const turn = end + Math.sign(base - end) * corner
  return `M${n(base)} ${n(y)}H${n(turn)}Q${n(end)} ${n(y)} ${n(end)} ${n(y + corner)}V${n(y + height - corner)}Q${n(end)} ${n(y + height)} ${n(turn)} ${n(y + height)}H${n(base)}Z`
}

/** A part of a ring, between two shares of a turn: 0 at the top, then clockwise. */
export function arc(center: number, radius: number, from: number, to: number): string {
  const at = (share: number) => {
    const angle = share * 2 * Math.PI
    return `${(center + radius * Math.sin(angle)).toFixed(2)} ${(center - radius * Math.cos(angle)).toFixed(2)}`
  }
  // A whole turn would end where it starts, and draw nothing.
  const end = Math.min(to, from + 0.9999)
  return `M${at(from)}A${radius} ${radius} 0 ${end - from > 0.5 ? 1 : 0} 1 ${at(end)}`
}

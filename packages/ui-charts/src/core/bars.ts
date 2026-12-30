/** The numbers of each series, one for each place. */
type Lists = (number | null)[][]

const at = (list: (number | null)[], place: number) => list[place] ?? 0

/** What the axis of these bars has to hold: each one, or each pile, up and down. */
export function reachOf(lists: Lists, count: number, stacked: boolean): number[] {
  if (!stacked) return lists.flatMap((list) => list.slice(0, count).map((value) => value ?? 0))
  return Array.from({ length: count }, (_, place) => {
    const values = lists.map((list) => at(list, place))
    const sum = (sign: number) =>
      values.filter((value) => value * sign > 0).reduce((total, value) => total + value, 0)
    return [sum(1), sum(-1)]
  }).flat()
}

/** The place whose numbers make the largest total. The first one, when several do. */
export function highestOf(lists: Lists, count: number): number {
  let best = 0
  let most = -Infinity
  for (let place = 0; place < count; place++) {
    const total = lists.reduce((sum, list) => sum + at(list, place), 0)
    if (total > most) [best, most] = [place, total]
  }
  return best
}

export interface LaidBar {
  /** Which series, and which place. */
  one: number
  place: number
  /** Where it starts and ends, in values. */
  from: number
  to: number
  /** Nothing goes on from its end: it is round. */
  last: boolean
}

interface Laying {
  /** Every number, series after series: where the bars are now. */
  values: number[]
  /** The same ones, where they go. */
  wanted: number[]
  count: number
  stacked: boolean
}

/** Where each bar starts and ends: at zero, or on top of the one below it. */
export function layBars({ values, wanted, count, stacked }: Laying): LaidBar[] {
  const lists = Math.round(values.length / count)
  return Array.from({ length: count }, (_, place) => {
    const piles = { up: 0, down: 0 }
    return Array.from({ length: lists }, (__, one): LaidBar => {
      const value = values[one * count + place] ?? 0
      if (!stacked) return { one, place, from: 0, to: value, last: true }
      const goal = wanted[one * count + place] ?? 0
      const side = (goal || value) < 0 ? 'down' : 'up'
      const from = piles[side]
      piles[side] += value
      const last = !Array.from({ length: lists - one - 1 }, (___, k) => k + one + 1).some(
        (next) => (wanted[next * count + place] ?? 0) * (side === 'up' ? 1 : -1) > 0,
      )
      return { one, place, from, to: from + value, last }
    })
  }).flat()
}

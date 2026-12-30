/** The value of a place, or nothing. */
type ValueAt = (index: number) => number | null | undefined

/**
 * The places to draw, out of the ones from `first` to `last`: a screen has so many pixels. In each
 * column, the first value, the lowest, the highest and the last are kept: the line looks the same, and
 * no peak is lost.
 */
export function thin(valueAt: ValueAt, first: number, last: number, columns: number): number[] {
  const count = last - first + 1
  if (count <= 0) return []
  if (count <= Math.max(1, columns) * 4) return Array.from({ length: count }, (_, i) => first + i)

  const per = count / columns
  return Array.from({ length: columns }, (_, column) => {
    const start = first + Math.floor(column * per)
    const end = Math.min(last, first + Math.floor((column + 1) * per) - 1)
    return edgesOf(valueAt, start, end)
  }).flat()
}

/** Between these two places: both of them, the lowest value, the highest, and a hole if there is one. */
function edgesOf(valueAt: ValueAt, start: number, end: number): number[] {
  const kept = { low: start, high: start, hole: start }
  for (let i = start; i <= end; i++) {
    const value = valueAt(i) ?? null
    if (value === null) kept.hole = i
    else if (value < (valueAt(kept.low) ?? Infinity)) kept.low = i
    if (value !== null && value > (valueAt(kept.high) ?? -Infinity)) kept.high = i
  }
  return [...new Set([start, kept.low, kept.high, kept.hole, end])].toSorted((a, b) => a - b)
}

/** The last place whose position is not past this one, in a list that goes up. -1 before the first. */
export function placeBefore(
  positionAt: (index: number) => number,
  count: number,
  position: number,
): number {
  let low = 0
  let high = count
  while (low < high) {
    const middle = (low + high) >> 1
    if (positionAt(middle) <= position) low = middle + 1
    else high = middle
  }
  return low - 1
}

/** The place that is the closest to this position. */
export function placeNear(
  positionAt: (index: number) => number,
  count: number,
  position: number,
): number {
  const before = Math.max(0, placeBefore(positionAt, count, position))
  const after = Math.min(count - 1, before + 1)
  return position - positionAt(before) > positionAt(after) - position ? after : before
}

/** Keeps a value between two bounds. */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/** Where a value stands between two bounds, from 0 to 1. Always 0 when nothing is between them. */
export function shareOf(value: number, min: number, max: number): number {
  return max > min ? clamp((value - min) / (max - min), 0, 1) : 0
}

/**
 * Without the noise of binary arithmetic, where 0.1 + 0.2 is 0.30000000000000004. Six decimals are
 * more than the step of any setting has.
 */
export function tidy(value: number): number {
  return Number(value.toFixed(6))
}

/** The closest value a setting can take: `min`, then one more every `step`, never past `max`. */
export function snap(value: number, min: number, max: number, step: number): number {
  const last = Math.floor(tidy((max - min) / step))
  const nearest = Math.round((value - min) / step)
  return tidy(min + clamp(nearest, 0, last) * step)
}

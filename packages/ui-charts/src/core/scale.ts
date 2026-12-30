/** Two bounds, the lowest first. */
export type Span = [from: number, to: number]

/** Where a value goes, from one range to another. In the middle when the first one is a single value. */
export function scale([from, to]: Span, [start, end]: Span): (value: number) => number {
  const width = to - from
  return (value) => start + (width === 0 ? 0.5 : (value - from) / width) * (end - start)
}

/** The steps that read well: 1, 2, 2.5 or 5, times a power of ten. */
const STEPS = [1, 2, 2.5, 5, 10]

/** Without the noise of 0.1 + 0.2. */
const tidy = (value: number) => Number(value.toPrecision(12))

export interface Axis {
  /** What the axis goes from and to. */
  span: Span
  /** The round values to write along it, the lowest first. */
  ticks: number[]
}

export interface AxisOptions {
  /** About how many steps. */
  steps?: number
  /** Goes as close to the values as it can, instead of starting at zero. */
  fit?: boolean
  /** Where the axis ends, whatever the values: 100 for a share. A value above it still fits. */
  max?: number
}

/** What an axis goes from and to, before its steps are round. */
function endsOf([lowest, highest]: Span, fit: boolean, max: number | undefined): Span {
  const low = fit ? lowest : Math.min(0, lowest)
  const high = Math.max(highest, max ?? highest, fit ? -Infinity : 0)
  if (low < high) return [low, high]
  // A single value, or only zeros: there is still something to stand on.
  return fit && low !== 0 ? [low - 1, low + 1] : [low, low + 1]
}

/** An axis for these values, with a few round steps. */
export function axisOf(values: Span, { steps = 3, fit = false, max }: AxisOptions = {}): Axis {
  const [low, high] = endsOf(values, fit, max)
  const least = (high - low) / Math.max(1, steps)
  const power = 10 ** Math.floor(Math.log10(least))
  const step = (STEPS.find((one) => one * power >= least * 0.999) ?? 10) * power

  // An end that was asked for is kept: the last step can then stop before it.
  const kept = high === max
  const first = Math.floor(low / step + 1e-9)
  const last = kept ? Math.floor(high / step + 1e-9) : Math.ceil(high / step - 1e-9)
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => tidy((first + i) * step))
  return { span: [ticks[0] ?? low, kept ? high : (ticks.at(-1) ?? high)], ticks }
}

/** The lowest and the highest of these values. What is not a number is left out. */
export function boundsOf(values: Iterable<number | null | undefined>): Span {
  let low = Infinity
  let high = -Infinity
  for (const value of values) {
    if (value === null || value === undefined || !Number.isFinite(value)) continue
    if (value < low) low = value
    if (value > high) high = value
  }
  return low > high ? [0, 0] : [low, high]
}

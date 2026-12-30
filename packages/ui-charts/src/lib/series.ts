export interface ChartSeries {
  /** Its name, next to its color. */
  name: string
  /** One number for each place on the chart. `null` where there is none. */
  values: (number | null)[]
  /**
   * Which of the five identity colors. By default, the one of its place in the list: give it when a
   * series can leave the list, so that the others keep theirs.
   */
  color?: 1 | 2 | 3 | 4 | 5
  /** In gray: what the others are compared with. */
  muted?: boolean
}

export interface ChartTarget {
  /** What this value is: a limit, a budget, an average. */
  label: string
  /** Where the line is drawn. */
  value: number
}

/** The color of a mark, and of its name next to it. */
export type Paint = 'accent' | 'muted' | 1 | 2 | 3 | 4 | 5

const COLORS = [1, 2, 3, 4, 5] as const

/** One series has the accent of the app, several have the identity colors. Past the fifth, gray. */
export const paintOf = ({ color, muted }: ChartSeries, place: number, count: number): Paint => {
  if (muted) return 'muted'
  return color ?? (count === 1 ? 'accent' : (COLORS[place] ?? 'muted'))
}

/** How many places a chart has: the longest series says it. */
export const placesOf = (series: ChartSeries[]): number =>
  Math.max(0, ...series.map(({ values }) => values.length))

/** The class that gives its color to a mark. */
export const markOf = (paint: Paint): string => `ih-paint--${paint}`

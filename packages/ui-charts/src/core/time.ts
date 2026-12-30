import type { Span } from './scale'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const ONLY_A_DAY = /^\d{4}-\d{2}-\d{2}$/

/**
 * The moments behind these dates, in milliseconds. Days alone are the same everywhere, so they are
 * read, and have to be written, in UTC. With an hour, they are the ones of the reader.
 */
export function readDates(dates: string[]): { times: number[]; utc: boolean } {
  const utc = dates.every((date) => ONLY_A_DAY.test(date))
  return { times: dates.map((date) => new Date(date).getTime()), utc }
}

export type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year'

export interface TimeTicks {
  /** What two marks are apart: it says how to write them. */
  unit: TimeUnit
  ticks: number[]
}

/** What two marks can be apart, the closest first, and about how long it is. */
const APART: [unit: TimeUnit, step: number, length: number][] = [
  ...[1, 2, 5, 10, 15, 30].map((step): (typeof APART)[number] => ['minute', step, step * MINUTE]),
  ...[1, 3, 6, 12].map((step): (typeof APART)[number] => ['hour', step, step * HOUR]),
  ...[1, 2, 7, 14].map((step): (typeof APART)[number] => ['day', step, step * DAY]),
  ...[1, 2, 3, 6].map((step): (typeof APART)[number] => ['month', step, step * 30.4 * DAY]),
  ...[1, 2, 5, 10, 25, 50, 100].map((step): (typeof APART)[number] => [
    'year',
    step,
    step * 365.25 * DAY,
  ]),
]

/** The width that a mark needs, in pixels, with the space around it: "14:00", "31 Dec", "Dec", "2026". */
const NEEDS: Record<TimeUnit, number> = { minute: 60, hour: 60, day: 66, month: 50, year: 54 }

/** For an axis of thousands of years. */
const LONGEST: (typeof APART)[number] = ['year', 1000, 1000 * 365.25 * DAY]

/** A Monday, for the marks that are weeks apart. */
const MONDAY = Date.UTC(2024, 0, 1)

/**
 * The marks of an axis of time, in this many pixels: whole hours, days, Mondays, months or years, as
 * many as there is room for.
 */
export function timeTicks([from, to]: Span, width: number, utc = true): TimeTicks {
  const pixel = Math.max(0, width) / Math.max(1, to - from)
  const [unit, step] = APART.find(([one, , length]) => length * pixel >= NEEDS[one]) ?? LONGEST

  const start = new Date(from)
  const [year, month, day, hour, minute] = utc
    ? [
        start.getUTCFullYear(),
        start.getUTCMonth(),
        start.getUTCDate(),
        start.getUTCHours(),
        start.getUTCMinutes(),
      ]
    : [start.getFullYear(), start.getMonth(), start.getDate(), start.getHours(), start.getMinutes()]
  /** The parts of a date can be out of their range: the 32nd of January is the 1st of February. */
  const at = (y: number, mo = 0, d = 1, h = 0, mi = 0) =>
    utc ? Date.UTC(y, mo, d, h, mi) : new Date(y, mo, d, h, mi).getTime()

  const down = (value: number) => value - (value % step)
  /** How many days after a mark of the days this one is. */
  const late = Math.round((Date.UTC(year, month, day) - MONDAY) / DAY) % step
  const nth = (i: number): number => {
    switch (unit) {
      case 'year':
        return at(down(year) + i * step)
      case 'month':
        return at(year, down(month) + i * step)
      case 'day':
        return at(year, month, day - (late < 0 ? late + step : late) + i * step)
      case 'hour':
        return at(year, month, day, down(hour) + i * step)
      default:
        return at(year, month, day, hour, down(minute) + i * step)
    }
  }

  const ticks: number[] = []
  for (let i = 0, tick = nth(0); tick <= to; i++, tick = nth(i)) if (tick >= from) ticks.push(tick)
  return { unit, ticks }
}

/** The most that a clock goes faster, to come back to the measures. */
const FASTEST = 3

/**
 * Where a clock that follows measures is, `passed` milliseconds later. It stays behind the last one by
 * about the time between two, so that there is always something to slide to. When they come late, it
 * waits. When it is far behind, it goes faster, or jumps.
 */
export function catchUp(clock: number, passed: number, points: { at: number }[]): number {
  const newest = points.at(-1)?.at ?? clock
  const apart = Math.max(1, newest - (points.at(-2)?.at ?? newest))
  const behind = newest - clock
  if (behind > apart * 12 || behind < 0) return newest - apart
  const speed = Math.max(0.5, Math.min(FASTEST, 1 + (behind / apart - 1) * 0.25))
  return Math.min(newest, clock + passed * speed)
}

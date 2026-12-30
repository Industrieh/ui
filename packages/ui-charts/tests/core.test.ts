import { describe, expect, test } from 'vitest'

import {
  arc,
  axisOf,
  boundsOf,
  catchUp,
  column,
  highestOf,
  layBars,
  placeBefore,
  placeNear,
  reachOf,
  readDates,
  row,
  scale,
  smooth,
  straight,
  thin,
  timeTicks,
  under,
} from '../src/core'

/** The points that a path goes through: the last two numbers of each command. */
const ends = (path: string) =>
  [...path.matchAll(/[ML]([\d.-]+) ([\d.-]+)|C[^CZ]* ([\d.-]+) ([\d.-]+)(?=C|L|$)/g)].map((m) => [
    Number(m[1] ?? m[3]),
    Number(m[2] ?? m[4]),
  ])

describe('an axis', () => {
  test('has round steps, from zero to above the highest value', () => {
    expect(axisOf([3, 21.4])).toEqual({ span: [0, 30], ticks: [0, 10, 20, 30] })
    expect(axisOf([0, 0.3]).ticks).toEqual([0, 0.1, 0.2, 0.3])
    expect(axisOf([700, 1198], { steps: 3 }).ticks).toEqual([0, 500, 1000, 1500])
  })

  test('goes below zero with the values', () => {
    expect(axisOf([-12, 20])).toEqual({ span: [-20, 20], ticks: [-20, 0, 20] })
    expect(axisOf([-9, -2]).span).toEqual([-10, 0])
  })

  test('can go as close as it can', () => {
    const { span } = axisOf([981, 1019], { fit: true })
    expect(span).toEqual([980, 1020])
  })

  test('ends where it is asked to, unless a value is above', () => {
    expect(axisOf([0, 64], { max: 100, steps: 2 })).toEqual({ span: [0, 100], ticks: [0, 50, 100] })
    expect(axisOf([0, 64], { max: 90 }).span).toEqual([0, 90])
    expect(axisOf([0, 140], { max: 100 }).span[1]).toBeGreaterThanOrEqual(140)
  })

  test('stands on something without a value, or with a single one', () => {
    expect(axisOf(boundsOf([])).span).toEqual([0, 1])
    expect(axisOf([0, 0]).span).toEqual([0, 1])
    const { span } = axisOf([5, 5], { fit: true })
    expect(span[0]).toBeLessThan(5)
    expect(span[1]).toBeGreaterThan(5)
  })

  test('the bounds leave out what is not a number', () => {
    expect(boundsOf([null, 4, undefined, NaN, -2, Infinity])).toEqual([-2, 4])
  })

  test('a value goes to its place, and a single one to the middle', () => {
    expect(scale([0, 10], [100, 0])(2.5)).toBe(75)
    expect(scale([3, 3], [0, 10])(3)).toBe(5)
  })
})

describe('a line', () => {
  const spots = [4, 90, 88, 10, 10, 60].map((y, i) => ({ x: i * 20, y }))

  test('goes through each value', () => {
    const all = spots.map(({ x, y }) => [x, y])
    expect(ends(straight(spots))).toEqual(all)
    expect(ends(smooth(spots))).toEqual(all)
  })

  // A curve stays between the four points it is made from: none is past the two values.
  test('smooth, it never shows a peak that is not in the values', () => {
    const curves = smooth(spots).split('C').slice(1)
    for (const [i, curve] of curves.entries()) {
      const [, leaves, , comes] = curve.split(' ').map(Number)
      const [low, high] = [spots[i]!.y, spots[i + 1]!.y].toSorted((a, b) => a - b)
      for (const y of [leaves!, comes!]) {
        expect(y).toBeGreaterThanOrEqual(low! - 0.1)
        expect(y).toBeLessThanOrEqual(high! + 0.1)
      }
    }
  })

  test('is closed down to its base, or draws nothing', () => {
    expect(
      under(
        'M0 1L9 2',
        [
          { x: 0, y: 1 },
          { x: 9, y: 2 },
        ],
        20,
      ),
    ).toBe('M0 1L9 2L9.0 20.0L0.0 20.0Z')
    expect(under('', [], 20)).toBe('')
  })
})

describe('a bar', () => {
  test('is round where it ends, up or down, and flat under another one', () => {
    expect(column(0, 20, 100, 40)).toContain('V44.0Q0.0 40.0 4.0 40.0')
    expect(column(0, 20, 100, 160)).toContain('V156.0Q0.0 160.0 4.0 160.0')
    expect(column(0, 20, 100, 40, true)).toContain('V40.0')
    expect(row(0, 16, 0, 80)).toContain('H76.0Q80.0 0.0 80.0 4.0')
  })

  test('draws nothing at zero', () => {
    expect(column(0, 20, 100, 100)).toBe('')
    expect(row(0, 16, 50, 50)).toBe('')
  })

  test('stands on the one below it, and on its own side of zero', () => {
    const values = [3, 2, -4]
    const bars = layBars({ values, wanted: values, count: 1, stacked: true })
    expect(bars.map(({ from, to, last }) => [from, to, last])).toEqual([
      [0, 3, false],
      [3, 5, true],
      [0, -4, true],
    ])
    expect(reachOf([[3], [2], [-4]], 1, true)).toEqual([5, -4])
  })

  test('the highest place is the one with the largest total', () => {
    expect(
      highestOf(
        [
          [1, 9, 4],
          [8, 1, 8],
        ],
        3,
      ),
    ).toBe(2)
    expect(highestOf([[null, null]], 2)).toBe(0)
  })
})

test('a whole ring is drawn, and a part goes the long way when it is more than a half', () => {
  expect(arc(50, 40, 0, 1)).not.toMatch(/^M(\S+ \S+)A.* \1$/)
  expect(arc(50, 40, 0, 0.75)).toContain('A40 40 0 1 1')
  expect(arc(50, 40, 0, 0.25)).toBe('M50.00 10.00A40 40 0 0 1 90.00 50.00')
})

describe('thousands of values', () => {
  const values = Array.from({ length: 50_000 }, (_, i) => Math.sin(i / 300) * 10)
  values[31_337] = 80
  values[12_345] = -70

  test('no more than a screen can show are kept, and no peak is lost', () => {
    const kept = thin((i) => values[i], 0, values.length - 1, 300)
    expect(kept.length).toBeLessThanOrEqual(300 * 5)
    expect(kept).toContain(31_337)
    expect(kept).toContain(12_345)
    expect([kept[0], kept.at(-1)]).toEqual([0, 49_999])
    expect(kept).toEqual([...new Set(kept)].toSorted((a, b) => a - b))
  })

  test('a hole stays one', () => {
    const holed = (i: number) => (i === 20_000 ? null : values[i])
    expect(thin(holed, 0, values.length - 1, 300)).toContain(20_000)
  })

  test('a few are all kept', () => {
    expect(thin((i) => values[i], 4, 8, 300)).toEqual([4, 5, 6, 7, 8])
    expect(thin((i) => values[i], 4, 3, 300)).toEqual([])
  })

  test('a position leads to its place', () => {
    const positions = [0, 10, 40]
    const at = (i: number) => positions[i]!
    expect([-1, 0, 9, 40, 99].map((x) => placeBefore(at, 3, x))).toEqual([-1, 0, 0, 2, 2])
    expect([-9, 4, 6, 24, 26, 99].map((x) => placeNear(at, 3, x))).toEqual([0, 0, 1, 1, 2, 2])
  })
})

const day = (text: string) => new Date(text).getTime()

/** What two marks are apart, then their days. */
const marks = (from: string, to: string, width: number) => {
  const { unit, ticks } = timeTicks([day(from), day(to)], width)
  return [unit, ...ticks.map((tick) => new Date(tick).toISOString().slice(0, 10))]
}

describe('an axis of time', () => {
  test('days alone are the same everywhere, an hour is the one of the reader', () => {
    expect(readDates(['2026-12-30', '2026-12-31'])).toEqual({
      times: [Date.UTC(2026, 11, 30), Date.UTC(2026, 11, 31)],
      utc: true,
    })
    expect(readDates(['2026-12-31T14:00']).utc).toBe(false)
    expect(readDates(['2026-12-31T14:00']).times).toEqual([new Date(2026, 11, 31, 14).getTime()])
  })

  test('has Mondays, the first of a month or of a year', () => {
    expect(marks('2026-12-02', '2026-12-31', 400)).toEqual([
      'day',
      '2026-12-07',
      '2026-12-14',
      '2026-12-21',
      '2026-12-28',
    ])
    expect(marks('2026-10-03', '2026-12-31', 240)).toEqual(['month', '2026-11-01', '2026-12-01'])
    expect(marks('2025-02-01', '2026-12-31', 400)).toEqual([
      'month',
      '2025-04-01',
      '2025-07-01',
      '2025-10-01',
      '2026-01-01',
      '2026-04-01',
      '2026-07-01',
      '2026-10-01',
    ])
    expect(marks('1990-01-01', '2026-01-01', 300)[0]).toBe('year')
  })

  test('has more of them in more room, and never too many', () => {
    for (const width of [60, 300, 1200, 4000])
      for (const to of [
        '2026-01-01T00:05',
        '2026-01-02',
        '2026-03-01',
        '2031-01-01',
        '4000-01-01',
      ]) {
        const { ticks } = timeTicks([day('2026-01-01'), day(to)], width)
        expect(ticks.length).toBeLessThanOrEqual(width / 40 + 1)
      }
    expect(marks('2026-01-01', '2026-12-31', 1000)).toHaveLength(13)
  })

  test('has one mark for a single moment', () => {
    expect(timeTicks([day('2026-01-01'), day('2026-01-01')], 300).ticks).toHaveLength(1)
  })
})

describe('the clock of a live chart', () => {
  const points = [0, 1000, 2000].map((at) => ({ at }))

  test('goes at the speed of time, a measure behind', () => {
    expect(catchUp(1000, 16, points)).toBe(1016)
  })

  test('waits for a measure that is late', () => {
    expect(catchUp(1995, 100, points)).toBe(2000)
    expect(catchUp(2000, 100, points)).toBe(2000)
  })

  test('goes faster when it is late, and jumps when it is far', () => {
    expect(catchUp(1000, 16, [...points, { at: 5000 }, { at: 6000 }]) - 1000).toBeGreaterThan(16)
    expect(catchUp(1000, 16, [{ at: 99_000 }, { at: 100_000 }])).toBe(99_000)
  })
})
